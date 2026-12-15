import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';

function createAppFixture() {
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  TestBed.inject(HttpTestingController)
    .expectOne('data/league-config.json')
    .flush({ seasons: [{ number: 1, divisions: [{ number: 1 }, { number: 2 }] }] });
  return fixture;
}

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('should create the app', () => {
    const fixture = createAppFixture();
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render the global header and router outlet', async () => {
    const fixture = createAppFixture();
    await TestBed.inject(Router).navigateByUrl('/home');
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-site-header')).not.toBeNull();
    expect(compiled.querySelector('router-outlet')).not.toBeNull();
    expect(compiled.querySelector('app-home-page')).not.toBeNull();

    await TestBed.inject(Router).navigateByUrl('/');
    expect(TestBed.inject(Router).url).toBe('/home');
  });
});
