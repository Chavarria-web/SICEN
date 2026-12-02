import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { Usuario } from '../usuarios/schemas/usuario.schema';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<Usuario>,
    private readonly jwtService: JwtService,
  ) {}

  async login(datos: LoginDto) {
    const correo = datos.correo.trim().toLowerCase();

    const usuario = await this.usuarioModel
      .findOne({ correo })
      .select('+contrasenna');

    if (!usuario) {
      throw new UnauthorizedException(
        'Correo o contraseña incorrectos.',
      );
    }

    const contrasennaValida = await bcrypt.compare(
      datos.contrasenna,
      usuario.contrasenna,
    );

    if (!contrasennaValida) {
      throw new UnauthorizedException(
        'Correo o contraseña incorrectos.',
      );
    }

    if (!usuario.activo) {
      throw new UnauthorizedException(
        'El usuario se encuentra desactivado.',
      );
    }

    const payload = {
      sub: usuario._id.toString(),
      correo: usuario.correo,
      rol: usuario.rol,
      centroEducativo: usuario.centroEducativo ? usuario.centroEducativo.toString() : undefined,
      ambito: usuario.ambito ? { tipo: usuario.ambito.tipo, nombre: usuario.ambito.nombre } : undefined,
    };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      mensaje: 'Inicio de sesión exitoso.',
      access_token: accessToken,
      usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
        permisos: usuario.permisos,
        ambito: usuario.ambito,
        centroEducativo: usuario.centroEducativo,
      },
    };
  }
}