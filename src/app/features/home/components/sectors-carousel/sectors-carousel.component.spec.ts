import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RevealService } from '../../../../shared/directives/reveal/reveal.service';
import { LANGUAGE_STORAGE_KEY, LanguageService } from '../../../../shared/i18n/language.service';
import { SectorsCarouselComponent } from './sectors-carousel.component';

describe('SectorsCarouselComponent', () => {
  let fixture: ComponentFixture<SectorsCarouselComponent>;
  let host: HTMLElement;
  let viewport: HTMLElement;
  let previousLanguage: string | null;
  let reducedMotion: boolean;
  let intersectionChanged: IntersectionObserverCallback;
  let preferenceChanged: () => void;

  beforeEach(async () => {
    previousLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    reducedMotion = true;
    spyOn(window, 'matchMedia').and.returnValue({
      get matches() { return reducedMotion; },
      addEventListener: (_type: string, listener: () => void) => { preferenceChanged = listener; },
      removeEventListener: () => undefined,
    } as unknown as MediaQueryList);
    spyOn(window, 'IntersectionObserver').and.callFake(function (callback: IntersectionObserverCallback) {
      intersectionChanged = callback;
      return {observe: () => undefined, disconnect: () => undefined} as unknown as IntersectionObserver;
    });
    spyOn(window, 'ResizeObserver').and.callFake(function () {
      return {observe: () => undefined, disconnect: () => undefined} as unknown as ResizeObserver;
    });
    await TestBed.configureTestingModule({
      imports: [SectorsCarouselComponent],
      providers: [{provide: RevealService, useValue: {watch: () => undefined}}],
    }).compileComponents();
    TestBed.inject(LanguageService).setLanguage('es');
    fixture = TestBed.createComponent(SectorsCarouselComponent);
    fixture.detectChanges();
    host = fixture.nativeElement;
    viewport = host.querySelector('#sectors-viewport')!;
    spyOn(viewport, 'scrollTo').and.callFake((options?: ScrollToOptions | number) => {
      if (typeof options === 'object') viewport.scrollLeft = options.left ?? viewport.scrollLeft;
      viewport.dispatchEvent(new Event('scroll'));
    });
  });

  afterEach(() => {
    fixture.destroy();
    if (previousLanguage === null) localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    else localStorage.setItem(LANGUAGE_STORAGE_KEY, previousLanguage);
  });

  function firstVisibleName(): string {
    fixture.detectChanges();
    const bounds = viewport.getBoundingClientRect();
    const first = [...host.querySelectorAll('.sector-card')].find(card => {
      const rect = card.getBoundingClientRect();
      return rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1;
    });
    return first!.textContent!.trim();
  }

  function setVisible(visible: boolean): void {
    intersectionChanged([{target: viewport, isIntersecting: visible, intersectionRatio: visible ? 0.5 : 0, boundingClientRect: viewport.getBoundingClientRect(), intersectionRect: viewport.getBoundingClientRect(), rootBounds: null, time: 0}], {} as IntersectionObserver);
    fixture.detectChanges();
  }

  function click(selector: string): void {
    host.querySelector<HTMLButtonElement>(selector)!.click();
    fixture.detectChanges();
  }

  it('keeps all twenty sectors accessible with the five principal sectors first', () => {
    const originals = host.querySelectorAll('.sector-card:not([aria-hidden])');
    expect(originals.length).toBe(20);
    expect([...originals].slice(0, 5).map(card => card.textContent!.trim())).toEqual([
      'Educación', 'Entidades Financieras', 'Automotriz', 'Minería', 'Negocio',
    ]);
    expect(host.querySelectorAll('.sector-card[aria-hidden="true"]').length).toBe(10);
    expect(firstVisibleName()).toBe('Educación');
    expect(host.querySelector('.carousel-position')).toBeNull();
  });

  it('supports both arrows, loops at the boundary, and navigates with the keyboard', fakeAsync(() => {
    click('.previous');
    expect(firstVisibleName()).toBe('Seguridad, peajes y abogados');
    tick(200);
    click('.next');
    expect(firstVisibleName()).toBe('Educación');
    viewport.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true, cancelable: true}));
    expect(firstVisibleName()).toBe('Entidades Financieras');
    viewport.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft', bubbles: true, cancelable: true}));
    expect(firstVisibleName()).toBe('Educación');
    tick(200);
  }));

  it('updates the current sector after a native swipe and translates labels', fakeAsync(() => {
    const cards = host.querySelectorAll('.sector-card');
    const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    viewport.scrollLeft += step * 5;
    viewport.dispatchEvent(new Event('scroll'));
    expect(firstVisibleName()).toBe('Inmobiliaria y construcción');
    TestBed.inject(LanguageService).setLanguage('en');
    fixture.detectChanges();
    expect(host.querySelector('.next')!.getAttribute('aria-label')).toBe('Next sector');
    expect(host.querySelectorAll('.sector-card:not([aria-hidden])')[0].textContent).toContain('Education');
    tick(200);
  }));

  it('starts automatic movement only when visible and pauses outside the viewport', fakeAsync(() => {
    reducedMotion = false;
    preferenceChanged();
    fixture.detectChanges();
    tick(10000);
    expect(firstVisibleName()).toBe('Educación');
    setVisible(true);
    tick(3999);
    expect(firstVisibleName()).toBe('Educación');
    tick(1);
    expect(firstVisibleName()).toBe('Entidades Financieras');
    setVisible(false);
    tick(10000);
    expect(firstVisibleName()).toBe('Entidades Financieras');
    setVisible(true);
    tick(4000);
    expect(firstVisibleName()).toBe('Automotriz');
    fixture.destroy();
    tick(10000);
  }));

  it('pauses on hover, keyboard focus and reduced motion without blocking manual navigation', fakeAsync(() => {
    reducedMotion = false;
    preferenceChanged();
    setVisible(true);
    const section = host.querySelector('section')!;
    section.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    tick(5000);
    expect(firstVisibleName()).toBe('Educación');
    section.dispatchEvent(new MouseEvent('mouseleave'));
    section.dispatchEvent(new FocusEvent('focusin'));
    fixture.detectChanges();
    tick(5000);
    expect(firstVisibleName()).toBe('Educación');
    section.dispatchEvent(new FocusEvent('focusout', {relatedTarget: null}));
    fixture.detectChanges();
    tick(4000);
    expect(firstVisibleName()).toBe('Entidades Financieras');
    reducedMotion = true;
    preferenceChanged();
    fixture.detectChanges();
    tick(10000);
    expect(firstVisibleName()).toBe('Entidades Financieras');
    click('.next');
    expect(firstVisibleName()).toBe('Automotriz');
    tick(200);
  }));
});
