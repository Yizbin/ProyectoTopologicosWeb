import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import type { ResultadoPaginado, UsuarioPublico } from '../../../../core/models';
import { AuthService } from '../../../../core/services/auth.service';
import { UsuariosAdminService } from '../../services/usuarios-admin.service';
import { UsuariosListPageComponent } from './usuarios-list-page.component';

describe('UsuariosListPageComponent', () => {
  const mockResultado: ResultadoPaginado<UsuarioPublico> = {
    items: [
      {
        id: 'usr-1',
        nombre: 'Laura Mendoza',
        correo: 'laura@correo.com',
        telefono: '6441000100',
        rol: 'CLIENTE',
        activo: true,
        fotoPerfilUrl: 'https://cdn.ejemplo.com/laura.jpg',
      },
      {
        id: 'usr-2',
        nombre: 'Mario López',
        correo: 'mario@correo.com',
        telefono: '6441000101',
        rol: 'CLIENTE',
        activo: true,
        fotoPerfilUrl: null,
      },
    ],
    total: 2,
    page: 1,
    limit: 10,
    totalPages: 1,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UsuariosListPageComponent],
      providers: [
        provideRouter([]),
        {
          provide: UsuariosAdminService,
          useValue: {
            listar: () => of(mockResultado),
            cambiarEstado: () => of(mockResultado.items[0]),
          },
        },
        {
          provide: AuthService,
          useValue: {
            user: () => ({
              id: 'adm-1',
              nombre: 'Admin',
              correo: 'admin@sistema.local',
              rol: 'ADMIN',
            }),
          },
        },
      ],
    }).compileComponents();
  });

  it('renderiza la tabla de usuarios mostrando avatar con foto o iniciales según corresponda', () => {
    const fixture = TestBed.createComponent(UsuariosListPageComponent);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    const imgs = host.querySelectorAll('app-user-avatar img');
    expect(imgs.length).toBe(1);
    expect(imgs[0].getAttribute('src')).toBe('https://cdn.ejemplo.com/laura.jpg');
    expect(host.textContent).toContain('ML');
    expect(host.textContent).toContain('Laura Mendoza');
    expect(host.textContent).toContain('Mario López');
  });
});
