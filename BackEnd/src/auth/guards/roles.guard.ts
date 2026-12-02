import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

// Guard global: si la ruta declara @Roles(...), el rol del token debe estar en la lista
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles || roles.length === 0) return true;

    const usuario = context.switchToHttp().getRequest().user;
    if (!usuario || !roles.includes(usuario.rol)) {
      throw new ForbiddenException('Su rol no tiene permiso para realizar esta acción.');
    }
    return true;
  }
}
