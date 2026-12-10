import { RevealDirective } from '../../../../shared/directives/reveal/reveal.directive';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, PLATFORM_ID, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PLATFORM_SOLUTIONS } from '../../../../core/config/solutions.data';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';

@Component({
  selector: 'app-module-carousel',
  imports: [RevealDirective, TranslatePipe, RouterLink, IconComponent],
  templateUrl: './module-carousel.component.html',
  styleUrl: './module-carousel.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModuleCarouselComponent {
  protected readonly modules = [PLATFORM_SOLUTIONS[0], PLATFORM_SOLUTIONS[2], PLATFORM_SOLUTIONS[1], PLATFORM_SOLUTIONS[3], PLATFORM_SOLUTIONS[4]];
  protected readonly index = signal(0);
  protected readonly active = computed(() => this.modules[this.index()]);
  protected readonly images = ['module-payroll.webp', 'module-talent.webp', 'module-safety.webp', 'module-talent.webp', 'e-learning-modulo.png'];
  private readonly document = inject(DOCUMENT);
  private readonly view = this.document.defaultView;
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly preference = this.browser ? this.view?.matchMedia?.('(prefers-reduced-motion: reduce)') : undefined;
  protected readonly rotationEnabled = signal(!this.preference?.matches);
  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  private readonly hidden = signal(this.document.hidden);
  private readonly visible = signal(false);
  protected readonly rotating = computed(() => this.visible() && this.rotationEnabled() && !this.hovered() && !this.focused() && !this.hidden());

  constructor() {
    if (!this.browser || !this.view) return;
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    let observer: IntersectionObserver | undefined;
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') {
        this.visible.set(true);
        return;
      }
      observer = new IntersectionObserver(entries => {
        const entry = entries.find(entry => entry.target === element);
        if (entry) this.visible.set(entry.isIntersecting && entry.intersectionRatio >= 0.2);
      }, { threshold: 0.2 });
      observer.observe(element);
    });
    effect(onCleanup => {
      if (!this.rotating()) return;
      // A fresh five-second reading period starts whenever rotation resumes.
      const interval = this.view!.setInterval(() => {
        if (this.rotating()) this.move(1);
      }, 5000);
      onCleanup(() => this.view!.clearInterval(interval));
    });
    const preferenceChanged = () => this.rotationEnabled.set(!this.preference?.matches);
    const visibilityChanged = () => this.hidden.set(this.document.hidden);
    this.preference?.addEventListener('change', preferenceChanged);
    this.document.addEventListener('visibilitychange', visibilityChanged);
    inject(DestroyRef).onDestroy(() => {
      observer?.disconnect();
      this.preference?.removeEventListener('change', preferenceChanged);
      this.document.removeEventListener('visibilitychange', visibilityChanged);
    });
  }

  protected onFocusOut(event: FocusEvent): void {
    this.focused.set(event.relatedTarget instanceof Node && (event.currentTarget as HTMLElement).contains(event.relatedTarget));
  }

  protected move(direction: number): void {
    this.index.update(index => (index + direction + this.modules.length) % this.modules.length);
  }
}
