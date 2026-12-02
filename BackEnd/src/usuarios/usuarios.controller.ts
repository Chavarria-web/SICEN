import { Body, Controller, DefaultValuePipe, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { UsuariosService } from './usuarios.service';
import { CrearUsuarioDto } from './dto/crear-usuario.dto';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly service: UsuariosService) {}

  @Roles('JefaturaDAE')
  @Post()
  crear(@Body() datos: CrearUsuarioDto) {
    return this.service.crear(datos);
  }

  // GET /usuarios?pagina=1&limite=20&rol=Director&centroEducativo=<id>
  @Roles('JefaturaDAE')
  @Get()
  obtenerTodos(
    @Query('pagina', new DefaultValuePipe(1), ParseIntPipe) pagina: number,
    @Query('limite', new DefaultValuePipe(20), ParseIntPipe) limite: number,
    @Query('rol') rol?: string,
    @Query('centroEducativo') centroEducativo?: string,
  ) {
    return this.service.obtenerTodos(pagina, limite, rol, centroEducativo);
  }

  @Roles('JefaturaDAE')
  @Get(':id')
  obtenerPorId(@Param('id') id: string) {
    return this.service.obtenerPorId(id);
  }

  @Roles('JefaturaDAE')
  @Put(':id')
  @Patch(':id')
  actualizar(@Param('id') id: string, @Body() datos: ActualizarUsuarioDto) {
    return this.service.actualizar(id, datos);
  }

  // DELETE /usuarios/:id  -> desactiva (no borra)
  @Roles('JefaturaDAE')
  @Delete(':id')
  desactivar(@Param('id') id: string) {
    return this.service.desactivar(id);
  }
}
