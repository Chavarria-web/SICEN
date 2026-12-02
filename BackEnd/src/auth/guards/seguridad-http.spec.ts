import { Controller, Get, INestApplication, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { Test } from '@nestjs/testing';
import { Public } from '../decorators/public.decorator';
import { Roles } from '../decorators/roles.decorator';
import { JwtStrategy } from '../jwt.strategy';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';

@Controller('demo')
class DemoController {
  @Public() @Get('publico') publico() { return { ok: true }; }
  @Get('autenticado') autenticado() { return { ok: true }; }
  @Roles('JefaturaDAE') @Get('jefatura') jefatura() { return { ok: true }; }
}

process.env.JWT_SECRET = 'secreto-de-prueba';

@Module({
  imports: [ConfigModule.forRoot({ ignoreEnvFile: true, isGlobal: true }), PassportModule, JwtModule.register({ secret: 'secreto-de-prueba' })],
  controllers: [DemoController],
  providers: [JwtStrategy, { provide: APP_GUARD, useClass: JwtAuthGuard }, { provide: APP_GUARD, useClass: RolesGuard }],
})
class DemoModule {}

describe('Seguridad HTTP (JWT + roles)', () => {
  let app: INestApplication;
  let base: string;
  let jwt: JwtService;

  beforeAll(async () => {
    const modulo = await Test.createTestingModule({ imports: [DemoModule] }).compile();
    app = modulo.createNestApplication();
    await app.listen(0);
    base = await app.getUrl();
    jwt = modulo.get(JwtService);
  });
  afterAll(() => app.close());

  const token = (rol: string) => jwt.signAsync({ sub: 'u1', correo: 'a@b.c', rol });
  const llamar = async (ruta: string, tk?: string) =>
    fetch(`${base}/demo/${ruta}`, { headers: tk ? { Authorization: `Bearer ${tk}` } : {} });

  it('la ruta pública responde sin token (200)', async () => {
    expect((await llamar('publico')).status).toBe(200);
  });
  it('una ruta protegida sin token responde 401', async () => {
    expect((await llamar('autenticado')).status).toBe(401);
  });
  it('un token inválido responde 401', async () => {
    expect((await llamar('autenticado', 'token.falso.x')).status).toBe(401);
  });
  it('un token válido accede a una ruta autenticada (200)', async () => {
    expect((await llamar('autenticado', await token('Director'))).status).toBe(200);
  });
  it('un rol no permitido recibe 403', async () => {
    expect((await llamar('jefatura', await token('Director'))).status).toBe(403);
  });
  it('el rol permitido recibe 200', async () => {
    expect((await llamar('jefatura', await token('JefaturaDAE'))).status).toBe(200);
  });
});
