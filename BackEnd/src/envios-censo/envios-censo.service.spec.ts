import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { EnviosCensoService } from './envios-censo.service';
import { EnvioCenso } from './schemas/envio-censo.schema';
import { Censo } from '../censos/schemas/censo.schema';
import { CentroEducativo } from '../centros-educativos/schemas/centro-educativo.schema';
import { Formulario } from '../formularios/schemas/formulario.schema';
import { Gestion } from '../gestiones/schemas/gestion.schema';
import { Notificacion } from '../notificaciones/schemas/notificacion.schema';
import { Usuario } from '../usuarios/schemas/usuario.schema';

const ID = '64b7f0c2a1b2c3d4e5f60718';
const P1 = '64b7f0c2a1b2c3d4e5f60001'; // obligatoria
const P2 = '64b7f0c2a1b2c3d4e5f60002'; // opcional

describe('EnviosCensoService (ciclo de vida del envío)', () => {
  let servicio: EnviosCensoService;
  const envioModel = { findById: jest.fn() };
  const censoModel = { findById: jest.fn() };
  const formularioModel = { findById: jest.fn() };
  const gestionModel = { create: jest.fn().mockResolvedValue({}) };
  const usuarioModel = {
    countDocuments: jest.fn().mockResolvedValue(1),
    find: jest.fn(),
  };
  const notificacionModel = { insertMany: jest.fn().mockResolvedValue([]) };

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({
      providers: [
        EnviosCensoService,
        { provide: getModelToken(EnvioCenso.name), useValue: envioModel },
        { provide: getModelToken(Censo.name), useValue: censoModel },
        { provide: getModelToken(CentroEducativo.name), useValue: {} },
        { provide: getModelToken(Formulario.name), useValue: formularioModel },
        { provide: getModelToken(Gestion.name), useValue: gestionModel },
        { provide: getModelToken(Usuario.name), useValue: usuarioModel },
        { provide: getModelToken(Notificacion.name), useValue: notificacionModel },
      ],
    }).compile();
    servicio = modulo.get(EnviosCensoService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    usuarioModel.find.mockReturnValue({ select: () => Promise.resolve([{ _id: 'dir1' }]) });
    censoModel.findById.mockReturnValue({ select: () => Promise.resolve({ estado: 'Abierto' }) });
    formularioModel.findById.mockResolvedValue({
      preguntas: [{ _id: P1, obligatoria: true }, { _id: P2, obligatoria: false }],
    });
  });

  const envio = (estado: string, extra: any = {}) => ({
    _id: ID, estado, censo: ID, formulario: ID, centroEducativo: 'c1', respuestas: [],
    save: jest.fn().mockResolvedValue(undefined), ...extra,
  });

  it('guarda respuestas y pasa a EnProgreso', async () => {
    const e = envio('Pendiente');
    envioModel.findById.mockResolvedValue(e);
    await servicio.guardarRespuestas(ID, { usuario: ID, respuestas: [{ preguntaId: P1, valor: 5 }] });
    expect(e.estado).toBe('EnProgreso');
    expect(e.save).toHaveBeenCalled();
  });

  it('rechaza una respuesta de una pregunta ajena al formulario', async () => {
    envioModel.findById.mockResolvedValue(envio('Pendiente'));
    await expect(
      servicio.guardarRespuestas(ID, { usuario: ID, respuestas: [{ preguntaId: ID, valor: 1 }] }),
    ).rejects.toThrow(/no pertenece al formulario/);
  });

  it('no deja enviar si faltan preguntas obligatorias', async () => {
    envioModel.findById.mockResolvedValue(envio('EnProgreso', { respuestas: [{ preguntaId: P2, valor: 'x' }] }));
    await expect(servicio.enviar(ID, ID)).rejects.toThrow(/obligatoria/);
  });

  it('envía con todo respondido y registra la gestión', async () => {
    const e = envio('EnProgreso', { respuestas: [{ preguntaId: P1, valor: 10 }] });
    envioModel.findById.mockResolvedValue(e);
    await servicio.enviar(ID, ID);
    expect(e.estado).toBe('Enviado');
    expect(gestionModel.create).toHaveBeenCalledWith(expect.objectContaining({ accion: 'Envio', estadoResultante: 'Enviado' }));
  });

  it('solo se envía desde EnProgreso', async () => {
    envioModel.findById.mockResolvedValue(envio('Pendiente'));
    await expect(servicio.enviar(ID, ID)).rejects.toThrow(/En progreso/);
  });

  it('no permite llenar ni enviar con el censo cerrado o pausado', async () => {
    censoModel.findById.mockReturnValue({ select: () => Promise.resolve({ estado: 'Pausado' }) });
    envioModel.findById.mockResolvedValue(envio('EnProgreso'));
    await expect(servicio.enviar(ID, ID)).rejects.toThrow(/no está abierto/);
  });

  it('el técnico devuelve un envío Enviado con motivo', async () => {
    const e = envio('Enviado');
    envioModel.findById.mockResolvedValue(e);
    await servicio.devolver(ID, ID, 'Falta la matrícula');
    expect(e.estado).toBe('Devuelto');
    expect((e as any).motivoDevolucion).toBe('Falta la matrícula');
    expect(gestionModel.create).toHaveBeenCalledWith(expect.objectContaining({ accion: 'Devolucion' }));
  });

  it('un envío devuelto, al corregirse, registra Correccion y al reenviarse, Reenvio', async () => {
    const e = envio('Devuelto', { motivoDevolucion: 'Falta dato', respuestas: [{ preguntaId: P1, valor: 1 }] });
    envioModel.findById.mockResolvedValue(e);
    await servicio.guardarRespuestas(ID, { usuario: ID, respuestas: [{ preguntaId: P1, valor: 2 }] });
    expect(gestionModel.create).toHaveBeenLastCalledWith(expect.objectContaining({ accion: 'Correccion' }));
    await servicio.enviar(ID, ID);
    expect(gestionModel.create).toHaveBeenLastCalledWith(expect.objectContaining({ accion: 'Reenvio' }));
  });

  it('acepta un envío Enviado y luego bloquea modificaciones', async () => {
    const e = envio('Enviado');
    envioModel.findById.mockResolvedValue(e);
    await servicio.aceptar(ID, ID);
    expect(e.estado).toBe('Aceptado');
    await expect(
      servicio.guardarRespuestas(ID, { usuario: ID, respuestas: [{ preguntaId: P1, valor: 1 }] }),
    ).rejects.toThrow(BadRequestException);
  });

  it('no acepta ni devuelve un envío que no está Enviado', async () => {
    envioModel.findById.mockResolvedValue(envio('Pendiente'));
    await expect(servicio.aceptar(ID, ID)).rejects.toThrow(/Enviado/);
    await expect(servicio.devolver(ID, ID, 'x')).rejects.toThrow(/Enviado/);
  });

  it('un Director no puede trabajar el envío de otro centro', async () => {
    envioModel.findById.mockResolvedValue(envio('Pendiente'));
    await expect(
      servicio.guardarRespuestas(ID, { usuario: ID, respuestas: [] }, { id: ID, correo: 'd', rol: 'Director', centroEducativo: 'otro' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('al devolver, notifica (Alerta) a los directores del centro', async () => {
    envioModel.findById.mockResolvedValue(envio('Enviado'));
    await servicio.devolver(ID, ID, 'Revise la matrícula');
    expect(notificacionModel.insertMany).toHaveBeenCalledWith([
      expect.objectContaining({ destinatario: 'dir1', tipo: 'Alerta', mensaje: expect.stringContaining('Revise la matrícula') }),
    ]);
  });

  it('al aceptar, notifica (Aviso) a los directores del centro', async () => {
    envioModel.findById.mockResolvedValue(envio('Enviado'));
    await servicio.aceptar(ID, ID);
    expect(notificacionModel.insertMany).toHaveBeenCalledWith([expect.objectContaining({ tipo: 'Aviso' })]);
  });

  it('si falla la notificación, la revisión igualmente se completa', async () => {
    notificacionModel.insertMany.mockRejectedValueOnce(new Error('fallo'));
    const e = envio('Enviado');
    envioModel.findById.mockResolvedValue(e);
    await servicio.aceptar(ID, ID);
    expect(e.estado).toBe('Aceptado');
  });
});
