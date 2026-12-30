import { modalities } from "@/features/care-profiles/model";
import { membershipPrice } from "@/features/membership/model";
export { formatPrice } from "@/features/membership/model";

export type Audience = "owner" | "provider";

export type NavigationItem = {
  href: `#${string}`;
  label: string;
};

type Service = {
  id: string;
  name: string;
  description: string;
  image: string;
  alt: string;
  tone: "mint" | "coral" | "lime";
};

type Plan = {
  id: "basic" | "premium";
  name: string;
  tag: string;
  description: string;
  monthlyPriceCop: number;
  highlight: string;
  featuresTitle: string;
  features: readonly string[];
  action: string;
  footnote: string;
};

export const navigation = [
  {
    href: "#servicios",
    label: "Tipos de cuidado"
  },
  {
    href: "#como",
    label: "Cómo funciona"
  },
  {
    href: "#prestadores",
    label: "Para cuidadores"
  },
  {
    href: "#planes",
    label: "Planes"
  },
] as const satisfies readonly NavigationItem[];

export const services = [
  {
    id: modalities[0].id,
    name: modalities[0].name,
    tone: "mint",
    description: "Cuidado y compañía en tu hogar, para que tu mascota mantenga su rutina y disfrute de su entorno.",
    image: "/brand/cat.webp",
    alt: "Una persona acaricia a un gato en casa"
  },
  {
    id: modalities[1].id,
    name: modalities[1].name,
    tone: "coral",
    description: "Atención en casa de un cuidador, con compañía y un ambiente familiar para tu mascota.",
    image: "/brand/home.webp",
    alt: "Un perro pequeño descansa acompañado en un hogar"
  },
  {
    id: modalities[2].id,
    name: modalities[2].name,
    tone: "lime",
    description: "Espacios especializados en cuidado diurno y hospedaje, con zonas para jugar, descansar y compartir.",
    image: "/brand/garden.webp",
    alt: "Dos perros juegan al aire libre"
  },
] as const satisfies readonly Service[];

export const plans = [
  {
    id: "basic",
    name: "Nidú Básico",
    tag: "Plan de lanzamiento",
    monthlyPriceCop: membershipPrice("basic", 1),
    description: "Para cuidadores a domicilio, hogares y guarderías que quieren empezar a crecer.",
    highlight: "Sin comisiones de Nidú por reserva",
    featuresTitle: "Todo lo que necesitas para comenzar",
    features: [
      "Hasta tres perfiles, uno por modalidad",
      "Servicios, tarifas y hasta 10 fotografías",
      "Agenda digital y control de disponibilidad",
      "Servicios y tarifas independientes por perfil",
      "Un solo panel para tu negocio"
    ],
    action: "Configurar mis perfiles gratis",
    footnote: "Configurar tus perfiles es gratis. La membresía se requiere para publicar."
  },
  {
    id: "premium",
    name: "Nidú Premium",
    tag: "Próximamente",
    monthlyPriceCop: membershipPrice("premium", 1),
    description: "Para negocios que quieren aumentar su visibilidad, fidelizar clientes y optimizar su operación.",
    highlight: "Todo lo del plan Básico, más:",
    featuresTitle: "Más herramientas para hacer crecer tu negocio",
    features: [
      "Perfil destacado y posicionamiento preferente",
      "Estadísticas avanzadas y análisis de ocupación",
      "Gestión de empleados y capacidad",
      "Promociones y cupones de descuento",
      "Página personalizada con tu identidad de marca",
      "Hasta 30 fotografías",
      "Programas de fidelización",
      "Reportes descargables y lista de espera"
    ],
    action: "Premium · Próximamente",
    footnote: "Más posibilidades para tu negocio, en una sola membresía."
  },
] as const satisfies readonly Plan[];

