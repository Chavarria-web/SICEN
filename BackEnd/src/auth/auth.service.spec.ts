import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getModelToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { Usuario } from '../usuarios/schemas/usuario.schema';

describe('AuthService.login', () => {
  let servicio: AuthService;
  let hash: string;
  const buscar = jest.fn();

  beforeAll(async () => {
    hash = await bcrypt.hash('Clave12345', 4);
    const modulo = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: { signAsync: jest.fn().mockResolvedValue('token-falso') } },
        { provide: getModelToken(Usuario.name), useValue: { findOne: () => ({ select: buscar }) } },
      ],
    }).compile();
    servicio = modulo.get(AuthService);
  });

  const usuario = (extra = {}) => ({
    _id: { toString: () => 'abc' }, nombre: 'Ana', correo: 'ana@sicen.test', rol: 'JefaturaDAE',
    contrasenna: undefined as unknown as string, activo: true, permisos: [], ...extra,
  });

  it('devuelve token y datos del usuario con credenciales válidas', async () => {
    buscar.mockResolvedValue(usuario({ contrasenna: hash }));
    const r = await servicio.login({ correo: ' ANA@sicen.test ', contrasenna: 'Clave12345' });
    expect(r.access_token).toBe('token-falso');
    expect(r.usuario.correo).toBe('ana@sicen.test');
    expect(JSON.stringify(r)).not.toContain(hash);
  });

  it('rechaza una contraseña incorrecta', async () => {
    buscar.mockResolvedValue(usuario({ contrasenna: hash }));
    await expect(servicio.login({ correo: 'ana@sicen.test', contrasenna: 'otra' })).rejects.toThrow(UnauthorizedException);
  });

  it('rechaza un correo inexistente', async () => {
    buscar.mockResolvedValue(null);
    await expect(servicio.login({ correo: 'x@sicen.test', contrasenna: 'Clave12345' })).rejects.toThrow(UnauthorizedException);
  });

  it('rechaza a un usuario desactivado', async () => {
    buscar.mockResolvedValue(usuario({ contrasenna: hash, activo: false }));
    await expect(servicio.login({ correo: 'ana@sicen.test', contrasenna: 'Clave12345' })).rejects.toThrow(/desactivado/);
  });
});
