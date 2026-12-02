import { Body, Controller, DefaultValuePipe, Get, Param, ParseIntPipe, Patch, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { UsuarioActual, UsuarioToken } from '../auth/decorators/usuario-actual.decorator';
import { EnviosCensoService } from './envios-censo.service';
import { CrearEnvioCensoDto } from './dto/crear-envio-censo.dto';
import { GuardarRespuestasDto } from './dto/guardar-respuestas.dto';
import { AccionEnvioDto, DevolverEnvioDto } from './dto/acciones-envio.dto';

@Controller('envios-censo')
export class EnviosCensoController {
  constructor(private readonly service: EnviosCensoService) {}

  @Roles('Director')
  @Post()
  crear(@Body() datos: CrearEnvioCensoDto, @UsuarioActual() usuario: UsuarioToken) {
    // El Director solo puede crear envíos para su propio centro
    datos.centroEducativo = usuario.centroEducativo ?? datos.centroEducativo;
    return this.service.crear(datos);
  }

  // GET /envios-censo?censo=<id>&estado=Enviado&pagina=1&limite=50
  @Get()
  listar(
    @Query('pagina', new DefaultValuePipe(1), ParseIntPipe) pagina: number,
    @Query('limite', new DefaultValuePipe(50), ParseIntPipe) limite: number,
    @Query('censo') censo?: string,
    @Query('centroEducativo') centroEducativo?: string,
    @Query('estado') estado?: string,
    @UsuarioActual() usuario?: UsuarioToken,
  ) {
    // Alcance por rol: el Director ve su centro; el Técnico, los centros de su ámbito
    if (usuario?.rol === 'Director') centroEducativo = usuario.centroEducativo;
    const alcance = usuario?.rol === 'TecnicoDAE' ? usuario.ambito : undefined;
    return this.service.listar(pagina, limite, censo, centroEducativo, estado, alcance);
  }

  @Get(':id')
  obtenerPorId(@Param('id') id: string, @UsuarioActual() usuario: UsuarioToken) {
    return this.service.obtenerPorId(id, usuario);
  }

  // PUT /envios-censo/:id/respuestas  (reemplaza las respuestas guardadas)
  @Roles('Director')
  @Put(':id/respuestas')
  guardarRespuestas(@Param('id') id: string, @Body() datos: GuardarRespuestasDto, @UsuarioActual() usuario: UsuarioToken) {
    datos.usuario = usuario.id;
    return this.service.guardarRespuestas(id, datos, usuario);
  }

  @Roles('Director')
  @Patch(':id/enviar')
  enviar(@Param('id') id: string, @Body() datos: AccionEnvioDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.service.enviar(id, usuario.id, datos.observacion, usuario);
  }

  @Roles('TecnicoDAE', 'JefaturaDAE')
  @Patch(':id/devolver')
  devolver(@Param('id') id: string, @Body() datos: DevolverEnvioDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.service.devolver(id, usuario.id, datos.motivoDevolucion);
  }

  @Roles('TecnicoDAE', 'JefaturaDAE')
  @Patch(':id/aceptar')
  aceptar(@Param('id') id: string, @Body() datos: AccionEnvioDto, @UsuarioActual() usuario: UsuarioToken) {
    return this.service.aceptar(id, usuario.id, datos.observacion);
  }
}
