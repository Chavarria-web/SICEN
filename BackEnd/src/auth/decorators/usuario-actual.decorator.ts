import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface UsuarioToken {
  id: string;
  correo: string;
  rol: string;
  centroEducativo?: string;
  ambito?: { tipo?: string; nombre?: string };
}

// Devuelve el usuario que viene en el token JWT de la petición
export const UsuarioActual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UsuarioToken => ctx.switchToHttp().getRequest().user,
);
