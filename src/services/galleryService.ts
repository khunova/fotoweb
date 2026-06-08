import { type PhotoCategory } from './bookingService';

export type GalleryCategory = PhotoCategory | 'travel';

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  children: 'Děti & Školy',
  wedding: 'Svatby',
  event: 'Akce & Koncerty',
  portrait: 'Portréty',
  documentary: 'Dokumentární foto',
  travel: 'Moje Fotky Z Cest'
};

export interface GalleryPhoto {
  id: string;
  category: GalleryCategory;
  title: string;
  description: string;
  imageUrl: string;
  createdAt: string;
  sortOrder: number;
  fileSize?: number;
  width?: number;
  height?: number;
  isSeed?: boolean;
  cloudPath?: string;
}

interface StoredGalleryPhoto extends Omit<GalleryPhoto, 'imageUrl' | 'sortOrder'> {
  imageUrl?: string;
  sortOrder?: number;
  blob?: Blob;
}

interface SupabaseGalleryRow {
  id: string;
  category: GalleryCategory;
  title: string;
  description: string | null;
  image_url: string;
  cloud_path: string | null;
  sort_order: number | null;
  file_size: number | null;
  width: number | null;
  height: number | null;
  created_at: string;
  is_seed: boolean | null;
}

interface OptimizedImage {
  blob: Blob;
  width: number;
  height: number;
  fileSize: number;
}

const DB_NAME = 'lucie_khunova_gallery';
const STORE_NAME = 'photos';
const DB_VERSION = 2;
const MAX_IMAGE_EDGE = 1600;
const WEBP_QUALITY = 0.82;
const GALLERY_UPDATED_EVENT = 'lucie-gallery-updated';
const GALLERY_INITIALIZED_KEY = 'lucie_gallery_initialized';
const DELETED_SEED_PHOTOS_KEY = 'lucie_gallery_deleted_seed_photos';
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const SUPABASE_GALLERY_TABLE = import.meta.env.VITE_SUPABASE_GALLERY_TABLE as string | undefined ?? 'gallery_photos';
const SUPABASE_GALLERY_BUCKET = import.meta.env.VITE_SUPABASE_GALLERY_BUCKET as string | undefined ?? 'gallery';
const TRAVEL_PHOTO_TITLES = new Set([
  'fontana di trevi',
  'kostel',
  'barcelona',
  'andel',
  'strom'
]);
const TRAVEL_PHOTO_TITLE_FIXES = new Map<string, string>([
  ['fontana di trevi', 'Fontána Di Trevi'],
  ['kostel', 'Kostel'],
  ['barcelona', 'Barcelona'],
  ['andel', 'Anděl'],
  ['strom', 'Strom']
]);
const DOCUMENTARY_PHOTO_TITLE_FIXES = new Map<string, string>([
  ['restaurator obrazu', 'Restaurátor Obrazů']
]);

