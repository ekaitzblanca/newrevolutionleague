import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';

export type SiteLanguage = 'es' | 'en';

@Injectable({ providedIn: 'root' })
export class SiteLanguageService {
  private readonly document = inject(DOCUMENT);

  readonly language = signal<SiteLanguage>('es');

  setLanguage(language: SiteLanguage): void {
    this.language.set(language);
    this.document.documentElement.lang = language;
  }
}