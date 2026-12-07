import { RevealDirective } from '../../../../shared/directives/reveal/reveal.directive';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICE_GROUPS } from '../../../../core/config/solutions.data';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';
import { ContactSectionComponent } from '../../components/contact-section/contact-section.component';
import { HeroComponent } from '../../components/hero/hero.component';
import { ModuleCarouselComponent } from '../../components/module-carousel/module-carousel.component';
import { TestimonialsComponent } from '../../components/testimonials/testimonials.component';
import { CertificationsCarouselComponent } from '../../components/certifications-carousel/certifications-carousel.component';
import { CLIENTS } from '../../data/home.data';
import { SectorsCarouselComponent } from '../../components/sectors-carousel/sectors-carousel.component';

@Component({
  selector: 'app-home',
  imports: [RevealDirective, TranslatePipe, RouterLink, HeroComponent, ContactSectionComponent, IconComponent, ModuleCarouselComponent, SectorsCarouselComponent, TestimonialsComponent, CertificationsCarouselComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly clients = CLIENTS;
  protected readonly services = SERVICE_GROUPS;
}
