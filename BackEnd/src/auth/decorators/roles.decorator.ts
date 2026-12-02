import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

// Restringe una ruta a los roles indicados (JefaturaDAE, TecnicoDAE, Director)
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