const SEED_PHOTOS: StoredGalleryPhoto[] = [
  {
    id: 'seed-children-1',
    category: 'children',
    title: 'Hry v lesní školce',
    description: 'Zábavné candid momenty dětí při stavění bunkrů.',
    imageUrl: '/images/children.png',
    createdAt: '2026-01-01T00:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-01',
    category: 'children',
    title: 'Dětský Smích',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-01.jpg',
    createdAt: '2026-01-01T00:01:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-02',
    category: 'children',
    title: 'Běh V Přírodě',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-02.jpg',
    createdAt: '2026-01-01T00:02:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-03',
    category: 'children',
    title: 'Malý Andílek',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-03.jpg',
    createdAt: '2026-01-01T00:03:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-04',
    category: 'children',
    title: 'Dívka S Konvičkou',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-04.jpg',
    createdAt: '2026-01-01T00:04:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-05',
    category: 'children',
    title: 'Malý Frajer',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-05.jpg',
    createdAt: '2026-01-01T00:05:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-06',
    category: 'children',
    title: 'Podzimní Miminko',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-06.jpg',
    createdAt: '2026-01-01T00:06:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-07',
    category: 'children',
    title: 'Maminka S Miminkem',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-07.jpg',
    createdAt: '2026-01-01T00:07:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-08',
    category: 'children',
    title: 'Podzimní Úsměv',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-08.jpg',
    createdAt: '2026-01-01T00:08:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-09',
    category: 'children',
    title: 'Děti S Balónky',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-09.jpg',
    createdAt: '2026-01-01T00:09:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-10',
    category: 'children',
    title: 'Letní Meloun',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-10.jpg',
    createdAt: '2026-01-01T00:10:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-11',
    category: 'children',
    title: 'Miminko V Lavoru',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-11.jpg',
    createdAt: '2026-01-01T00:11:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-12',
    category: 'children',
    title: 'Velikonoční Portrét',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-12.jpg',
    createdAt: '2026-01-01T00:12:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-13',
    category: 'children',
    title: 'Malý Gentleman',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-13.jpg',
    createdAt: '2026-01-01T00:13:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-14',
    category: 'children',
    title: 'Jarní Portrét',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-14.jpg',
    createdAt: '2026-01-01T00:14:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-15',
    category: 'children',
    title: 'Školní Hra',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-15.jpg',
    createdAt: '2026-01-01T00:15:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-16',
    category: 'children',
    title: 'Malá Cestovatelka',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-16.jpg',
    createdAt: '2026-01-01T00:16:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-17',
    category: 'children',
    title: 'Dětská Hudba',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-17.jpg',
    createdAt: '2026-01-01T00:17:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-18',
    category: 'children',
    title: 'Modrý Medvídek',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-18.jpg',
    createdAt: '2026-01-01T00:18:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-19',
    category: 'children',
    title: 'Miminko V Dekách',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-19.jpg',
    createdAt: '2026-01-01T00:19:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-20',
    category: 'children',
    title: 'Dětský Detail',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-20.jpg',
    createdAt: '2026-01-01T00:20:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-21',
    category: 'children',
    title: 'Bráškové Doma',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-21.jpg',
    createdAt: '2026-01-01T00:21:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-22',
    category: 'children',
    title: 'Vánoční Portrét',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-22.jpg',
    createdAt: '2026-01-01T00:22:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-23',
    category: 'children',
    title: 'Valentýnský Úsměv',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-23.jpg',
    createdAt: '2026-01-01T00:23:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-24',
    category: 'children',
    title: 'Rozkvetlé Dětství',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-24.jpg',
    createdAt: '2026-01-01T00:24:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-25',
    category: 'children',
    title: 'Dětská Zima',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-25.jpg',
    createdAt: '2026-01-01T00:25:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-26',
    category: 'children',
    title: 'Jarní Sourozenci',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-26.jpg',
    createdAt: '2026-01-01T00:26:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-27',
    category: 'children',
    title: 'Miminko S Ovečkou',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-27.jpg',
    createdAt: '2026-01-01T00:27:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-28',
    category: 'children',
    title: 'Rodinné Doma',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-28.jpg',
    createdAt: '2026-01-01T00:28:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-29',
    category: 'children',
    title: 'Zahradní Portrét',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-29.jpg',
    createdAt: '2026-01-01T00:29:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-30',
    category: 'children',
    title: 'Vánoční Jízda',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-30.jpg',
    createdAt: '2026-01-01T00:30:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-31',
    category: 'children',
    title: 'Jarní Děti',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-31.jpg',
    createdAt: '2026-01-01T00:31:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-32',
    category: 'children',
    title: 'Koupání V Lavoru',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-32.jpg',
    createdAt: '2026-01-01T00:32:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-33',
    category: 'children',
    title: 'Dětský Okamžik',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-33.jpg',
    createdAt: '2026-01-01T00:33:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-34',
    category: 'children',
    title: 'Děti V Přírodě',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-34.jpg',
    createdAt: '2026-01-01T00:34:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-35',
    category: 'children',
    title: 'Malé Objevování',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-35.jpg',
    createdAt: '2026-01-01T00:35:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-36',
    category: 'children',
    title: 'Dětský Portrét',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-36.jpg',
    createdAt: '2026-01-01T00:36:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-37',
    category: 'children',
    title: 'Zimní Sáňky',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-37.jpg',
    createdAt: '2026-01-01T00:37:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-38',
    category: 'children',
    title: 'Vánoční Sestry',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-38.jpg',
    createdAt: '2026-01-01T00:38:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-39',
    category: 'children',
    title: 'Květinová Trojice',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-39.jpg',
    createdAt: '2026-01-01T00:39:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-children-extra-40',
    category: 'children',
    title: 'Miminko V Košíku',
    description: 'Dětská fotografie plná přirozenosti a nálady.',
    imageUrl: '/images/children/children-extra-40.jpg',
    createdAt: '2026-01-01T00:40:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-1',
    category: 'wedding',
    title: 'Zámecká zahrada Průhonice',
    description: 'Manželský portrét v paprscích zapadajícího slunce.',
    imageUrl: '/images/wedding.png',
    createdAt: '2026-01-02T00:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-01',
    category: 'wedding',
    title: 'Svatební Portrét',
    description: 'Svatební portrét nevěsty v zámeckém interiéru.',
    imageUrl: '/images/weddings/wedding-01.jpg',
    createdAt: '2026-01-02T01:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-02',
    category: 'wedding',
    title: 'Svatební Brána',
    description: 'Novomanželé před historickou dřevěnou branou.',
    imageUrl: '/images/weddings/wedding-02.jpg',
    createdAt: '2026-01-02T02:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-03',
    category: 'wedding',
    title: 'Nevěsta Ve Voze',
    description: 'Jemný černobílý moment nevěsty za sklem auta.',
    imageUrl: '/images/weddings/wedding-03.jpg',
    createdAt: '2026-01-02T03:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-04',
    category: 'wedding',
    title: 'Společný Krok',
    description: 'Novomanželé před historickým vstupem.',
    imageUrl: '/images/weddings/wedding-04.jpg',
    createdAt: '2026-01-02T04:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-05',
    category: 'wedding',
    title: 'Pobřežní Příběh',
    description: 'Párová fotografie u moře při měkkém světle.',
    imageUrl: '/images/weddings/wedding-05.jpg',
    createdAt: '2026-01-02T05:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-06',
    category: 'wedding',
    title: 'Žádost U Moře',
    description: 'Romantický moment na pláži při západu slunce.',
    imageUrl: '/images/weddings/wedding-06.jpg',
    createdAt: '2026-01-02T06:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-07',
    category: 'wedding',
    title: 'Děti Na Svatbě',
    description: 'Děti se svatební kyticí a krajkovým slunečníkem.',
    imageUrl: '/images/weddings/wedding-07.jpg',
    createdAt: '2026-01-02T07:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-08',
    category: 'wedding',
    title: 'Krájení Dortu',
    description: 'Novomanželé při krájení svatebního dortu.',
    imageUrl: '/images/weddings/wedding-08.jpg',
    createdAt: '2026-01-02T08:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-09',
    category: 'wedding',
    title: 'Rodinná Radost',
    description: 'Dítě v objetí během svatební oslavy.',
    imageUrl: '/images/weddings/wedding-09.jpg',
    createdAt: '2026-01-02T09:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-10',
    category: 'wedding',
    title: 'Zahradní Portrét',
    description: 'Svatební portrét v zahradě s jemným popředím.',
    imageUrl: '/images/weddings/wedding-10.jpg',
    createdAt: '2026-01-02T10:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-11',
    category: 'wedding',
    title: 'Polibek V Rámu',
    description: 'Novomanželé v portrétním rámu.',
    imageUrl: '/images/weddings/wedding-11.jpg',
    createdAt: '2026-01-02T11:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-12',
    category: 'wedding',
    title: 'Cesta Rodiny',
    description: 'Černobílý dokumentární záběr svatební rodiny.',
    imageUrl: '/images/weddings/wedding-12.jpg',
    createdAt: '2026-01-02T12:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-13',
    category: 'wedding',
    title: 'Obřadní Moment',
    description: 'Novomanželé při odchodu z obřadu.',
    imageUrl: '/images/weddings/wedding-13.jpg',
    createdAt: '2026-01-02T13:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-wedding-14',
    category: 'wedding',
    title: 'První Tanec',
    description: 'První tanec uprostřed svatební oslavy.',
    imageUrl: '/images/weddings/wedding-14.jpg',
    createdAt: '2026-01-02T14:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-1',
    category: 'portrait',
    title: 'Ateliérový detail',
    description: 'Klasický moody černobílý portrét s měkkým světlem.',
    imageUrl: '/images/portrait.png',
    createdAt: '2026-01-03T00:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-dance-purple',
    category: 'portrait',
    title: 'Portrét V Pohybu',
    description: 'Portrétní fotografie s výrazem, pohybem a fialovým závojem.',
    imageUrl: '/images/portrait-dance-purple.png',
    createdAt: '2026-01-03T01:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-dance-fans',
    category: 'portrait',
    title: 'Taneční Portrét',
    description: 'Jemný portrét s vějíři a lehkým pohybem látky.',
    imageUrl: '/images/portrait-dance-fans.png',
    createdAt: '2026-01-03T02:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-dance-gold',
    category: 'portrait',
    title: 'Zlatý Portrét',
    description: 'Elegantní portrét s bílým závojem a zlatým kostýmem.',
    imageUrl: '/images/portrait-dance-gold.png',
    createdAt: '2026-01-03T03:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-family-castle',
    category: 'portrait',
    title: 'Rodinný Portrét Na Zámku',
    description: 'Rodinná portrétní fotografie v zámeckém prostředí.',
    imageUrl: '/images/portrait-family-castle.jpg',
    createdAt: '2026-01-03T04:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-soft-couple',
    category: 'portrait',
    title: 'Soft Fotografie',
    description: 'Jemný párový portrét v zámeckém prostředí.',
    imageUrl: '/images/portrait-soft-couple.jpg',
    createdAt: '2026-01-03T05:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-01',
    category: 'portrait',
    title: 'Portrét V Síti',
    description: 'Jemný portrét v interiéru.',
    imageUrl: '/images/portraits/portrait-extra-01.jpg',
    createdAt: '2026-01-03T06:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-02',
    category: 'portrait',
    title: 'Rodinný Moment',
    description: 'Rodinný moment na mostě v přirozeném světle.',
    imageUrl: '/images/portraits/portrait-extra-02.jpg',
    createdAt: '2026-01-03T07:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-03',
    category: 'portrait',
    title: 'Portrét V Trávě',
    description: 'Jemný venkovní portrét v přírodě.',
    imageUrl: '/images/portraits/portrait-extra-03.jpg',
    createdAt: '2026-01-03T08:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-04',
    category: 'portrait',
    title: 'Světelný Portrét',
    description: 'Portrét u okna s měkkým světlem.',
    imageUrl: '/images/portraits/portrait-extra-04.jpg',
    createdAt: '2026-01-03T09:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-05',
    category: 'portrait',
    title: 'Barevný Portrét',
    description: 'Kreativní portrét s barevným světlem.',
    imageUrl: '/images/portraits/portrait-extra-05.jpg',
    createdAt: '2026-01-03T10:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-06',
    category: 'portrait',
    title: 'Portrét Na Schodech',
    description: 'Přirozený portrét v interiéru s měkkým světlem.',
    imageUrl: '/images/portraits/portrait-extra-06.jpg',
    createdAt: '2026-01-03T11:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-07',
    category: 'portrait',
    title: 'Rodinný Portrét V Parku',
    description: 'Rodinná portrétní fotografie v podzimním parku.',
    imageUrl: '/images/portraits/portrait-extra-07.jpg',
    createdAt: '2026-01-03T12:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-08',
    category: 'portrait',
    title: 'Těhotenský Portrét',
    description: 'Jemný těhotenský portrét v přírodě.',
    imageUrl: '/images/portraits/portrait-extra-08.jpg',
    createdAt: '2026-01-03T13:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-09',
    category: 'portrait',
    title: 'Černobílý Detail',
    description: 'Intimní černobílý portrét s výrazným pohledem.',
    imageUrl: '/images/portraits/portrait-extra-09.jpg',
    createdAt: '2026-01-03T14:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-10',
    category: 'portrait',
    title: 'Pánský Portrét',
    description: 'Černobílý pánský portrét v ateliérové náladě.',
    imageUrl: '/images/portraits/portrait-extra-10.jpg',
    createdAt: '2026-01-03T15:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-11',
    category: 'portrait',
    title: 'Portrét Pod Magnolií',
    description: 'Jarní portrét mezi rozkvetlými magnoliemi.',
    imageUrl: '/images/portraits/portrait-extra-11.jpg',
    createdAt: '2026-01-03T16:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-12',
    category: 'portrait',
    title: 'Elegantní Portrét',
    description: 'Stylizovaný portrét v elegantních šatech.',
    imageUrl: '/images/portraits/portrait-extra-12.jpg',
    createdAt: '2026-01-03T17:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-13',
    category: 'portrait',
    title: 'Portrét Na Schodišti',
    description: 'Přirozený portrét ve světle cihlového schodiště.',
    imageUrl: '/images/portraits/portrait-extra-13.jpg',
    createdAt: '2026-01-03T18:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-14',
    category: 'portrait',
    title: 'Portrét S Magnolií',
    description: 'Jemný portrét mezi růžovými květy magnolie.',
    imageUrl: '/images/portraits/portrait-extra-14.jpg',
    createdAt: '2026-01-03T19:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-15',
    category: 'portrait',
    title: 'Zrzavý Portrét',
    description: 'Přirozený portrét u cihlové zdi.',
    imageUrl: '/images/portraits/portrait-extra-15.jpg',
    createdAt: '2026-01-03T20:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-16',
    category: 'portrait',
    title: 'Podzimní Těhotenský Portrét',
    description: 'Párový těhotenský portrét v podzimní přírodě.',
    imageUrl: '/images/portraits/portrait-extra-16.jpg',
    createdAt: '2026-01-03T21:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-17',
    category: 'portrait',
    title: 'Párový Portrét',
    description: 'Přirozený párový portrét v měkkém podzimním světle.',
    imageUrl: '/images/portraits/portrait-extra-17.jpg',
    createdAt: '2026-01-03T22:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-18',
    category: 'portrait',
    title: 'Rodinný Portrét S Dítětem',
    description: 'Usměvavý rodinný portrét v přírodním prostředí.',
    imageUrl: '/images/portraits/portrait-extra-18.jpg',
    createdAt: '2026-01-03T23:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-19',
    category: 'portrait',
    title: 'Portrét Ve Vlčím Máku',
    description: 'Jemný tematický portrét v poli vlčích máků.',
    imageUrl: '/images/portraits/portrait-extra-19.jpg',
    createdAt: '2026-01-04T00:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-portrait-extra-20',
    category: 'portrait',
    title: 'Zimní Párový Portrét',
    description: 'Jemný párový portrét ve světlé zimní náladě.',
    imageUrl: '/images/portraits/portrait-extra-20.jpg',
    createdAt: '2026-01-04T01:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-event-1',
    category: 'event',
    title: 'Rockový festival na Flédě',
    description: 'Dynamický záběr zpěvačky uprostřed koncertní show.',
    imageUrl: '/images/concert.png',
    createdAt: '2026-01-04T00:00:00.000Z',
    isSeed: true
  },
  {
    id: 'seed-documentary-1',
    category: 'documentary',
    title: 'Dřevařská dílna',
    description: 'Série ukazující poctivé řemeslo starého truhláře.',
    imageUrl: '/images/documentary.png',
    createdAt: '2026-01-05T00:00:00.000Z',
    isSeed: true
  }
];

