import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import { Usuario, RolUsuario } from '../dominio/entidades/usuario.entity.js';

describe('AuthService', () => {
  let authService: AuthService;
  let mockUsuariosService: any;
  let mockJwtService: any;

  beforeEach(() => {
    mockUsuariosService = {
      buscarPorCorreo: vi.fn(),
      crearUsuario: vi.fn(),
    };

    mockJwtService = {
      signAsync: vi.fn().mockResolvedValue('mocked_jwt_token_123'),
    };

    authService = new AuthService(mockUsuariosService, mockJwtService);
  });

  it('debe iniciar sesión exitosamente si las credenciales son válidas y devolver el token JWT', async () => {
    const rawPassword = 'password123';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const usuarioMock = new Usuario(
      'user-1',
      'Juan Pérez',
      'juan@correo.com',
      '555-1234',
      hashedPassword,
      RolUsuario.CLIENTE,
    );

    mockUsuariosService.buscarPorCorreo.mockResolvedValue(usuarioMock);

    const resultado = await authService.login({
      correo: 'juan@correo.com',
      contrasena: rawPassword,
    });

    expect(resultado.access_token).toBe('mocked_jwt_token_123');
    expect(resultado.usuario).toEqual({
      id: 'user-1',
      nombre: 'Juan Pérez',
      correo: 'juan@correo.com',
      rol: RolUsuario.CLIENTE,
      fotoPerfilUrl: null,
    });
    expect(resultado.usuario).not.toHaveProperty('contrasena');
    expect(resultado.usuario).not.toHaveProperty('fotoPerfilPublicId');
    expect(mockJwtService.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        sub: 'user-1',
        correo: 'juan@correo.com',
        rol: RolUsuario.CLIENTE,
      }),
    );
  });

  it('debe rechazar el login con UnauthorizedException si la contraseña no coincide', async () => {
    const hashedPassword = await bcrypt.hash('correct_password', 10);
    const usuarioMock = new Usuario(
      'user-1',
      'Juan Pérez',
      'juan@correo.com',
      '555-1234',
      hashedPassword,
      RolUsuario.CLIENTE,
    );

    mockUsuariosService.buscarPorCorreo.mockResolvedValue(usuarioMock);

    await expect(
      authService.login({
        correo: 'juan@correo.com',
        contrasena: 'wrong_password',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('debe rechazar el login con UnauthorizedException si el usuario no existe', async () => {
    mockUsuariosService.buscarPorCorreo.mockResolvedValue(null);

    await expect(
      authService.login({
        correo: 'inexistente@correo.com',
        contrasena: 'password123',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('debe registrar un usuario y generar un token JWT en el endpoint de registro', async () => {
    const usuarioCreado = new Usuario(
      'user-nuevo',
      'Ana Gómez',
      'ana@correo.com',
      '555-9876',
      'hashed_pwd',
      RolUsuario.CLIENTE,
    );

    mockUsuariosService.crearUsuario.mockResolvedValue(usuarioCreado);

    const resultado = await authService.registro({
      nombre: 'Ana Gómez',
      correo: 'ana@correo.com',
      telefono: '555-9876',
      contrasena: 'miPasswordSeguro',
      //rol: RolUsuario.CLIENTE,
    });

    expect(resultado.access_token).toBe('mocked_jwt_token_123');
    expect(resultado.usuario.correo).toBe('ana@correo.com');
    expect(resultado.usuario.fotoPerfilUrl).toBeNull();
    expect(resultado.usuario).not.toHaveProperty('contrasena');
    expect(resultado.usuario).not.toHaveProperty('fotoPerfilPublicId');
    expect(mockUsuariosService.crearUsuario).toHaveBeenCalled();
  });

  it('debe incluir fotoPerfilUrl en login sin exponer contraseña ni fotoPerfilPublicId', async () => {
    const rawPassword = 'password123';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const usuarioConFoto = Object.assign(
      new Usuario(
        'user-foto',
        'Laura Foto',
        'laura@correo.com',
        '644-100-0105',
        hashedPassword,
        RolUsuario.CLIENTE,
      ),
      {
        fotoPerfilUrl: 'https://cdn.ejemplo.com/perfiles/laura.jpg',
        fotoPerfilPublicId: 'casa-norte/perfiles/secret-id',
      },
    );

    mockUsuariosService.buscarPorCorreo.mockResolvedValue(usuarioConFoto);

    const resultado = await authService.login({
      correo: 'laura@correo.com',
      contrasena: rawPassword,
    });

    expect(resultado.usuario).toEqual({
      id: 'user-foto',
      nombre: 'Laura Foto',
      correo: 'laura@correo.com',
      rol: RolUsuario.CLIENTE,
      fotoPerfilUrl: 'https://cdn.ejemplo.com/perfiles/laura.jpg',
    });
    expect(resultado.usuario).not.toHaveProperty('contrasena');
    expect(resultado.usuario).not.toHaveProperty('fotoPerfilPublicId');
  });

  it('debe rechazar el login con ForbiddenException cuando el usuario está desactivado (activo === false)', async () => {
    const rawPassword = 'password123';
    const hashedPassword = await bcrypt.hash(rawPassword, 10);
    const usuarioInactivo = new Usuario(
      'user-inactivo',
      'Inactivo',
      'inactivo@correo.com',
      '555-0000',
      hashedPassword,
      RolUsuario.CLIENTE,
      false,
    );

    mockUsuariosService.buscarPorCorreo.mockResolvedValue(usuarioInactivo);

    await expect(
      authService.login({
        correo: 'inactivo@correo.com',
        contrasena: rawPassword,
      }),
    ).rejects.toThrow(ForbiddenException);
    expect(mockJwtService.signAsync).not.toHaveBeenCalled();
  });
});
