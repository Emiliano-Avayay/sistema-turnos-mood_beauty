/**
 * ============================================================
 *  CONFIGURACIÓN COMERCIAL DE MOOD BEAUTY
 * ============================================================
 *  Todo lo que Magalí puede querer cambiar vive en este archivo:
 *  contacto, servicios, precios, promociones, puntos, políticas,
 *  horarios y textos. No hace falta tocar componentes.
 *
 *  Pendientes de la dueña (ver PENDIENTES.md):
 *   - whatsapp.number  → número definitivo
 *   - instagram.handle → usuario definitivo
 *   - fotos reales     → src/config/photos.ts
 * ============================================================
 */
import type {
  BraidOption,
  BraidStyle,
  NailAddon,
  NailService,
  PaymentMethod,
  PointsRule,
  PolicyItem,
  Promo,
} from './types'

export const business = {
  name: 'Mood Beauty',
  slogan: 'Un toque de belleza, un mood distinto',
  owner: 'Magalí',
  /** Ubicación pública. NUNCA publicar la dirección exacta. */
  location: 'Los Arces',
  /** Descripción para SEO / Open Graph. */
  description:
    'Mood Beauty: uñas (semipermanente, kapping en gel, soft gel) y trenzas en Los Arces. Armá tu solicitud de turno y envíala por WhatsApp.',
  /** URL pública definitiva (para canonical / og:url). Completar al desplegar. */
  siteUrl: '',

  whatsapp: {
    /** Número internacional para wa.me: solo dígitos, sin "+" ni espacios. */
    number: '5493492225519',
    /** Número nacional (referencia): 3492225519. */
    nationalNumber: '3492225519',
    /** Texto visible del número. */
    displayNumber: '+54 9 3492 22-5519',
  },

  instagram: {
    /** Usuario sin "@". */
    handle: 'mood._beauty.mv',
    url: 'https://www.instagram.com/mood._beauty.mv/',
  },
}

/** Reglas de las solicitudes de turno. */
export const bookingRules = {
  /** Días de atención (0 = domingo … 6 = sábado). Lunes a sábado. */
  openWeekdays: [1, 2, 3, 4, 5, 6],
  /** Horarios habituales (preferencias, no horarios confirmados). */
  slots: {
    /** Lunes a viernes. */
    weekdays: ['08:00', '10:00', '15:00', '18:00'],
    /** Sábados. */
    saturday: ['08:00', '10:00', '15:00'],
  },
  /** Anticipación mínima para solicitar, en horas. */
  minLeadHours: 5,
  /** Anticipación máxima para solicitar, en días. */
  maxAdvanceDays: 45,
  /** Zona horaria del negocio como desplazamiento UTC en minutos (Argentina: UTC-3, sin horario de verano). */
  utcOffsetMinutes: -180,
  /** Límite de trenzas individuales por solicitud. */
  maxIndividualBraids: 30,
  /** Largo máximo de las observaciones. */
  maxNotesLength: 400,
}

export const nailServices: NailService[] = [
  {
    id: 'semi',
    name: 'Semipermanente',
    description: 'Esmaltado en gel que se seca con lámpara: color parejo y mucho brillo sobre tu uña natural.',
    price: 12000,
    points: 1,
    acceptsCharms: true,
  },
  {
    id: 'kapping',
    name: 'Kapping en gel',
    description: 'Capa de gel sobre tu uña natural para darle resistencia y ayudarla a crecer fuerte.',
    price: 14000,
    points: 1,
    acceptsCharms: true,
  },
  {
    id: 'soft',
    name: 'Soft gel',
    description: 'Uñas de gel livianas y flexibles, con acabado natural.',
    price: 16000,
    points: 2,
    acceptsCharms: true,
  },
  {
    id: 'service',
    name: 'Service de soft gel',
    description: 'Renovamos el diseño de tu soft gel reutilizando los tips que ya tenés.',
    conditions: ['Menos de 21 días', 'Si se te cayó alguna uña'],
    price: 12000,
    points: 1,
    acceptsCharms: false,
  },
  {
    id: 'removal',
    name: 'Retirado',
    description: 'Retiro de manicura de otra persona o lugar: para uñas que ya tienen esmalte o producto puesto.',
    price: 5000,
    points: 0,
    acceptsCharms: false,
  },
]

/** Glosario de la sección Servicios: qué significa cada servicio de uñas. */
export const nailGlossary: { id: string; name: string; text: string }[] = [
  {
    id: 'semi',
    name: 'Semipermanente',
    text: 'Esmalte en gel que se seca con lámpara. Se aplica sobre tu uña natural y deja un color parejo y con mucho brillo.',
  },
  {
    id: 'kapping',
    name: 'Kapping en gel',
    text: 'Una capa de gel sobre tu uña natural que la refuerza y la protege mientras crece. No agrega largo.',
  },
  {
    id: 'soft',
    name: 'Soft gel',
    text: 'Tips de gel flexibles que se pegan a tu uña para darle largo y forma, con un acabado liviano y natural.',
  },
]

