import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { Test } from '@nestjs/testing';
import {
  ValidationPipe,
  type INestApplication,
  type ExecutionContext,
} from '@nestjs/common';
import request from 'supertest';
import { PerfilController } from './perfil.controller.js';
import { PerfilService } from './perfil.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

describe('HTTP perfil propio', () => {
  let app: INestApplication;
  const service = {
    obtener: vi.fn(),
    actualizar: vi.fn(),
    cambiarFoto: vi.fn(),
    quitarFoto: vi.fn(),
  };
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [PerfilController],
      providers: [{ provide: PerfilService, useValue: service }, RolesGuard],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest();
          if (!req.headers.authorization) return false;
          req.user = {
            id: 'cliente-autenticado',
            rol: req.headers.authorization === 'admin' ? 'ADMIN' : 'CLIENTE',
          };
          return true;
        },
      })
      .compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });
  afterAll(async () => {
    await app.close();
  });
  beforeEach(() => {
    vi.clearAllMocks();
  });
  it('usa únicamente la identidad autenticada y rechaza administradores', async () => {
    service.obtener.mockResolvedValue({
      id: 'cliente-autenticado',
      nombre: 'Ana',
    });
    expect(
      (
        await request(app.getHttpServer())
          .get('/perfil')
          .set('Authorization', 'cliente')
      ).status,
    ).toBe(200);
    expect(service.obtener).toHaveBeenCalledExactlyOnceWith(
      'cliente-autenticado',
    );
    expect(
      (
        await request(app.getHttpServer())
          .get('/perfil')
          .set('Authorization', 'admin')
      ).status,
    ).toBe(403);
  });
  it('rechaza rol, contraseña, id ajeno y nombre vacío', async () => {
    for (const body of [
      { rol: 'ADMIN' },
      { contrasena: '123456' },
      { id: 'otra-persona' },
      { nombre: '   ' },
      { nombre: null },
      { correo: null },
      { telefono: null },
    ]) {
      expect(
        (
          await request(app.getHttpServer())
            .patch('/perfil')
            .set('Authorization', 'cliente')
            .send(body)
        ).status,
      ).toBe(400);
    }
    expect(service.actualizar).not.toHaveBeenCalled();
  });
  it('valida datos y actualiza solo el cliente autenticado', async () => {
    expect(
      (
        await request(app.getHttpServer())
          .patch('/perfil')
          .set('Authorization', 'cliente')
          .send({
            nombre: ' Ana ',
            correo: 'ana@example.com',
            telefono: '6621234567',
          })
      ).status,
    ).toBe(200);
    expect(service.actualizar).toHaveBeenCalledWith(
      'cliente-autenticado',
      expect.objectContaining({ nombre: 'Ana' }),
    );
  });
  it('no acepta texto disfrazado de imagen ni un archivo demasiado grande', async () => {
    const fake = await request(app.getHttpServer())
      .put('/perfil/foto')
      .set('Authorization', 'cliente')
      .attach('foto', Buffer.from('no soy una imagen'), {
        filename: 'foto.png',
        contentType: 'image/png',
      });
    expect(fake.status).toBe(400);
    const large = await request(app.getHttpServer())
      .put('/perfil/foto')
      .set('Authorization', 'cliente')
      .attach('foto', Buffer.alloc(5 * 1024 * 1024 + 1), 'foto.jpg');
    expect(large.status).toBe(413);
    expect(service.cambiarFoto).not.toHaveBeenCalled();
  });
  it('acepta una imagen PNG válida y rechaza una foto ausente', async () => {
    const png = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j3ioAAAAASUVORK5CYII=',
      'base64',
    );
    expect(
      (
        await request(app.getHttpServer())
          .put('/perfil/foto')
          .set('Authorization', 'cliente')
          .attach('foto', png, 'foto.png')
      ).status,
    ).toBe(200);
    expect(service.cambiarFoto).toHaveBeenCalledWith(
      'cliente-autenticado',
      png,
    );
    expect(
      (
        await request(app.getHttpServer())
          .put('/perfil/foto')
          .set('Authorization', 'cliente')
      ).status,
    ).toBe(400);
  });
});
