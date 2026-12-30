export const SITE = {
  name: 'Greetings from Kenosha',
  tagline: 'A Living History & Architectural Atlas',
  description:
    'A standalone civic cultural publication, 1930s WPA postcard series, and interactive living history atlas celebrating the brick, stone, and lakefront spirit of Kenosha, Wisconsin.',
  url: 'https://greetingsfromkenosha.com',
  substackSeriesUrl: 'https://whereimaginationtakesflight.substack.com/s/greetings-from-kenosha',
  substackRootUrl: 'https://whereimaginationtakesflight.substack.com',
  substackEmbedUrl: 'https://whereimaginationtakesflight.substack.com/embed',
  creatorName: 'Todd Burleson',
  creatorTitle: 'Multi-Disciplinary Artist, Author & Photographer',
  creatorSiteUrl: 'https://toddburlesonwonders.com/',
  goalEditions: 100
};

export interface Stockist {
  name: string;
  neighborhood: string;
  address: string;
  stopSlug?: string;
  stopLabel?: string;
  status: 'Active' | 'Coming Soon';
  items: string[];
  note: string;
}

export const STOCKISTS: Stockist[] = [
  {
    name: 'Olafson & Porter Vintage Goods',
    neighborhood: 'Historic Downtown Kenosha',
    address: '5000 7th Ave, Kenosha, WI 53140',
    stopSlug: 'no-03-weiskopf-mica-block-olafson-porter-vintage-goods',
    stopLabel: 'Field Journal No. 03 — Weiskopf-Mica Block',
    status: 'Active',
    items: [
      'Monochrome Edition Fine Art B&W Prints (8×10, Matted to 11×14)',
      'Debut WPA Postcard Collection (Nos. 00, 03, 07, 28 & 29)',
      'Big Red Lighthouse Enamel Pins & Stickers'
    ],
    note: 'A full-circle downtown home for Greetings from Kenosha goods—housed right inside the historic Weiskopf-Mica Block featured in Field Journal No. 03.'
  }
];

export const MONOCHROME_PRINTS = [
  {
    title: 'North Pier Light, Lake Michigan',
    image: '/assets/goods/bw-north-pier-light.jpg',
    caption: 'Breaking lakefront surf and Big Red reflecting along the wet shoreline.',
    stopSlug: 'no-07-kenosha-north-pier-lighthouse'
  },
  {
    title: 'Inside the Southport Light',
    image: '/assets/goods/bw-southport-staircase.jpg',
    caption: 'Cast-iron spiral lattice steps ascending inside the 1866 Cream City brick tower.',
    stopSlug: 'no-05-southport-lighthouse'
  },
  {
    title: 'Mayer Rexall Drugs',
    image: '/assets/goods/bw-mayer-rexall.jpg',
    caption: 'Vintage downtown rooftop signage etched against the Wisconsin sky.',
    stopSlug: ''
  },
  {
    title: 'Gilbert M. Simmons Library at Dusk',
    image: '/assets/goods/bw-simmons-library.jpg',
    caption: 'Glowing globe lamps and neoclassical columns presiding over Library Park at twilight.',
    stopSlug: 'no-01-dinosaur-discovery-museum'
  },
  {
    title: 'Car 4616 in Motion',
    image: '/assets/goods/bw-car-4616.jpg',
    caption: 'Kenosha’s historic PCC electric streetcar gliding along the lakefront loop.',
    stopSlug: 'no-11-joseph-mccarthy-transportation-center-54th-street-carhouse'
  }
];

export const DEBUT_POSTCARDS = [
  {
    edition: 'No. 00',
    title: 'Greetings from Kenosha Mural',
    image: '/assets/Todd Burleson - 00.jpeg',
    slug: 'no-00-greetings-from-kenosha-mural'
  },
  {
    edition: 'No. 03',
    title: 'The Weiskopf-Mica Block',
    image: '/assets/Todd Burleson - 03.jpeg',
    slug: 'no-03-weiskopf-mica-block-olafson-porter-vintage-goods'
  },
  {
    edition: 'No. 07',
    title: 'The North Pier Lighthouse',
    image: '/assets/Todd Burleson - 07.jpeg',
    slug: 'no-07-kenosha-north-pier-lighthouse'
  },
  {
    edition: 'No. 28',
    title: 'Forward Together',
    image: '/assets/Todd Burleson - 28.jpeg',
    slug: 'no-28-forward-together-mural'
  },
  {
    edition: 'No. 29',
    title: 'Historic 625 Building',
    image: '/assets/Todd Burleson - 29.jpeg',
    slug: 'no-29-the-historic-625-building'
  }
];

export const PRESERVATION_PARTNERS = [
  {
    name: 'Kenosha History Center',
    description:
      'Stewards of Kenosha’s maritime, automotive, and civic heritage on Simmons Island—including the 1866 Southport Light Station (Field Journals No. 05 & No. 06).',
    url: 'https://www.kenoshahistorycenter.org/',
    stopSlug: 'no-06-kenosha-history-center',
    links: [
      { label: 'Kenosha History Center', url: 'https://www.kenoshahistorycenter.org/' }
    ]
  },
  {
    name: 'Kenosha Public Museums',
    description:
      'Three world-class lakefront and downtown museums bringing Great Lakes art, natural history, paleontology, and Civil War stories to life (Field Journal No. 01).',
    url: 'https://museums.kenosha.org/',
    stopSlug: 'no-01-dinosaur-discovery-museum',
    links: [
      { label: 'Kenosha Public Museum', url: 'https://museums.kenosha.org/' },
      { label: 'Dinosaur Discovery Museum', url: 'https://museums.kenosha.org/dinosaur-discovery-museum' },
      { label: 'Civil War Museum', url: 'https://museums.kenosha.org/civil-war-museum' }
    ]
  },
  {
    name: 'Kenosha Streetcar Society',
    description:
      'Volunteers dedicated to preserving and celebrating Kenosha’s beloved historic PCC electric streetcars along the downtown lakefront loop (Field Journal No. 11).',
    url: 'https://kenoshastreetcarsociety.com/',
    stopSlug: 'no-11-joseph-mccarthy-transportation-center-54th-street-carhouse',
    links: [
      { label: 'Kenosha Streetcar Society', url: 'https://kenoshastreetcarsociety.com/' }
    ]
  }
];
