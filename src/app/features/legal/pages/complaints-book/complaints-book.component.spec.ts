import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LanguageService } from '../../../../shared/i18n/language.service';
import { ComplaintsBookComponent } from './complaints-book.component';

describe('ComplaintsBookComponent', () => {
  let fixture: ComponentFixture<ComplaintsBookComponent>;
  let host: HTMLElement;
  let previousLanguage: string | null;

  beforeEach(async () => {
    previousLanguage = localStorage.getItem('ca-sistemas.language');
    await TestBed.configureTestingModule({ imports: [ComplaintsBookComponent] }).compileComponents();
    TestBed.inject(LanguageService).setLanguage('es');
    fixture = TestBed.createComponent(ComplaintsBookComponent);
    fixture.detectChanges();
    host = fixture.nativeElement;
  });

  afterEach(() => {
    fixture.destroy();
    if (previousLanguage === null) localStorage.removeItem('ca-sistemas.language');
    else localStorage.setItem('ca-sistemas.language', previousLanguage);
  });

  function fill(name: string, value: string): void {
    const control = host.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('#complaint-' + name)!;
    control.value = value;
    control.dispatchEvent(new Event(control instanceof HTMLSelectElement ? 'change' : 'input'));
    fixture.detectChanges();
  }

  function submit(): void {
    host.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  function fillClaim(): void {
    for (const [name, value] of Object.entries({
      nombres: 'Ana', apellidos: 'Pérez', tipoDocumento: 'DNI', documento: '12345678',
      telefono: '999888777', email: 'ana@example.com', tipo: 'Titular', departamento: 'Lima',
      domicilio: 'Av. Ejemplo 123', bien: 'Servicio', descripcion: 'Consulta del servicio',
      solicitud: 'Reclamo', detalle: 'Descripción del problema', pedido: 'Solicito una revisión',
    })) fill(name, value);
  }

  it('rejects empty fields, whitespace, invalid contact data and negative amounts', () => {
    submit();
    expect(host.querySelectorAll('[aria-invalid="true"]').length).toBe(14);
    fillClaim();
    fill('nombres', '   ');
    fill('email', 'invalid');
    fill('telefono', 'abc');
    fill('monto', '-1');
    submit();
    expect(host.querySelectorAll('[aria-invalid="true"]').length).toBe(4);
    expect(host.querySelector('[role="status"]')!.textContent).toContain('Revisa los campos');
  });

  it('requires holder details only when the claimant is a representative', () => {
    fillClaim();
    expect(host.querySelector('#holder-title')).toBeNull();
    fill('tipo', 'Representante');
    submit();
    expect(host.querySelector('#holder-title')).not.toBeNull();
    expect(host.querySelectorAll('[aria-invalid="true"]').length).toBe(5);
    for (const [name, value] of Object.entries({ titularNombres: 'Luis', titularApellidos: 'Pérez', titularTipoDocumento: 'DNI', titularDocumento: '87654321', titularDomicilio: 'Av. Ejemplo 456' })) fill(name, value);
    submit();
    expect(host.querySelector('[role="status"]')!.textContent).toContain('Formulario validado');
    fill('tipo', 'Titular');
    submit();
    expect(host.querySelector('#holder-title')).toBeNull();
    expect(host.querySelector('[role="status"]')!.textContent).toContain('Formulario validado');
  });

  it('validates locally without sending or claiming registration, and clears stale status on edits', () => {
    const fetch = spyOn(window, 'fetch');
    const open = spyOn(window, 'open');
    fillClaim();
    fill('monto', '50.25');
    submit();
    expect(host.querySelector('[role="status"]')!.textContent).toContain('El envío real requiere conexión con el servidor.');
    expect(host.querySelector('#complaints-notice')!.textContent).toContain('no transmite datos');
    expect(fetch).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    fill('detalle', '');
    expect(host.querySelector('[role="status"]')!.textContent).not.toContain('Formulario validado');
    TestBed.inject(LanguageService).setLanguage('en');
    fixture.detectChanges();
    expect(host.querySelector('h1')!.textContent).toContain('Complaints');
    expect(host.querySelector('#complaint-nombres')!.getAttribute('value')).toBeNull();
    expect((host.querySelector('#complaint-nombres') as HTMLInputElement).value).toBe('Ana');
  });
});