const openGalleryDb = (): Promise<IDBDatabase> =>
  new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const runStoreAction = async <T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T> | void
): Promise<T | void> => {
  const db = await openGalleryDb();

  return new Promise<T | void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    const request = action(store);

    if (request) {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    } else {
      transaction.oncomplete = () => resolve(undefined);
    }

    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  }).finally(() => db.close()) as Promise<T | void>;
};

const getDefaultSortOrder = (photo: Pick<StoredGalleryPhoto, 'createdAt'>): number =>
  Number.isFinite(Date.parse(photo.createdAt)) ? Date.parse(photo.createdAt) : Date.now();

type OrderedStoredGalleryPhoto = StoredGalleryPhoto & { sortOrder: number };

const normalizeStoredPhoto = (photo: StoredGalleryPhoto): OrderedStoredGalleryPhoto => ({
  ...photo,
  sortOrder: photo.sortOrder ?? getDefaultSortOrder(photo)
});

const toGalleryPhoto = (photo: StoredGalleryPhoto): GalleryPhoto => ({
  ...normalizeStoredPhoto(photo),
  imageUrl: photo.blob ? URL.createObjectURL(photo.blob) : photo.imageUrl ?? ''
}) as GalleryPhoto;

const sortGalleryPhotos = <T extends Pick<StoredGalleryPhoto, 'sortOrder' | 'createdAt'>>(photos: T[]): T[] =>
  [...photos].sort((a, b) => {
    const aSortOrder = a.sortOrder ?? getDefaultSortOrder(a);
    const bSortOrder = b.sortOrder ?? getDefaultSortOrder(b);
    if (aSortOrder !== bSortOrder) return aSortOrder - bSortOrder;
    return a.createdAt.localeCompare(b.createdAt);
  });

