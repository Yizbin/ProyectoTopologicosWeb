import { Component, computed, input, linkedSignal } from '@angular/core';

export type UserAvatarSize = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<UserAvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-lg',
};

@Component({
  selector: 'app-user-avatar',
  standalone: true,
  template: `
    @if (showImage(); as url) {
      <img
        [src]="url"
        [alt]="'Foto de perfil de ' + nombre()"
        (error)="onImageError()"
        [class]="
          'inline-block shrink-0 rounded-full border border-stone-200 object-cover ' +
          sizeClasses()
        "
      />
    } @else {
      <span
        [attr.aria-label]="'Avatar de ' + nombre()"
        [class]="
          'inline-flex shrink-0 items-center justify-center rounded-full border border-stone-200 bg-[#e4e9e0] font-bold uppercase text-[#526e5c] ' +
          sizeClasses()
        "
      >
        {{ initials() }}
      </span>
    }
  `,
})
export class UserAvatarComponent {
  readonly nombre = input.required<string>();
  readonly fotoPerfilUrl = input<string | null | undefined>(null);
  readonly size = input<UserAvatarSize>('md');

  readonly imageFailed = linkedSignal({
    source: () => this.fotoPerfilUrl(),
    computation: () => false,
  });

  readonly normalizedUrl = computed(() => {
    const raw = this.fotoPerfilUrl();
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    return trimmed.length > 0 ? trimmed : null;
  });

  readonly showImage = computed(() =>
    this.imageFailed() ? null : this.normalizedUrl(),
  );

  readonly sizeClasses = computed(() => SIZE_CLASSES[this.size()]);

  readonly initials = computed(() => {
    const words = this.nombre().trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return '?';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  });

  onImageError(): void {
    this.imageFailed.set(true);
  }
}
