import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ModuleCarouselComponent } from './module-carousel.component';
import { RevealService } from '../../../../shared/directives/reveal/reveal.service';
import { LanguageService } from '../../../../shared/i18n/language.service';

describe('ModuleCarouselComponent', () => {
  let fixture: ComponentFixture<ModuleCarouselComponent>;
  let host: HTMLElement;
  let reducedMotion: boolean;

  beforeEach(async () => {
    reducedMotion = false;
    spyOn(window, 'matchMedia').and.returnValue({
      get matches() { return reducedMotion; },
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    } as unknown as MediaQueryList);
    await TestBed.configureTestingModule({
      imports: [ModuleCarouselComponent],
      providers: [provideRouter([]), { provide: RevealService, useValue: { watch: () => undefined } }],
    }).compileComponents();
    TestBed.inject(LanguageService).setLanguage('es');
  });

  afterEach(() => fixture?.destroy());

  function render(): void {
    fixture = TestBed.createComponent(ModuleCarouselComponent);
    fixture.detectChanges();
    host = fixture.nativeElement;
  }

  function title(): string {
    fixture.detectChanges();
    return host.querySelector('h3')!.textContent!;
  }

  it('starts with payroll and cycles in both directions with matching details', () => {
    render();
    expect(title()).toBe('Planillas y Control de Asistencia');
    expect(host.querySelector('.module-card img')!.getAttribute('src')).toContain('module-payroll.webp');
    host.querySelector<HTMLButtonElement>('.previous')!.click();
    fixture.detectChanges();
    expect(host.querySelector('h3')!.textContent).toBe('E-Learning');
    expect(host.querySelector('.more-link')!.getAttribute('href')).toBe('/soluciones/e-learning');
    host.querySelector<HTMLButtonElement>('.next')!.click();
    fixture.detectChanges();
    expect(title()).toBe('Planillas y Control de Asistencia');
    expect(host.querySelectorAll('[aria-current="true"]').length).toBe(1);
  });

  it('advances every five seconds and loops to payroll, cleaning up on destroy', fakeAsync(() => {
    render();
    tick(4999);
    expect(title()).toBe('Planillas y Control de Asistencia');
    tick(1);
    expect(title()).toBe('Plataforma de Gestión de Talento');
    expect(host.querySelector('.module-card img')!.getAttribute('src')).toContain('module-talent.webp');
    expect(host.querySelector('.more-link')!.getAttribute('href')).toBe('/soluciones/gestion-del-talento-humano');
    tick(20000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    fixture.destroy();
    tick(10000);
  }));

  it('pauses on hover and focus, then resumes', fakeAsync(() => {
    render();
    const section = host.querySelector('section')!;
    section.dispatchEvent(new MouseEvent('mouseenter'));
    tick(5000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    section.dispatchEvent(new MouseEvent('mouseleave'));
    section.dispatchEvent(new FocusEvent('focusin'));
    section.dispatchEvent(new FocusEvent('focusout', { relatedTarget: host.querySelector('.next') }));
    tick(5000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    fixture.detectChanges();
    expect(host.querySelector('.module-card')!.getAttribute('aria-live')).toBe('polite');
    section.dispatchEvent(new FocusEvent('focusout', { relatedTarget: null }));
    tick(5000);
    expect(title()).toBe('Plataforma de Gestión de Talento');
    tick(5000);
    expect(title()).toBe('Seguridad y Salud Ocupacional');
  }));

  it('respects reduced motion and still supports manual navigation', fakeAsync(() => {
    reducedMotion = true;
    render();
    tick(10000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    expect(host.querySelector('.module-card')!.getAttribute('aria-live')).toBe('polite');
    host.querySelector<HTMLButtonElement>('.next')!.click();
    expect(title()).toBe('Plataforma de Gestión de Talento');
  }));
});
