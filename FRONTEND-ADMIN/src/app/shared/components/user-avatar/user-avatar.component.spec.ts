import { TestBed } from '@angular/core/testing';
import { UserAvatarComponent } from './user-avatar.component';

describe('UserAvatarComponent', () => {
  it('renderiza la imagen circular cuando recibe una fotoPerfilUrl válida', async () => {
    TestBed.configureTestingModule({ imports: [UserAvatarComponent] });
    const fixture = TestBed.createComponent(UserAvatarComponent);
    fixture.componentRef.setInput('nombre', 'Laura Mendoza');
    fixture.componentRef.setInput(
      'fotoPerfilUrl',
      'https://cdn.ejemplo.com/laura.jpg',
    );
    fixture.componentRef.setInput('size', 'lg');
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    const img = host.querySelector('img');
    expect(img).toBeTruthy();
    expect(img!.getAttribute('src')).toBe('https://cdn.ejemplo.com/laura.jpg');
    expect(img!.classList.contains('h-16')).toBe(true);
    expect(img!.classList.contains('w-16')).toBe(true);
  });

  it('muestra las iniciales cuando fotoPerfilUrl es null', async () => {
    TestBed.configureTestingModule({ imports: [UserAvatarComponent] });
    const fixture = TestBed.createComponent(UserAvatarComponent);
    fixture.componentRef.setInput('nombre', 'Laura Mendoza');
    fixture.componentRef.setInput('fotoPerfilUrl', null);
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('img')).toBeNull();
    expect(host.textContent?.trim()).toBe('LM');
  });

  it('cae a iniciales cuando la imagen falla al cargar y se recupera si cambia la URL', async () => {
    TestBed.configureTestingModule({ imports: [UserAvatarComponent] });
    const fixture = TestBed.createComponent(UserAvatarComponent);
    fixture.componentRef.setInput('nombre', 'Carlos Soto');
    fixture.componentRef.setInput(
      'fotoPerfilUrl',
      'https://cdn.ejemplo.com/rota.jpg',
    );
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    const img = host.querySelector('img');
    expect(img).toBeTruthy();

    img!.dispatchEvent(new Event('error'));
    await fixture.whenStable();

    expect(host.querySelector('img')).toBeNull();
    expect(host.textContent?.trim()).toBe('CS');

    fixture.componentRef.setInput(
      'fotoPerfilUrl',
      'https://cdn.ejemplo.com/nueva.jpg',
    );
    await fixture.whenStable();

    const updatedImg = host.querySelector('img');
    expect(updatedImg).toBeTruthy();
    expect(updatedImg!.getAttribute('src')).toBe(
      'https://cdn.ejemplo.com/nueva.jpg',
    );
  });
});
