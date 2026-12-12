import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomePageComponent } from './home-page.component';
import { SiteLanguageService } from '../../services/site-language.service';

describe('HomePageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders the hero background, Spanish copy, registration action, and feature pillars', () => {
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const background = element.querySelector<HTMLImageElement>('.home-hero__background');

    expect(background?.getAttribute('src')).toBe('images/branding/home-background.webp');
    expect(element.querySelector('#home-title')?.textContent).toContain('UNA NUEVA ERA');
    expect(element.querySelector('.home-action--primary')).toBeNull();
    expect(element.querySelector('.home-action--secondary')?.getAttribute('href')).toBe(
      '/registrations',
    );
    expect(element.querySelector('.home-action--secondary')?.textContent).toContain(
      'INSCRIBE A TU EQUIPO',
    );
    expect(element.querySelectorAll('.home-pillar')).toHaveLength(3);
  });

  it('updates home copy when the shared site language changes', () => {
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();

    TestBed.inject(SiteLanguageService).setLanguage('en');
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('#home-title')?.textContent).toContain('A NEW ERA');
    expect(element.querySelector('.home-pillar__title')?.textContent).toBe('COMPETITION');
  });
});