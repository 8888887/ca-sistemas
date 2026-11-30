export interface ComplaintField {
  readonly name: string;
  readonly label: string;
  readonly kind: 'text' | 'tel' | 'email' | 'number' | 'select' | 'textarea';
  readonly required: boolean;
  readonly options?: readonly string[];
  readonly autocomplete?: string;
}

const DOCUMENT_TYPES = ['DNI', 'Carné de extranjería', 'Pasaporte'] as const;
export const DEPARTMENTS = ['Amazonas', 'Áncash', 'Apurímac', 'Arequipa', 'Ayacucho', 'Cajamarca', 'Callao', 'Cusco', 'Huancavelica', 'Huánuco', 'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Lima', 'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura', 'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'] as const;

export const CLAIMANT_FIELDS: readonly ComplaintField[] = [
  { name: 'nombres', label: 'Nombres', kind: 'text', required: true, autocomplete: 'given-name' },
  { name: 'apellidos', label: 'Apellidos', kind: 'text', required: true, autocomplete: 'family-name' },
  { name: 'tipoDocumento', label: 'Tipo de documento', kind: 'select', required: true, options: [...DOCUMENT_TYPES, 'RUC'] },
  { name: 'documento', label: 'N.º de documento', kind: 'text', required: true },
  { name: 'telefono', label: 'Teléfono', kind: 'tel', required: true, autocomplete: 'tel' },
  { name: 'email', label: 'Correo electrónico', kind: 'email', required: true, autocomplete: 'email' },
  { name: 'tipo', label: 'Tipo de reclamante', kind: 'select', required: true, options: ['Titular', 'Representante'] },
  { name: 'departamento', label: 'Departamento', kind: 'select', required: true, options: DEPARTMENTS },
  { name: 'domicilio', label: 'Domicilio', kind: 'text', required: true, autocomplete: 'street-address' },
];

export const HOLDER_FIELDS: readonly ComplaintField[] = [
  { name: 'titularNombres', label: 'Nombres', kind: 'text', required: true },
  { name: 'titularApellidos', label: 'Apellidos', kind: 'text', required: true },
  { name: 'titularTipoDocumento', label: 'Tipo de documento', kind: 'select', required: true, options: DOCUMENT_TYPES },
  { name: 'titularDocumento', label: 'N.º de documento', kind: 'text', required: true },
  { name: 'titularDomicilio', label: 'Domicilio', kind: 'text', required: true },
];

export const COMPLAINT_FIELDS: readonly ComplaintField[] = [
  { name: 'bien', label: 'Bien contratado', kind: 'select', required: true, options: ['Producto', 'Servicio'] },
  { name: 'descripcion', label: 'Descripción', kind: 'text', required: true },
  { name: 'monto', label: 'Monto reclamado (S/)', kind: 'number', required: false },
  { name: 'solicitud', label: 'Tipo de solicitud', kind: 'select', required: true, options: ['Reclamo', 'Queja'] },
  { name: 'detalle', label: 'Detalle', kind: 'textarea', required: true },
  { name: 'pedido', label: 'Pedido del consumidor', kind: 'textarea', required: true },
];