const dispatchGalleryUpdated = () => {
  window.dispatchEvent(new CustomEvent(GALLERY_UPDATED_EVENT));
};

const isSupabaseConfigured = (): boolean => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const supabaseHeaders = (contentType = 'application/json'): HeadersInit => ({
  apikey: SUPABASE_ANON_KEY ?? '',
  Authorization: `Bearer ${SUPABASE_ANON_KEY ?? ''}`,
  ...(contentType ? { 'Content-Type': contentType } : {})
});

const supabaseRestUrl = (path: string): string =>
  `${SUPABASE_URL?.replace(/\/$/, '')}${path}`;

const toSupabaseRow = (photo: StoredGalleryPhoto): Omit<SupabaseGalleryRow, 'is_seed'> & { is_seed: boolean } => {
  const normalized = normalizeStoredPhoto(photo);
  return {
    id: normalized.id,
    category: normalized.category,
    title: normalized.title,
    description: normalized.description,
    image_url: normalized.imageUrl ?? '',
    cloud_path: normalized.cloudPath ?? null,
    sort_order: normalized.sortOrder,
    file_size: normalized.fileSize ?? null,
    width: normalized.width ?? null,
    height: normalized.height ?? null,
    created_at: normalized.createdAt,
    is_seed: normalized.isSeed ?? false
  };
};

