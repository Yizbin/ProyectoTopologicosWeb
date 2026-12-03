import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto.js';
import { CloudinaryService } from './cloudinary.service.js';

const selectPerfil = {
  id: true,
  nombre: true,
  correo: true,
  telefono: true,
  fotoPerfilUrl: true,
} as const;

@Injectable()
export class PerfilService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly usuarios: UsuariosService,
    private readonly fotos: CloudinaryService,
  ) {}

  async obtener(id: string) {
    const perfil = await this.prisma.usuario.findUnique({
      where: { id },
      select: selectPerfil,
    });
    if (!perfil) throw new NotFoundException('No se encontró tu perfil.');
    return perfil;
  }

  async actualizar(id: string, dto: ActualizarPerfilDto) {
    try {
      // Lista explícita: nunca permitir rol, estado ni contraseña en el perfil propio.
      await this.usuarios.actualizarUsuario(
        id,
        { nombre: dto.nombre, correo: dto.correo, telefono: dto.telefono },
        id,
      );
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'El correo ya está registrado por otro usuario.',
        );
      }
      throw error;
    }
    return this.obtener(id);
  }

  async cambiarFoto(id: string, buffer: Buffer) {
    const anterior = await this.prisma.usuario.findUnique({
      where: { id },
      select: { fotoPerfilPublicId: true },
    });
    if (!anterior) throw new NotFoundException('No se encontró tu perfil.');
    const nueva = await this.fotos.subir(buffer);
    try {
      const result = await this.prisma.usuario.updateMany({
        where: { id, fotoPerfilPublicId: anterior.fotoPerfilPublicId },
        data: { fotoPerfilUrl: nueva.url, fotoPerfilPublicId: nueva.publicId },
      });
      if (result.count !== 1)
        throw new ConflictException(
          'La foto cambió desde otro dispositivo. Actualiza el perfil e intenta de nuevo.',
        );
    } catch (error) {
      await this.fotos.limpiar(nueva.publicId);
      throw error;
    }
    if (anterior.fotoPerfilPublicId)
      await this.fotos.limpiar(anterior.fotoPerfilPublicId);
    return this.obtener(id);
  }

  async quitarFoto(id: string) {
    const anterior = await this.prisma.usuario.findUnique({
      where: { id },
      select: { fotoPerfilPublicId: true },
    });
    if (!anterior) throw new NotFoundException('No se encontró tu perfil.');
    const result = await this.prisma.usuario.updateMany({
      where: { id, fotoPerfilPublicId: anterior.fotoPerfilPublicId },
      data: { fotoPerfilUrl: null, fotoPerfilPublicId: null },
    });
    if (result.count !== 1)
      throw new ConflictException(
        'La foto cambió desde otro dispositivo. Actualiza el perfil.',
      );
    if (anterior.fotoPerfilPublicId)
      await this.fotos.limpiar(anterior.fotoPerfilPublicId);
    return this.obtener(id);
  }
}
