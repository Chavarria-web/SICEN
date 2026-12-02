import { BadRequestException, NotFoundException } from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { CensosService } from './censos.service';
import { Censo } from './schemas/censo.schema';
import { EnvioCenso } from '../envios-censo/schemas/envio-censo.schema';
import { Formulario } from '../formularios/schemas/formulario.schema';
import { OfertaEducativa } from '../ofertas-educativas/schemas/oferta-educativa.schema';
import { Usuario } from '../usuarios/schemas/usuario.schema';

const ID = '64b7f0c2a1b2c3d4e5f60718';

describe('CensosService.cambiarEstado', () => {
  let servicio: CensosService;
  const censoModel = { findById: jest.fn() };
  const envioModel = { find: jest.fn() };

  beforeAll(async () => {
    const vacio = {};
    const modulo = await Test.createTestingModule({
      providers: [
        CensosService,
        { provide: getModelToken(Censo.name), useValue: censoModel },
        { provide: getModelToken(EnvioCenso.name), useValue: envioModel },
        { provide: getModelToken(Formulario.name), useValue: vacio },
        { provide: getModelToken(OfertaEducativa.name), useValue: vacio },
        { provide: getModelToken(Usuario.name), useValue: vacio },
      ],
    }).compile();
    servicio = modulo.get(CensosService);
  });

  const censo = (estado: string, fechas = true) => ({
    estado,
    fechaApertura: fechas ? new Date('2026-11-01') : undefined,
    fechaCierre: fechas ? new Date('2026-12-31') : undefined,
    save: jest.fn().mockImplementation(function (this: any) { return Promise.resolve(this); }),
  });

  it('abre un censo en Borrador con fechas definidas', async () => {
    censoModel.findById.mockResolvedValue(censo('Borrador'));
    expect((await servicio.cambiarEstado(ID, 'Abierto')).estado).toBe('Abierto');
  });

  it('no abre un censo sin fechas de apertura y cierre', async () => {
    censoModel.findById.mockResolvedValue(censo('Borrador', false));
    await expect(servicio.cambiarEstado(ID, 'Abierto')).rejects.toThrow(/fechas/);
  });

  it('permite pausar y reabrir', async () => {
    censoModel.findById.mockResolvedValue(censo('Abierto'));
    expect((await servicio.cambiarEstado(ID, 'Pausado')).estado).toBe('Pausado');
    censoModel.findById.mockResolvedValue(censo('Pausado'));
    expect((await servicio.cambiarEstado(ID, 'Abierto')).estado).toBe('Abierto');
  });

  it('rechaza Borrador → Cerrado', async () => {
    censoModel.findById.mockResolvedValue(censo('Borrador'));
    await expect(servicio.cambiarEstado(ID, 'Cerrado')).rejects.toThrow(BadRequestException);
  });

  it('un censo Cerrado no admite más cambios', async () => {
    censoModel.findById.mockResolvedValue(censo('Cerrado'));
    await expect(servicio.cambiarEstado(ID, 'Abierto')).rejects.toThrow(/No se puede pasar/);
  });

  it('responde 404 si el censo no existe', async () => {
    censoModel.findById.mockResolvedValue(null);
    await expect(servicio.cambiarEstado(ID, 'Abierto')).rejects.toThrow(NotFoundException);
  });

  it('responde 400 si el identificador no es válido', async () => {
    await expect(servicio.cambiarEstado('abc', 'Abierto')).rejects.toThrow(BadRequestException);
  });

  describe('informe (RF-19)', () => {
    const envioDe = (centro: any, estado: string) => ({ _id: 'e', estado, centroEducativo: centro, formulario: { nombre: 'F1' } });
    const cadena = (lista: any[]) => ({ select: () => ({ populate: () => ({ populate: () => Promise.resolve(lista) }) }) });

    it('resume por estado y lista cada centro', async () => {
      censoModel.findById.mockReturnValue({ select: () => Promise.resolve({ _id: ID, nombre: 'Censo 2026', anio: 2026, estado: 'Abierto' }) });
      envioModel.find.mockReturnValue(cadena([
        envioDe({ nombre: 'A', codigo: '1001', direccionRegional: 'Heredia' }, 'Enviado'),
        envioDe({ nombre: 'B', codigo: '1002', direccionRegional: 'Alajuela' }, 'Aceptado'),
        envioDe({ nombre: 'C', codigo: '1003', direccionRegional: 'Heredia' }, 'Enviado'),
      ]));
      const r = await servicio.informe(ID);
      expect(r.total).toBe(3);
      expect(r.resumen).toEqual({ Enviado: 2, Aceptado: 1 });
    });

    it('un técnico solo ve los centros de su dirección regional', async () => {
      censoModel.findById.mockReturnValue({ select: () => Promise.resolve({ _id: ID, nombre: 'Censo 2026', anio: 2026, estado: 'Abierto' }) });
      envioModel.find.mockReturnValue(cadena([
        envioDe({ nombre: 'A', direccionRegional: 'Heredia' }, 'Enviado'),
        envioDe({ nombre: 'B', direccionRegional: 'Alajuela' }, 'Enviado'),
      ]));
      const r = await servicio.informe(ID, { tipo: 'DireccionRegional', nombre: 'Heredia' });
      expect(r.envios.map((e) => e.centro)).toEqual(['A']);
    });
  });
});