const fromSupabaseRow = (row: SupabaseGalleryRow): StoredGalleryPhoto => ({
  id: row.id,
  category: row.category,
  title: row.title,
  description: row.description ?? row.title,
  imageUrl: row.image_url,
  cloudPath: row.cloud_path ?? undefined,
  sortOrder: row.sort_order ?? Date.parse(row.created_at),
  fileSize: row.file_size ?? undefined,
  width: row.width ?? undefined,
  height: row.height ?? undefined,
  createdAt: row.created_at,
  isSeed: row.is_seed ?? false
});

const fetchCloudPhotos = async (): Promise<StoredGalleryPhoto[]> => {
  if (!isSupabaseConfigured()) return [];

  const response = await fetch(
    supabaseRestUrl(`/rest/v1/${SUPABASE_GALLERY_TABLE}?select=*&order=sort_order.asc,created_at.asc`),
    { headers: supabaseHeaders() }
  );

  if (!response.ok) throw new Error('Cloudovou galerii se nepodařilo načíst.');
  return (await response.json() as SupabaseGalleryRow[]).map(fromSupabaseRow);
};

const upsertCloudPhoto = async (photo: StoredGalleryPhoto): Promise<void> => {
  if (!isSupabaseConfigured() || photo.blob) return;

  const response = await fetch(
    supabaseRestUrl(`/rest/v1/${SUPABASE_GALLERY_TABLE}?on_conflict=id`),
    {
      method: 'POST',
      headers: { ...supabaseHeaders(), Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify(toSupabaseRow(photo))
    }
  );

  if (!response.ok) throw new Error('Fotku se nepodařilo uložit do cloudové galerie.');
};

const uploadCloudImage = async (photo: StoredGalleryPhoto, blob: Blob): Promise<StoredGalleryPhoto | null> => {
  if (!isSupabaseConfigured()) return null;

  const path = `${photo.category}/${photo.id}.webp`;
  const uploadResponse = await fetch(
    supabaseRestUrl(`/storage/v1/object/${SUPABASE_GALLERY_BUCKET}/${path}?upsert=true`),
    {
      method: 'POST',
      headers: supabaseHeaders('image/webp'),
      body: blob
    }
  );

  if (!uploadResponse.ok) throw new Error('Fotku se nepodařilo nahrát do Supabase Storage.');

  const cloudPhoto: StoredGalleryPhoto = {
    ...photo,
    blob: undefined,
    cloudPath: path,
    imageUrl: supabaseRestUrl(`/storage/v1/object/public/${SUPABASE_GALLERY_BUCKET}/${path}`)
  };
  await upsertCloudPhoto(cloudPhoto);
  return cloudPhoto;
};

const deleteCloudPhoto = async (photo: StoredGalleryPhoto): Promise<void> => {
  if (!isSupabaseConfigured()) return;

  await fetch(
    supabaseRestUrl(`/rest/v1/${SUPABASE_GALLERY_TABLE}?id=eq.${encodeURIComponent(photo.id)}`),
    { method: 'DELETE', headers: supabaseHeaders() }
  );

  if (photo.cloudPath) {
    await fetch(
      supabaseRestUrl(`/storage/v1/object/${SUPABASE_GALLERY_BUCKET}/${photo.cloudPath}`),
      { method: 'DELETE', headers: supabaseHeaders() }
    );
  }
};

const normalizeTitle = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const shouldMoveToTravel = (photo: StoredGalleryPhoto): boolean =>
  photo.category !== 'travel' && TRAVEL_PHOTO_TITLES.has(normalizeTitle(photo.title));

const getFixedTravelTitle = (photo: StoredGalleryPhoto): string | null =>
  TRAVEL_PHOTO_TITLE_FIXES.get(normalizeTitle(photo.title)) ?? null;

const getFixedDocumentaryTitle = (photo: StoredGalleryPhoto): string | null =>
  DOCUMENTARY_PHOTO_TITLE_FIXES.get(normalizeTitle(photo.title)) ?? null;

const seedPhotoExists = (existing: StoredGalleryPhoto[], seed: StoredGalleryPhoto): boolean =>
  existing.some(photo => photo.id === seed.id || photo.imageUrl === seed.imageUrl);

const getDeletedSeedPhotoIds = (): Set<string> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(DELETED_SEED_PHOTOS_KEY) ?? '[]'));
  } catch {
    return new Set();
  }
};

