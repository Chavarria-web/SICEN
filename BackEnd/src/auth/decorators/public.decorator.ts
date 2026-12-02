import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'esPublico';

// Marca una ruta como accesible sin token (por ejemplo, el login)
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
