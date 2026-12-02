import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

function contexto(usuario: any): ExecutionContext {
  return {
    getHandler: () => () => undefined,
    getClass: () => class {},
    switchToHttp: () => ({ getRequest: () => ({ user: usuario }) }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  const reflector = new Reflector();
  const guard = new RolesGuard(reflector);

  it('permite la ruta cuando no declara roles', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
    expect(guard.canActivate(contexto({ rol: 'Director' }))).toBe(true);
  });

  it('permite al rol autorizado', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['JefaturaDAE']);
    expect(guard.canActivate(contexto({ rol: 'JefaturaDAE' }))).toBe(true);
  });

  it('rechaza (403) a un rol no autorizado', () => {
    jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(['JefaturaDAE']);
    expect(() => guard.canActivate(contexto({ rol: 'Director' }))).toThrow(ForbiddenException);
  });
});
