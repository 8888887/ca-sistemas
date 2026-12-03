import { RevealDirective } from '../../directives/reveal/reveal.directive';
import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LanguageService } from '../../i18n/language.service';
import { TranslatePipe } from '../../i18n/translate.pipe';
import { IconComponent } from '../icon/icon.component';

export interface MeetingPlatform {
  readonly slug: string;
  readonly label: string;
}

@Component({
  selector: 'app-meeting-request',
  imports: [RevealDirective, ReactiveFormsModule, TranslatePipe, IconComponent],
  templateUrl: './meeting-request.component.html',
  styleUrl: './meeting-request.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeetingRequestComponent {
  readonly advisorImage = input('/images/contact/asesora-contacto.png');
  readonly platforms = input.required<readonly MeetingPlatform[]>();
  readonly whatsappUrl = input.required<string>();
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
  readonly selectionLabel = input('¿Qué plataforma necesitas?');
  readonly selectionError = input('Selecciona una plataforma.');
  private readonly builder = inject(NonNullableFormBuilder);
  private readonly document = inject(DOCUMENT);
  private readonly language = inject(LanguageService);
  protected readonly prepared = signal(false);
  protected readonly form = this.builder.group({
    company: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[\d\s()-]{7,20}$/)]],
    platform: ['', Validators.required],
    contactPermission: [false, Validators.requiredTrue],
  });

  protected invalid(field: keyof typeof this.form.controls): boolean {
    return this.form.controls[field].touched && this.form.controls[field].invalid;
  }

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { company, email, phone, platform } = this.form.getRawValue();
    const selected = this.platforms().find(item => item.slug === platform);
    if (!selected) {
      this.form.controls.platform.setErrors({ unknownPlatform: true });
      return;
    }
    const text = [
      this.language.translate('Hola, quiero agendar una reunión sobre {platform}.', { platform: this.language.translate(selected.label) }),
      this.language.translate('Nombre de la empresa: {company}', { company: company.trim() }),
      this.language.translate('E-mail corporativo: {email}', { email: email.trim() }),
      this.language.translate('Celular: {phone}', { phone: phone.trim() }),
    ].join('\n');
    this.document.defaultView?.open(`${this.whatsappUrl()}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    this.prepared.set(true);
  }
}
