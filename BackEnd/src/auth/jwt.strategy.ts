import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsuarioToken } from './decorators/usuario-actual.decorator';

// Valida el token enviado en "Authorization: Bearer <token>"
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET'),
    });
  }

  validate(payload: any): UsuarioToken {
    return {
      id: payload.sub,
      correo: payload.correo,
      rol: payload.rol,
      centroEducativo: payload.centroEducativo,
      ambito: payload.ambito,
    };
  }
}
