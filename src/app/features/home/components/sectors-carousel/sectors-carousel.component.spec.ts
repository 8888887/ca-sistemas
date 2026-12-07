import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RevealService } from '../../../../shared/directives/reveal/reveal.service';
import { LANGUAGE_STORAGE_KEY, LanguageService } from '../../../../shared/i18n/language.service';
import { SectorsCarouselComponent } from './sectors-carousel.component';

describe('SectorsCarouselComponent', () => {
  let fixture: ComponentFixture<SectorsCarouselComponent>;
  let host: HTMLElement;
  let viewport: HTMLElement;
  let previousLanguage: string | null;

  beforeEach(async () => {
    previousLanguage = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    spyOn(window, 'matchMedia').and.returnValue({matches: true} as MediaQueryList);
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

  function position(): string {
    fixture.detectChanges();
    return host.querySelector('.carousel-position')!.textContent!.trim();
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
    expect(position()).toBe('1 / 20');
  });

  it('supports both arrows, loops at the boundary, and navigates with the keyboard', fakeAsync(() => {
    click('.previous');
    expect(position()).toBe('20 / 20');
    tick(200);
    click('.next');
    expect(position()).toBe('1 / 20');
    viewport.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true, cancelable: true}));
    expect(position()).toBe('2 / 20');
    viewport.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowLeft', bubbles: true, cancelable: true}));
    expect(position()).toBe('1 / 20');
    tick(200);
  }));

  it('updates the current sector after a native swipe and translates labels', fakeAsync(() => {
    const cards = host.querySelectorAll('.sector-card');
    const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
    viewport.scrollLeft += step * 5;
    viewport.dispatchEvent(new Event('scroll'));
    expect(position()).toBe('6 / 20');
    TestBed.inject(LanguageService).setLanguage('en');
    fixture.detectChanges();
    expect(host.querySelector('.next')!.getAttribute('aria-label')).toBe('Next sector');
    expect(host.querySelectorAll('.sector-card:not([aria-hidden])')[0].textContent).toContain('Education');
    tick(200);
  }));
});
