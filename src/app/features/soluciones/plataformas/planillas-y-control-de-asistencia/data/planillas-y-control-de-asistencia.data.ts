import { FaqItem } from '../../../../../shared/models/faq.model';

export const ATTENDANCE_BENEFITS = [
  {
    title: 'Legajo Digital y Contratos:',
    description: 'Centraliza la documentación del trabajador con control automatizado de contratos y vencimientos.',
  },
  {
    title: 'Control de Asistencia y Planillas:',
    description: 'Programa y gestiona horarios, turnos rotativos, tareo, ausencias y horas extras para calcular nóminas con precisión y sin reprocesos.',
  },
  {
    title: 'Interfaces y Portal del Colaborador:',
    description: 'Genera archivos para entidades del Estado, bancos y aseguradoras, y brinda autogestión de boletas y solicitudes a tu equipo.',
  },
] as const;

export const REPORTING_BENEFITS = [
  'Reportes adaptados a tu organización',
  'Información conectada entre módulos',
  'Interfaz intuitiva para tus usuarios',
] as const;

export const PAYROLL_FAQS: readonly FaqItem[] = [
  {
    question: '¿Qué puedo gestionar y procesar con el módulo de Planillas y Control de Asistencia?',
    answer: 'Programación y gestión de horarios, turnos rotativos, tareo, ausencias y horas extras de tus colaboradores, vacaciones, excepciones, con información centralizada para facilitar la gestión administrativa, manejo de cuentas corrientes, conceptos variables, conceptos fijos, cálculo e interfaces.',
  },
  {
    question: '¿Se integra con otros sistemas o ERP?',
    answer: 'Sí. Nuestra Plataforma se integra con cualquier ERP, entre ellos SAP, ORACLE y MICROSOFT en sus diferentes versiones. En una reunión podemos revisar el alcance que necesita tu organización.',
  },
  {
    question: '¿Puedo personalizar los reportes?',
    answer: 'Sí. Los reportes y análisis pueden adaptarse a las exigencias de tu negocio. El equipo de CA Sistemas puede ayudarte a definir tus necesidades.',
  },
];
