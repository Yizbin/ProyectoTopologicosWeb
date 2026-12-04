import {
  Body,
  Controller,
  Delete,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  ParseFilePipe,
  Patch,
  Put,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { RolUsuario } from '../dominio/entidades/usuario.entity.js';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto.js';
import { PerfilService } from './perfil.service.js';

const MAX_FOTO_BYTES = 5 * 1024 * 1024;

@ApiTags('Perfil del cliente')
@ApiBearerAuth()
@Controller('perfil')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(RolUsuario.CLIENTE)
export class PerfilController {
  constructor(private readonly perfil: PerfilService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener perfil del cliente autenticado' })
  obtener(@CurrentUser() user: { id: string }) {
    return this.perfil.obtener(user.id);
  }

  @Patch()
  @ApiOperation({
    summary: 'Actualizar datos personales del perfil del cliente',
  })
  actualizar(
    @CurrentUser() user: { id: string },
    @Body() dto: ActualizarPerfilDto,
  ) {
    return this.perfil.actualizar(user.id, dto);
  }

  @Put('foto')
  @ApiOperation({
    summary: 'Subir o reemplazar la foto de perfil del cliente',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['foto'],
      properties: { foto: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('foto', {
      limits: { fileSize: MAX_FOTO_BYTES, files: 1, fields: 0 },
    }),
  )
  cambiarFoto(
    @CurrentUser() user: { id: string },
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_FOTO_BYTES + 1 }),
          new FileTypeValidator({
            fileType: /^image\/(jpeg|png|webp)$/,
            errorMessage: 'Solo se permiten imágenes JPEG, PNG o WebP válidas.',
          }),
        ],
      }),
    )
    file: { buffer: Buffer },
  ) {
    return this.perfil.cambiarFoto(user.id, file.buffer);
  }

  @Delete('foto')
  @ApiOperation({ summary: 'Eliminar la foto de perfil del cliente' })
  quitarFoto(@CurrentUser() user: { id: string }) {
    return this.perfil.quitarFoto(user.id);
  }
}
