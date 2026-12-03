import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { UsuariosModule } from '../usuarios/usuarios.module.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { PerfilController } from './perfil.controller.js';
import { PerfilService } from './perfil.service.js';
import { CloudinaryService } from './cloudinary.service.js';

@Module({
  imports: [AuthModule, UsuariosModule, PrismaModule],
  controllers: [PerfilController],
  providers: [PerfilService, CloudinaryService],
})
export class PerfilModule {}