export const landing = {
  metadata: {
    title: "Nidú — Su segundo hogar | Cuidado de mascotas",
    description: "El amor por las mascotas nos conecta. Conoce Nidú: cuidado a domicilio, hogares de cuidado, guarderías y hoteles. Cuidado de mascotas en Colombia."
  },
  actions: {
    owner: "Conocer tipos de cuidado",
    provider: "Ofrecer mis servicios",
    close: "Cerrar",
    back: "Seguir explorando"
  },
  hero: {
    eyebrow: "Su segundo hogar",
    title: "El amor por las mascotas",
    accent: "nos conecta.",
    description: "Encuentra el cuidado que tu mascota merece o comparte tu vocación con familias que necesitan de ti. A domicilio, en hogares y en guarderías.",
    micro: "Gratis para las familias · Sin comisiones por cuidado",
    image: "/brand/hero.webp",
    alt: "Una mujer comparte un momento tranquilo con su perro en el sofá",
  },
  services: {
    title: "Tres formas de cuidar a quien más quieres.",
    description: "Ya sea que necesites un cuidador o quieras ofrecer tus servicios, en Nidú encontrarás tres modalidades para diferentes mascotas y estilos de vida."
  },
  how: {
    eyebrow: "Cómo elegir el cuidado",
    title: "Cada mascota tiene su forma de sentirse en casa.",
    note: "Su rutina, su personalidad y sus necesidades te ayudan a elegir.",
    steps: [
      {
        icon: "search",
        title: "Piensa en su rutina",
        description: "Ten en cuenta sus paseos, comidas, descanso y la compañía que necesita cada día."
      },
      {
        icon: "calendar",
        title: "Elige su entorno",
        description: "En tu casa, en un hogar de cuidado o en una guardería: conoce qué modalidad se adapta mejor a tu mascota."
      },
      {
        icon: "heart",
        title: "Prepara sus cuidados",
        description: "Reúne sus hábitos, preferencias e indicaciones de salud para compartirlos con quien la cuide."
      },
    ],
  },
  providers: {
    eyebrow: "Para quienes cuidan",
    title: "Haz de tu vocación por los animales una oportunidad.",
    description: "Si cuidar animales es tu pasión, Nidú quiere ayudarte a convertirla en un emprendimiento. Podrás conectar con familias, compartir tus servicios, fijar tus tarifas y organizar tu agenda. Haz crecer tu actividad, con el bienestar de las mascotas siempre en primer lugar.",
    benefits: [
      "Mayor visibilidad",
      "Gestiona tu agenda",
      "Tus propias tarifas",
      "Sin comisión por cuidado"
    ],
    payment: "Recibirás el pago de tus servicios directamente de tus clientes, sin comisiones por reserva.",
    action: "Conoce nuestros planes",
    image: "/brand/provider.webp",
    alt: "Una mujer acompaña a dos perros en el sofá de su casa",
  },
  pricing: {
    eyebrow: "Planes para cuidadores y negocios",
    title: "Cuida con amor. Crece a tu ritmo.",
    description: "Herramientas para dar a conocer tus servicios, conectar con familias y organizar tu negocio. Tú fijarás tus precios y recibirás el pago directamente de tus clientes.",
    period: "COP / mes",
    disclaimer: "Registro y configuración gratuitos. Para publicar necesitas una membresía activa, verificaciones aprobadas y un perfil completo. Sin cobro por sede ni comisión por reservas.",
    notes: [
      {
        title: "Gratis para las familias.",
        description: "Buscar, comparar y solicitar reservas no tendrá ningún costo en Nidú."
      },
      {
        title: "0% de comisión por reserva.",
        description: "Los pagos por cuidado se acordarán directamente entre las familias y los prestadores."
      }
    ],
  },
  closing: {
    title: "¿Buscas cuidado o una nueva oportunidad?",
    description: "Encuentra el cuidado que tu mascota merece o comparte tu vocación con familias que necesitan de ti."
  },
  footer: {
    copyright: "© 2026 Nidú",
    credits: "Créditos fotográficos"
  },
  credits: {
    title: "Fotografías con historias reales",
    description: "Fotografías de Pexels. Conoce a sus autores y la licencia de uso.",
    license: "Consultar licencia de Pexels",
    licenseUrl: "https://www.pexels.com/license/",
    photos: [
      {
        label: "Portada · Katrin Bolovtsova",
        url: "https://www.pexels.com/photo/a-woman-sitting-on-a-couch-posing-with-her-dog-4680249/"
      },
      {
        label: "Cuidado a domicilio",
        url: "https://www.pexels.com/photo/cheerful-woman-cuddling-cat-on-couch-in-house-6001429/"
      },
      {
        label: "Hogares de cuidado",
        url: "https://www.pexels.com/photo/woman-sitting-on-sofa-while-petting-a-dog-6224263/"
      },
      {
        label: "Guarderías · Sebastian Coman Travel",
        url: "https://www.pexels.com/photo/two-small-dog-on-a-green-grass-field-3662360/"
      },
      {
        label: "Prestadores",
        url: "https://www.pexels.com/photo/woman-sitting-on-a-couch-with-her-dogs-8498513/"
      },
    ],
  },
} as const;
