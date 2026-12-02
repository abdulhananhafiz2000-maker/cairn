export interface ServiceOffering {
  id: 'custom' | 'celebrations' | 'gifting';
  title: string;
  description: string;
  ctaLabel: string;
  targetSection: '#contact' | '#arrangements';
  inquiryTopic: string;
  imageAlt: string;
}

export interface ArrangementProduct {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  dimensions: string;
  materials: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_interior_living_room_1796212017386.jpg',
  alt: 'Serene minimalist living room with a low oatmeal linen sofa, travertine plinth coffee table, and limewash plaster walls in morning sunlight',
};

export const STORY_IMAGE = {
  src: '/src/assets/images/story_interior_dining_vignette_1796212018340.jpg',
  alt: 'Sunlit interior corner with a handcrafted solid white oak dining chair, curved plaster console, and draped Belgian linen curtains',
};

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Travertine Pleat Lamp',
    src: '/src/assets/images/product_travertine_lamp_1796212019497.jpg',
  },
  {
    label: 'Carved Oak Low Bench',
    src: '/src/assets/images/product_oak_lounge_stool_1796212018588.jpg',
  },
  {
    label: 'Alabaster Wall Sconce',
    src: '/src/assets/images/product_alabaster_sconce_1796212021277.jpg',
  },
  {
    label: 'Undyed Wool & Jute Rug',
    src: '/src/assets/images/product_wool_jute_rug_1796212020426.jpg',
  },
  {
    label: 'Oak & Plaster Room Study',
    src: '/src/assets/images/story_interior_dining_vignette_1796212018340.jpg',
  },
];

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    id: 'custom',
    title: 'Room styling & curation',
    description:
      'Spatial layouts, furniture sourcing, and tactile material palettes tailored to your room’s natural light.',
    ctaLabel: 'Explore',
    targetSection: '#contact',
    inquiryTopic: 'Room styling & curation',
    imageAlt: 'Architectural elevation illustration showing an arched doorway, travertine table, and linen drapery study',
  },
  {
    id: 'celebrations',
    title: 'Full-room interior design',
    description:
      'Cohesive architectural millwork, limewash wall finishes, lighting plans, and custom stone detailing.',
    ctaLabel: 'Explore',
    targetSection: '#contact',
    inquiryTopic: 'Full-room interior design',
    imageAlt: 'Interior architecture illustration of a pendant light, curved wall niche, and low timber credenza',
  },
  {
    id: 'gifting',
    title: 'Curated home objects',
    description:
      'Ready-to-place lighting, carved white oak seating, and woven textiles selected by our design studio.',
    ctaLabel: 'Explore',
    targetSection: '#arrangements',
    inquiryTopic: 'Lighting & object sourcing',
    imageAlt: 'Editorial illustration of a pleated table lamp, carved oak stool, and stone vessel',
  },
];

export const POPULAR_ARRANGEMENTS: ArrangementProduct[] = [
  {
    id: 'travertine-pleat-lamp',
    name: 'Travertine Pleat Lamp',
    subtitle: 'Honed stone & linen shade',
    price: 34500,
    dimensions: '42 cm tall · 32 cm shade diameter',
    materials: 'Honed Roman travertine, raw Belgian linen',
    description:
      'Turned from solid unsealed travertine with natural porous pitting and topped with a hand-pleated oatmeal linen shade for warm evening diffusion.',
    imageSrc: '/src/assets/images/product_travertine_lamp_1796212019497.jpg',
    imageAlt: 'Sculptural honed travertine table lamp with a pleated linen shade on a pale white oak console',
  },
  {
    id: 'carved-oak-low-bench',
    name: 'Carved Oak Low Bench',
    subtitle: 'Solid white oak joinery',
    price: 58000,
    dimensions: '90 × 34 × 42 cm',
    materials: 'Kiln-dried European white oak, matte soap finish',
    description:
      'Gently dished seat with exposed mortise-and-tenon legs, proportioned for entryways, foot-of-bed placement, or quiet fireside seating.',
    imageSrc: '/src/assets/images/product_oak_lounge_stool_1796212018588.jpg',
    imageAlt: 'Handcrafted solid white oak low bench with curved joinery and folded wool throw on limestone floor',
  },
  {
    id: 'alabaster-wall-sconce',
    name: 'Alabaster Wall Sconce',
    subtitle: 'Carved stone & aged brass',
    price: 42000,
    dimensions: '28 cm diameter · 9 cm projection',
    materials: 'Translucent Spanish alabaster, brushed unlacquered brass',
    description:
      'A hand-turned disc of natural veined alabaster mounted on an aged brass stem that casts a calm architectural wash across plaster walls.',
    imageSrc: '/src/assets/images/product_alabaster_sconce_1796212021277.jpg',
    imageAlt: 'Circular translucent alabaster and brushed brass wall sconce mounted on a sand limewash wall beside an arched doorway',
  },
  {
    id: 'undyed-wool-jute-rug',
    name: 'Undyed Wool & Jute Rug',
    subtitle: 'Hand-loomed floor textile',
    price: 64000,
    dimensions: '170 × 240 cm',
    materials: 'Unbleached New Zealand wool, braided raw jute',
    description:
      'Alternating bouclé wool ridges and warm golden jute ribs loomed by hand to ground seating areas with soft underfoot texture.',
    imageSrc: '/src/assets/images/product_wool_jute_rug_1796212020426.jpg',
    imageAlt: 'Partially unrolled hand-loomed undyed cream wool and jute area rug on travertine tiles beside a carved wood table',
  },
];