const markSeedPhotoDeleted = (photo: StoredGalleryPhoto): void => {
  if (!photo.isSeed) return;

  const deletedSeedIds = getDeletedSeedPhotoIds();
  deletedSeedIds.add(photo.id);
  localStorage.setItem(DELETED_SEED_PHOTOS_KEY, JSON.stringify([...deletedSeedIds]));
};

export const onGalleryUpdated = (callback: () => void): (() => void) => {
  window.addEventListener(GALLERY_UPDATED_EVENT, callback);
  return () => window.removeEventListener(GALLERY_UPDATED_EVENT, callback);
};

export const initializeGallery = async (): Promise<void> => {
  const existing = await runStoreAction<StoredGalleryPhoto[]>('readonly', store => store.getAll());
  const wasInitialized = localStorage.getItem(GALLERY_INITIALIZED_KEY) === 'true';
  const deletedSeedIds = getDeletedSeedPhotoIds();

  if (Array.isArray(existing) && existing.length > 0) {
    const normalizedExisting = existing.map(normalizeStoredPhoto);
    const photosWithoutSortOrder = existing.filter(photo => photo.sortOrder === undefined);
    const travelPhotos = normalizedExisting.filter(photo => shouldMoveToTravel(photo) || getFixedTravelTitle(photo));
    const documentaryPhotos = normalizedExisting.filter(photo => getFixedDocumentaryTitle(photo));
    const missingSeeds = SEED_PHOTOS.filter(seed => !deletedSeedIds.has(seed.id) && !seedPhotoExists(normalizedExisting, seed));
    if (travelPhotos.length === 0 && documentaryPhotos.length === 0 && missingSeeds.length === 0 && photosWithoutSortOrder.length === 0) return;

    await runStoreAction('readwrite', store => {
      photosWithoutSortOrder.forEach(photo => store.put(normalizeStoredPhoto(photo)));
      missingSeeds.forEach(photo => store.put(normalizeStoredPhoto(photo)));
      travelPhotos.forEach(photo => {
        const fixedTitle = getFixedTravelTitle(photo);
        store.put(normalizeStoredPhoto({
          ...photo,
          category: 'travel',
          title: fixedTitle ?? photo.title,
          description: fixedTitle && photo.description === photo.title ? fixedTitle : photo.description
        }));
      });
      documentaryPhotos.forEach(photo => {
        const fixedTitle = getFixedDocumentaryTitle(photo);
        store.put(normalizeStoredPhoto({
          ...photo,
          category: 'documentary',
          title: fixedTitle ?? photo.title,
          description: fixedTitle && photo.description === photo.title ? fixedTitle : photo.description
        }));
      });
    });
    return;
  }

  if (wasInitialized) return;

  await runStoreAction('readwrite', store => {
    SEED_PHOTOS.forEach(photo => store.put(normalizeStoredPhoto(photo)));
  });
  localStorage.setItem(GALLERY_INITIALIZED_KEY, 'true');
};

