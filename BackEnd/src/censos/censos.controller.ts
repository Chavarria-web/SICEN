import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { UsuarioActual, UsuarioToken } from '../auth/decorators/usuario-actual.decorator';
import { CensosService } from './censos.service';
import { CrearCensoDto } from './dto/crear-censo.dto';
import { ActualizarCensoDto } from './dto/actualizar-censo.dto';
import { CambiarEstadoCensoDto } from './dto/cambiar-estado-censo.dto';

@Controller('censos')
export class CensosController {
  constructor(private readonly service: CensosService) {}

  @Roles('JefaturaDAE')
  @Post()
  crear(@Body() datos: CrearCensoDto, @UsuarioActual() usuario: UsuarioToken) {
    datos.creadoPor = usuario.id;
    return this.service.crear(datos);
  }

  // GET /censos?anio=2026&estado=Abierto
  @Get()
  obtenerTodos(
    @Query('anio', new ParseIntPipe({ optional: true })) anio?: number,
    @Query('estado') estado?: string,
  ) {
    return this.service.obtenerTodos(anio, estado);
  }

  // GET /censos/:id/avance  (más específica: va antes que ':id')
  // GET /censos/:id/informe
  @Roles('JefaturaDAE', 'TecnicoDAE')
  @Get(':id/informe')
  informe(@Param('id') id: string, @UsuarioActual() usuario: UsuarioToken) {
    return this.service.informe(id, usuario.rol === 'TecnicoDAE' ? usuario.ambito : undefined);
  }

  @Roles('JefaturaDAE', 'TecnicoDAE')
  @Get(':id/avance')
  avance(@Param('id') id: string) {
    return this.service.avance(id);
  }

  @Get(':id')
  obtenerPorId(@Param('id') id: string) {
    return this.service.obtenerPorId(id);
  }

  // PATCH /censos/:id/estado   { "estado": "Abierto" }
  @Roles('JefaturaDAE')
  @Put(':id/estado')
  @Patch(':id/estado')
  cambiarEstado(@Param('id') id: string, @Body() datos: CambiarEstadoCensoDto) {
    return this.service.cambiarEstado(id, datos.estado);
  }

  @Roles('JefaturaDAE')
  @Put(':id')
  @Patch(':id')
  actualizar(@Param('id') id: string, @Body() datos: ActualizarCensoDto) {
    return this.service.actualizar(id, datos);
  }

  @Roles('JefaturaDAE')
  @Delete(':id')
  eliminar(@Param('id') id: string) {
    return this.service.eliminar(id);
  }
}
