import { Injectable, signal, effect } from '@angular/core';

export type ThemeMode = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly mode = signal<ThemeMode>(this.getInitialTheme());

  constructor() {
    effect(() => {
      const isDark = this.mode() === 'dark';
      document.documentElement.classList.toggle('dark', isDark);
      localStorage.setItem('theme', this.mode());
    });
  }

  toggle(): void {
    this.mode.update(m => (m === 'light' ? 'dark' : 'light'));
  }

  private getInitialTheme(): ThemeMode {
    const saved = localStorage.getItem('theme') as ThemeMode | null;
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
}
