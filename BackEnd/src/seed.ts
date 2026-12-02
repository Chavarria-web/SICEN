// Datos de demostración: npm run seed
// Crea (si no existen) una oferta, un centro, tres usuarios, un formulario y un censo abierto.
import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { setServers } from 'node:dns/promises';
import * as bcrypt from 'bcrypt';
import { AppModule } from './app.module';

const CLAVE_DEMO = 'Sicen2026!';

async function seed() {
  setServers(['1.1.1.1', '8.8.8.8']);
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  const m = (nombre: string) => app.get(getModelToken(nombre));

  const Oferta = m('OfertaEducativa');
  const Centro = m('CentroEducativo');
  const Usuario = m('Usuario');
  const Formulario = m('Formulario');
  const Censo = m('Censo');

  const oferta =
    (await Oferta.findOne({ codigo: 'PRIM-01' })) ??
    (await Oferta.create({ nombre: 'Primaria regular', codigo: 'PRIM-01', nivel: 'Primaria' }));

  const centro =
    (await Centro.findOne({ codigo: '1001' })) ??
    (await Centro.create({
      nombre: 'Escuela Central de Heredia',
      codigo: '1001',
      tipo: 'Publico',
      cantidadEstudiantes: 320,
      direccion: { provincia: 'Heredia', canton: 'Heredia', distrito: 'Heredia', senas: '200 m norte de la iglesia' },
      telefonos: ['22600000'],
      direccionRegional: 'Heredia',
      circuito: '01',
      ofertasAutorizadas: [oferta._id],
    }));

  const hash = await bcrypt.hash(CLAVE_DEMO, 10);
  const usuarios = [
    { nombre: 'Jefatura Demo', correo: 'jefatura@sicen.test', rol: 'JefaturaDAE' },
    { nombre: 'Técnico Demo', correo: 'tecnico@sicen.test', rol: 'TecnicoDAE', ambito: { tipo: 'DireccionRegional', nombre: 'Heredia' } },
    { nombre: 'Director Demo', correo: 'director@sicen.test', rol: 'Director', centroEducativo: centro._id },
  ];
  const creados: Record<string, any> = {};
  for (const u of usuarios) {
    creados[u.rol] = (await Usuario.findOne({ correo: u.correo })) ?? (await Usuario.create({ ...u, contrasenna: hash }));
  }

  const preguntas = [
    { texto: 'Cantidad de aulas en uso', tipo: 'Numero', obligatoria: true },
    { texto: 'Cantidad de docentes', tipo: 'Numero', obligatoria: true },
    { texto: 'Cantidad de estudiantes matriculados', tipo: 'Numero', obligatoria: true },
    { texto: 'El centro cuenta con biblioteca', tipo: 'SiNo', obligatoria: false },
    { texto: 'El centro cuenta con laboratorio de cómputo', tipo: 'SiNo', obligatoria: false },
    { texto: 'Tipo de abastecimiento de agua', tipo: 'SeleccionUnica', obligatoria: true, opciones: ['Acueducto', 'Naciente', 'Pozo', 'Otro'] },
    { texto: 'Servicios disponibles', tipo: 'SeleccionMultiple', obligatoria: false, opciones: ['Electricidad', 'Internet', 'Comedor', 'Transporte'] },
    { texto: 'Fecha de la última inspección', tipo: 'Fecha', obligatoria: false },
    { texto: 'Nombre de la persona encargada del llenado', tipo: 'Texto', obligatoria: true },
    { texto: 'Observaciones generales', tipo: 'Texto', obligatoria: false },
  ];
  const formulario =
    (await Formulario.findOne({ nombre: 'Censo de infraestructura 2026' })) ??
    (await Formulario.create({
      nombre: 'Censo de infraestructura 2026',
      descripcion: 'Formulario de demostración',
      preguntas,
      flujoAprobacion: ['TecnicoDAE'],
      creadoPor: creados.JefaturaDAE._id,
    }));

  if (!(await Censo.findOne({ nombre: 'Censo escolar 2026' }))) {
    await Censo.create({
      nombre: 'Censo escolar 2026',
      anio: 2026,
      estado: 'Abierto',
      fechaApertura: new Date('2026-11-01'),
      fechaCierre: new Date('2026-12-31'),
      asignaciones: [{ formulario: formulario._id, ofertaEducativa: oferta._id }],
      mensajes: { bienvenida: 'Bienvenido al censo escolar 2026.' },
      creadoPor: creados.JefaturaDAE._id,
    });
  }

  console.log('Datos de demostración listos. Usuarios: jefatura@sicen.test, tecnico@sicen.test, director@sicen.test');
  console.log('Contraseña de todos: ' + CLAVE_DEMO);
  await app.close();
}

seed().catch((e) => {
  console.error('Error al ejecutar el seed:', e.message);
  process.exit(1);
});
