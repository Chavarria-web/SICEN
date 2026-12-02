import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { UsuarioActual, UsuarioToken } from '../auth/decorators/usuario-actual.decorator';
import { FormulariosService } from './formularios.service';
import { CrearFormularioDto } from './dto/crear-formulario.dto';
import { ActualizarFormularioDto } from './dto/actualizar-formulario.dto';
import { DuplicarFormularioDto } from './dto/duplicar-formulario.dto';

@Controller('formularios')
export class FormulariosController {
  constructor(private readonly service: FormulariosService) {}

  @Roles('JefaturaDAE')
  @Post()
  crear(@Body() datos: CrearFormularioDto, @UsuarioActual() usuario: UsuarioToken) {
    datos.creadoPor = usuario.id;
    return this.service.crear(datos);
  }

  // GET /formularios?esPlantilla=true
  @Get()
  obtenerTodos(@Query('esPlantilla') esPlantilla?: string) {
    return this.service.obtenerTodos(esPlantilla);
  }

  @Get(':id')
  obtenerPorId(@Param('id') id: string) {
    return this.service.obtenerPorId(id);
  }

  // POST /formularios/:id/duplicar
  @Roles('JefaturaDAE')
  @Post(':id/duplicar')
  duplicar(@Param('id') id: string, @Body() datos: DuplicarFormularioDto, @UsuarioActual() usuario: UsuarioToken) {
    datos.creadoPor = usuario.id;
    return this.service.duplicar(id, datos);
  }

  @Roles('JefaturaDAE')
  @Put(':id')
  @Patch(':id')
  actualizar(@Param('id') id: string, @Body() datos: ActualizarFormularioDto) {
    return this.service.actualizar(id, datos);
  }

  @Roles('JefaturaDAE')
  @Delete(':id')
  eliminar(@Param('id') id: string) {
    return this.service.eliminar(id);
  }
}