export const getGalleryPhotos = async (): Promise<GalleryPhoto[]> => {
  await initializeGallery();
  const photos = await runStoreAction<StoredGalleryPhoto[]>('readonly', store => store.getAll());
  const localPhotos = (photos ?? []).map(normalizeStoredPhoto);

  if (!isSupabaseConfigured()) {
    return sortGalleryPhotos(localPhotos.map(toGalleryPhoto));
  }

  try {
    const cloudPhotos = await fetchCloudPhotos();
    const mergedPhotos = new Map<string, StoredGalleryPhoto>();
    localPhotos.forEach(photo => mergedPhotos.set(photo.id, photo));
    cloudPhotos.forEach(photo => mergedPhotos.set(photo.id, photo));
    return sortGalleryPhotos([...mergedPhotos.values()].map(toGalleryPhoto));
  } catch (error) {
    console.warn(error);
    return sortGalleryPhotos(localPhotos.map(toGalleryPhoto));
  }
};

export const getGalleryPhotosByCategory = async (category: GalleryCategory): Promise<GalleryPhoto[]> => {
  const photos = await getGalleryPhotos();
  return photos.filter(photo => photo.category === category);
};

export const saveGalleryPhoto = async (category: GalleryCategory, file: File): Promise<GalleryPhoto> => {
  const optimized = await optimizeImageFile(file);
  const title = cleanFileName(file.name);
  const createdAt = new Date().toISOString();
  const photo: StoredGalleryPhoto = {
    id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    category,
    title,
    description: title,
    blob: optimized.blob,
    createdAt,
    sortOrder: Date.parse(createdAt),
    fileSize: optimized.fileSize,
    width: optimized.width,
    height: optimized.height
  };

  let photoToSave = photo;
  try {
    photoToSave = await uploadCloudImage(photo, optimized.blob) ?? photo;
  } catch (error) {
    console.warn(error);
  }

  await runStoreAction('readwrite', store => store.put(photoToSave));
  dispatchGalleryUpdated();
  return toGalleryPhoto(photoToSave);
};

