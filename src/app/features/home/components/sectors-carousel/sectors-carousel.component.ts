import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';
import { RevealDirective } from '../../../../shared/directives/reveal/reveal.directive';
import { SECTORS } from '../../data/home.data';

@Component({
  selector: 'app-sectors-carousel',
  imports: [TranslatePipe, IconComponent, RevealDirective],
  templateUrl: './sectors-carousel.component.html',
  styleUrl: './sectors-carousel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SectorsCarouselComponent {
  protected readonly sectors = SECTORS;
  protected readonly index = signal(0);
  private readonly copies = 5;
  protected readonly slides = [
    ...SECTORS.slice(-this.copies).map(sector => ({ sector, duplicate: true, key: 'before-' + sector.name })),
    ...SECTORS.map(sector => ({ sector, duplicate: false, key: sector.name })),
    ...SECTORS.slice(0, this.copies).map(sector => ({ sector, duplicate: true, key: 'after-' + sector.name })),
  ];
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly view = inject(DOCUMENT).defaultView;
  private readonly destroyRef = inject(DestroyRef);
  private step = 0;
  private inset = 0;
  private viewportWidth = 0;
  private settleTimer?: number;

  constructor() {
    afterNextRender(() => {
      const viewport = this.viewport().nativeElement;
      const measure = () => {
        const card = viewport.querySelector<HTMLElement>('.sector-card');
        if (!card || !this.view) return;
        const style = this.view.getComputedStyle(viewport);
        const track = viewport.querySelector<HTMLElement>('.sector-track')!;
        this.step = card.getBoundingClientRect().width + parseFloat(this.view.getComputedStyle(track).columnGap);
        this.inset = parseFloat(style.scrollPaddingLeft);
        this.viewportWidth = viewport.clientWidth;
        this.scrollTo(this.index() + this.copies, 'instant');
      };
      measure();
      const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined;
      observer?.observe(viewport);
      if (!observer) this.view?.addEventListener('resize', measure);
      this.destroyRef.onDestroy(() => {
        observer?.disconnect();
        this.view?.removeEventListener('resize', measure);
      });
    });
    this.destroyRef.onDestroy(() => this.view?.clearTimeout(this.settleTimer));
  }

  protected move(direction: number): void {
    if (!this.step) return;
    const position = Math.round((this.viewport().nativeElement.scrollLeft + this.inset) / this.step);
    this.scrollTo(position + direction, this.view?.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
  }

  protected onArrow(event: Event, direction: number): void {
    event.preventDefault();
    this.move(direction);
  }

  protected onScroll(): void {
    if (!this.step || !this.view) return;
    if (this.viewport().nativeElement.clientWidth !== this.viewportWidth) return;
    const position = Math.round((this.viewport().nativeElement.scrollLeft + this.inset) / this.step);
    this.index.set(((position - this.copies) % this.sectors.length + this.sectors.length) % this.sectors.length);
    this.view.clearTimeout(this.settleTimer);
    this.settleTimer = this.view.setTimeout(() => {
      if (position < this.copies || position >= this.copies + this.sectors.length) {
        this.scrollTo(this.index() + this.copies, 'instant');
      }
    }, 180);
  }

  private scrollTo(position: number, behavior: ScrollBehavior): void {
    this.viewport().nativeElement.scrollTo({ left: position * this.step - this.inset, behavior });
  }
}
