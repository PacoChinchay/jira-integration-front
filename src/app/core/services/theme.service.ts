import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly isDark = signal(false);

  constructor() {
    const saved = localStorage.getItem('hermes-theme');
    const dark = saved === 'dark';
    this.isDark.set(dark);
    this.apply(dark);
  }

  toggle(): void {
    this.isDark.update(v => !v);
    this.apply(this.isDark());
    localStorage.setItem('hermes-theme', this.isDark() ? 'dark' : 'light');
  }

  private apply(dark: boolean): void {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
}
