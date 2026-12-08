import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ModuleCarouselComponent } from './module-carousel.component';
import { RevealService } from '../../../../shared/directives/reveal/reveal.service';
import { LanguageService } from '../../../../shared/i18n/language.service';

describe('ModuleCarouselComponent', () => {
  let fixture: ComponentFixture<ModuleCarouselComponent>;
  let host: HTMLElement;
  let reducedMotion: boolean;
  let intersectionChanged: IntersectionObserverCallback;
  let disconnect: jasmine.Spy;

  beforeEach(async () => {
    reducedMotion = false;
    disconnect = jasmine.createSpy('disconnect');
    spyOn(window, 'IntersectionObserver').and.callFake(function (callback: IntersectionObserverCallback) {
      intersectionChanged = callback;
      return { observe: () => undefined, disconnect, unobserve: () => undefined } as unknown as IntersectionObserver;
    });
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

  function setVisible(visible: boolean): void {
    intersectionChanged([{ target: host, isIntersecting: visible, intersectionRatio: visible ? 0.5 : 0, time: 0, boundingClientRect: host.getBoundingClientRect(), intersectionRect: host.getBoundingClientRect(), rootBounds: null }], {} as IntersectionObserver);
    fixture.detectChanges();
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
    setVisible(true);
    tick(4999);
    expect(title()).toBe('Planillas y Control de Asistencia');
    tick(1);
    expect(title()).toBe('Plataforma de Gestión de Talento Humano');
    expect(host.querySelector('.module-card img')!.getAttribute('src')).toContain('module-talent.webp');
    expect(host.querySelector('.more-link')!.getAttribute('href')).toBe('/soluciones/gestion-del-talento-humano');
    tick(20000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    fixture.destroy();
    expect(disconnect).toHaveBeenCalled();
    tick(10000);
  }));

  it('pauses on hover and focus, then resumes', fakeAsync(() => {
    render();
    setVisible(true);
    const section = host.querySelector('section')!;
    section.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    tick(5000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    section.dispatchEvent(new MouseEvent('mouseleave'));
    section.dispatchEvent(new FocusEvent('focusin'));
    section.dispatchEvent(new FocusEvent('focusout', { relatedTarget: host.querySelector('.next') }));
    fixture.detectChanges();
    tick(5000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    fixture.detectChanges();
    expect(host.querySelector('.module-card')!.getAttribute('aria-live')).toBe('polite');
    section.dispatchEvent(new FocusEvent('focusout', { relatedTarget: null }));
    fixture.detectChanges();
    tick(5000);
    expect(title()).toBe('Plataforma de Gestión de Talento Humano');
    tick(5000);
    expect(title()).toBe('Seguridad y Salud Ocupacional');
  }));

  it('respects reduced motion and still supports manual navigation', fakeAsync(() => {
    reducedMotion = true;
    render();
    setVisible(true);
    tick(10000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    expect(host.querySelector('.module-card')!.getAttribute('aria-live')).toBe('polite');
    host.querySelector<HTMLButtonElement>('.next')!.click();
    expect(title()).toBe('Plataforma de Gestión de Talento Humano');
  }));

  it('waits for the section to enter the viewport and restarts the reading period on re-entry', fakeAsync(() => {
    render();
    tick(15000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    intersectionChanged([{ target: host, isIntersecting: true, intersectionRatio: 0.1, time: 0, boundingClientRect: host.getBoundingClientRect(), intersectionRect: host.getBoundingClientRect(), rootBounds: null }], {} as IntersectionObserver);
    fixture.detectChanges();
    tick(5000);
    expect(title()).toBe('Planillas y Control de Asistencia');
    setVisible(true);
    tick(4999);
    expect(title()).toBe('Planillas y Control de Asistencia');
    tick(1);
    expect(title()).toBe('Plataforma de Gestión de Talento Humano');
    setVisible(false);
    tick(15000);
    expect(title()).toBe('Plataforma de Gestión de Talento Humano');
    setVisible(true);
    tick(4999);
    expect(title()).toBe('Plataforma de Gestión de Talento Humano');
    tick(1);
    expect(title()).toBe('Seguridad y Salud Ocupacional');
  }));
});