export const renameGalleryPhoto = async (id: string, title: string): Promise<void> => {
  const photo = await runStoreAction<StoredGalleryPhoto>('readonly', store => store.get(id));
  if (!photo) return;

  const nextPhoto = normalizeStoredPhoto({
    ...photo,
    title: title.trim() || photo.title,
    description: title.trim() || photo.description
  });

  try {
    await upsertCloudPhoto(nextPhoto);
  } catch (error) {
    console.warn(error);
  }

  await runStoreAction('readwrite', store => store.put(nextPhoto));
  dispatchGalleryUpdated();
};

export const deleteGalleryPhoto = async (id: string): Promise<void> => {
  const photo = await runStoreAction<StoredGalleryPhoto>('readonly', store => store.get(id));
  if (photo) {
    markSeedPhotoDeleted(photo);
    try {
      await deleteCloudPhoto(photo);
    } catch (error) {
      console.warn(error);
    }
  }

  await runStoreAction('readwrite', store => store.delete(id));
  dispatchGalleryUpdated();
};

export const moveGalleryPhoto = async (id: string, direction: 'up' | 'down'): Promise<void> => {
  const photos = await runStoreAction<StoredGalleryPhoto[]>('readonly', store => store.getAll());
  const normalizedPhotos = sortGalleryPhotos((photos ?? []).map(normalizeStoredPhoto));
  const currentPhoto = normalizedPhotos.find(photo => photo.id === id);
  if (!currentPhoto) return;

  const categoryPhotos = normalizedPhotos.filter(photo => photo.category === currentPhoto.category);
  const currentIndex = categoryPhotos.findIndex(photo => photo.id === id);
  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  const targetPhoto = categoryPhotos[targetIndex];
  if (!targetPhoto) return;

  const nextCurrentPhoto = { ...currentPhoto, sortOrder: targetPhoto.sortOrder };
  const nextTargetPhoto = { ...targetPhoto, sortOrder: currentPhoto.sortOrder };

  try {
    await Promise.all([upsertCloudPhoto(nextCurrentPhoto), upsertCloudPhoto(nextTargetPhoto)]);
  } catch (error) {
    console.warn(error);
  }

  await runStoreAction('readwrite', store => {
    store.put(nextCurrentPhoto);
    store.put(nextTargetPhoto);
  });
  dispatchGalleryUpdated();
};

export const getGalleryCoverPhotos = async (): Promise<Record<GalleryCategory, GalleryPhoto | undefined>> => {
  const photos = await getGalleryPhotos();
  return photos.reduce((covers, photo) => {
    if (!covers[photo.category]) {
      covers[photo.category] = photo;
    }
    return covers;
  }, {} as Record<GalleryCategory, GalleryPhoto | undefined>);
};

export const optimizeImageFile = async (file: File): Promise<OptimizedImage> => {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Podporované jsou pouze soubory JPG, PNG a WebP.');
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close();
    throw new Error('Fotku se nepodařilo připravit pro optimalizaci.');
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      converted => converted ? resolve(converted) : reject(new Error('Fotku se nepodařilo převést do WebP.')),
      'image/webp',
      WEBP_QUALITY
    );
  });

  return {
    blob,
    width,
    height,
    fileSize: blob.size
  };
};

export const cleanFileName = (fileName: string): string => {
  const name = fileName.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();
  return name || 'Nová fotografie';
};