export const nailAddon: NailAddon = {
  name: 'Dijes, perlas o strass',
  unitLabel: 'por diseño completo',
  price: 1000,
}

export const braidOptions: BraidOption[] = [
  {
    id: 'individual',
    name: 'Trenzas individuales',
    description: 'Elegí cuántas querés. El precio es por unidad.',
    billing: 'perUnit',
    price: 2000,
    priceFrom: true,
    quantity: { min: 1, max: bookingRules.maxIndividualBraids },
  },
  {
    id: 'pair',
    name: 'Dos trenzas en toda la cabeza',
    description: 'Dos trenzas que recorren toda la cabeza.',
    billing: 'perUnit',
    price: 3000,
    priceFrom: false,
    quantity: { min: 2, max: 2, fixed: 2 },
  },
  {
    id: 'loops',
    name: 'Trenzas con bucles',
    description: 'Trenzas con bucles, a un precio total.',
    billing: 'flat',
    price: 8000,
    priceFrom: false,
    quantity: null,
  },
]

/** Tipos de trenza que se ofrecen (la opción "con bucles" se elige como servicio). */
export const braidStyles: BraidStyle[] = [
  { id: 'comunes', name: 'Comunes' },
  { id: 'simples', name: 'Simples' },
  { id: 'cocidas', name: 'Cocidas' },
  { id: 'boxeadoras', name: 'Boxeadoras' },
  { id: 'laterales', name: 'Laterales' },
  { id: 'frontales', name: 'Frontales' },
]

export const braidNotes = {
  estimate: 'El precio de las trenzas puede variar según el tamaño y la cantidad.',
  hair: 'Vení con el cabello recién lavado, solo con shampoo.',
  materials: 'No necesitás traer materiales.',
}

/** Promociones: uñas + hasta 4 trenzas, a precio cerrado. */
export const promos: Promo[] = [
  { id: 'braids-semi', name: 'Trenzas + semipermanente', nailServiceId: 'semi', price: 15000, maxBraids: 4 },
  { id: 'braids-kapping', name: 'Trenzas + kapping', nailServiceId: 'kapping', price: 17000, maxBraids: 4 },
  { id: 'braids-soft', name: 'Trenzas + soft gel', nailServiceId: 'soft', price: 20000, maxBraids: 4 },
]

export const paymentMethods: PaymentMethod[] = [
  { id: 'efectivo', name: 'Efectivo' },
  { id: 'transferencia', name: 'Transferencia' },
]

/** Mood Points — sección solo informativa (sin cuentas ni saldos). */
export const moodPoints = {
  rules: [
    { label: 'Semipermanente', points: 1 },
    { label: 'Kapping', points: 1 },
    { label: 'Soft gel', points: 2 },
    { label: 'Service de soft gel', points: 1 },
    { label: 'Trenzas', points: 2 },
    { label: 'Promociones', points: 3 },
  ] satisfies PointsRule[],
  pointsPerReward: 5,
  rewardDiscountPercent: 25,
  referralDiscountPercent: 20,
  neverExpire: true,
}

/** Textos de "Sobre mí". Editables. */
export const about = {
  greeting: '¡Hola! Soy Magalí, la persona detrás de Mood Beauty.',
  paragraphs: [
    'Amo realizar tu estilo con uñas impecables y trenzas que siempre suman. Mi objetivo es que te vayas con un look que te haga sentir increíble.',
  ],
}

/** Políticas informativas (no hay lógica automática asociada). */
export const policies: PolicyItem[] = [
  {
    id: 'confirmacion',
    title: 'Confirmación',
    text: 'Los turnos requieren confirmación de Magalí. Enviar la solicitud no reserva el horario.',
  },
  {
    id: 'cancelacion',
    title: 'Cancelaciones',
    text: 'Avisá con al menos 24 horas de anticipación.',
  },
  {
    id: 'sena',
    title: 'Seña',
    text: 'Las cancelaciones tardías o inasistencias pueden generar una seña obligatoria del 40% para el próximo turno. Cuando corresponda, se abona hasta 24 horas antes.',
  },
  {
    id: 'reprogramacion',
    title: 'Reprogramaciones',
    text: 'Podés reprogramar hasta dos veces. Si hay una seña pagada, la reprogramación se solicita hasta 12 horas antes.',
  },
  {
    id: 'tolerancia',
    title: 'Tolerancia',
    text: 'Tolerancia de llegada: 15 minutos.',
  },
  {
    id: 'direccion',
    title: 'Dirección',
    text: 'La dirección exacta se informa por WhatsApp después de confirmar el turno.',
  },
]
