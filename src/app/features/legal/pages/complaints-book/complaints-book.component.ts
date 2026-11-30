import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { TranslatePipe } from '../../../../shared/i18n/translate.pipe';
import { CLAIMANT_FIELDS, COMPLAINT_FIELDS, HOLDER_FIELDS, ComplaintField } from '../../data/complaints-book.data';

@Component({
  selector: 'app-complaints-book',
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './complaints-book.component.html',
  styleUrl: './complaints-book.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComplaintsBookComponent {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly representative = signal(false);
  protected readonly validated = signal(false);
  protected readonly submitted = signal(false);
  protected readonly sections = [
    { id: 'claimant', heading: 'Datos del reclamante', fields: CLAIMANT_FIELDS },
    { id: 'holder', heading: 'Datos del usuario titular', fields: HOLDER_FIELDS },
    { id: 'complaint', heading: 'Detalle del reclamo o queja', fields: COMPLAINT_FIELDS },
  ];
  protected readonly form = new FormGroup<Record<string, FormControl<string | number | null>>>(
    Object.fromEntries([...CLAIMANT_FIELDS, ...HOLDER_FIELDS, ...COMPLAINT_FIELDS].map(field => [
      field.name, new FormControl<string | number | null>('', this.validators(field)),
    ])),
  );

  constructor() {
    this.syncHolder(false);
    this.form.controls['tipo'].valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(value => {
      this.representative.set(value === 'Representante');
      this.syncHolder(this.representative());
    });
    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.validated.set(false));
  }

  protected invalid(name: string): boolean {
    const control = this.form.controls[name];
    return control.enabled && control.invalid && (control.touched || this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    this.validated.set(this.form.valid);
  }

  private syncHolder(enabled: boolean): void {
    for (const field of HOLDER_FIELDS) {
      if (enabled) this.form.controls[field.name].enable({ emitEvent: false });
      else this.form.controls[field.name].disable({ emitEvent: false });
    }
  }

  private validators(field: ComplaintField): ValidatorFn[] {
    const validators: ValidatorFn[] = [];
    if (field.required) validators.push(Validators.required, Validators.pattern(/\S/));
    if (field.options) validators.push(control => !control.value || field.options!.includes(control.value) ? null : { option: true });
    if (field.kind === 'email') validators.push(Validators.email);
    if (field.kind === 'tel') validators.push(Validators.pattern(/^\+?[\d\s()-]{7,20}$/));
    if (field.kind === 'number') validators.push(Validators.min(0), Validators.pattern(/^\d+(\.\d{1,2})?$/));
    else validators.push(Validators.maxLength(field.kind === 'textarea' ? 5000 : 250));
    return validators;
  }
}
