import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PerfilService } from './perfil.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { CloudinaryService } from './cloudinary.service.js';

describe('Persistencia del perfil y ciclo de vida de fotos', () => {
  let service: PerfilService;
  const prisma = { usuario: { findUnique: vi.fn(), updateMany: vi.fn() } };
  const usuarios = { actualizarUsuario: vi.fn() };
  const fotos = { subir: vi.fn(), limpiar: vi.fn() };
  beforeEach(() => {
    vi.resetAllMocks();
    service = new PerfilService(
      prisma as unknown as PrismaService,
      usuarios as unknown as UsuariosService,
      fotos as unknown as CloudinaryService,
    );
    prisma.usuario.findUnique.mockResolvedValue({
      id: 'cliente',
      fotoPerfilPublicId: 'vieja',
    });
    prisma.usuario.updateMany.mockResolvedValue({ count: 1 });
    fotos.subir.mockResolvedValue({
      publicId: 'nueva',
      url: 'https://res.cloudinary.com/demo/nueva.jpg',
    });
  });
  it('si Cloudinary falla no modifica BD ni elimina la foto anterior', async () => {
    fotos.subir.mockRejectedValue(new Error('sin conexión'));
    await expect(
      service.cambiarFoto('cliente', Buffer.from('foto')),
    ).rejects.toThrow();
    expect(prisma.usuario.updateMany).not.toHaveBeenCalled();
    expect(fotos.limpiar).not.toHaveBeenCalled();
  });
  it('si falla la BD limpia la nueva imagen y conserva la anterior', async () => {
    prisma.usuario.updateMany.mockRejectedValue(new Error('BD no disponible'));
    await expect(
      service.cambiarFoto('cliente', Buffer.from('foto')),
    ).rejects.toThrow();
    expect(fotos.limpiar).toHaveBeenCalledExactlyOnceWith('nueva');
  });
  it('limpia la foto anterior después de guardar la nueva', async () => {
    await service.cambiarFoto('cliente', Buffer.from('foto'));
    expect(prisma.usuario.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'cliente', fotoPerfilPublicId: 'vieja' },
      }),
    );
    expect(fotos.limpiar).toHaveBeenCalledExactlyOnceWith('vieja');
    expect(prisma.usuario.updateMany.mock.invocationCallOrder[0]).toBeLessThan(
      fotos.limpiar.mock.invocationCallOrder[0],
    );
  });
  it('un cambio concurrente no sobrescribe ni elimina la foto ganadora', async () => {
    prisma.usuario.updateMany.mockResolvedValue({ count: 0 });
    await expect(
      service.cambiarFoto('cliente', Buffer.from('foto')),
    ).rejects.toThrow('otro dispositivo');
    expect(fotos.limpiar).toHaveBeenCalledExactlyOnceWith('nueva');
  });
  it('al quitar foto primero actualiza la BD y luego limpia Cloudinary', async () => {
    await service.quitarFoto('cliente');
    expect(prisma.usuario.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { fotoPerfilUrl: null, fotoPerfilPublicId: null },
      }),
    );
    expect(prisma.usuario.updateMany.mock.invocationCallOrder[0]).toBeLessThan(
      fotos.limpiar.mock.invocationCallOrder[0],
    );
  });
  it('filtra campos administrativos incluso si alguien llama al servicio directamente', async () => {
    await service.actualizar('cliente', {
      nombre: 'Ana',
      rol: 'ADMIN',
      contrasena: 'secreto',
    } as never);
    expect(usuarios.actualizarUsuario).toHaveBeenCalledExactlyOnceWith(
      'cliente',
      { nombre: 'Ana', correo: undefined, telefono: undefined },
      'cliente',
    );
  });
});
