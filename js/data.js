/**
 * Greetings From Kenosha - Postcard Editions & Waypoints Data Store
 * Default Field Journals: No. 00–No. 29 (type: 'field-journal')
 * Companion Waypoints: Unnumbered stops (type: 'waypoint', optional trackingCode metadata) — WP01 (BLAK Coffee Kenosha)
 */

const STORAGE_KEY = 'greetings_from_kenosha_markers_v9';

export const ENTRY_TYPES = {
  FIELD_JOURNAL: 'field-journal',
  WAYPOINT: 'waypoint'
};

export const WAYPOINT_PLACEHOLDER_IMAGE = './assets/waypoint-placeholder.svg';

export function normalizeEntryType(itemOrType) {
  const raw = typeof itemOrType === 'string' ? itemOrType : itemOrType?.type;
  if (typeof raw === 'string' && raw.trim().toLowerCase() === ENTRY_TYPES.WAYPOINT) {
    return ENTRY_TYPES.WAYPOINT;
  }
  return ENTRY_TYPES.FIELD_JOURNAL;
}

export function isWaypointEntry(item) {
  return normalizeEntryType(item) === ENTRY_TYPES.WAYPOINT;
}

export function getEntryDisplayBadge(item) {
  if (isWaypointEntry(item)) {
    return 'WAYPOINT';
  }
  return item?.edition || item?.plannedEdition || 'No. 00';
}

export function getEntryImageUrl(item) {
  const raw = (item?.imageUrl || '').trim();
  if (raw) return raw;
  if (isWaypointEntry(item)) return WAYPOINT_PLACEHOLDER_IMAGE;
  return '';
}

function normalizeMarkerRecord(item, isPlanned = false) {
  if (!item || typeof item !== 'object') return item;
  const type = normalizeEntryType(item);
  const trackingCode = typeof item.trackingCode === 'string' ? item.trackingCode.trim() : '';

  if (type === ENTRY_TYPES.WAYPOINT) {
    return {
      ...item,
      type: ENTRY_TYPES.WAYPOINT,
      edition: '',
      editionNum: null,
      ...(isPlanned ? { plannedEdition: '' } : {}),
      ...(trackingCode ? { trackingCode } : { trackingCode: '' }),
      imageUrl: (item.imageUrl || '').trim(),
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lng)
    };
  }

  return {
    ...item,
    type: ENTRY_TYPES.FIELD_JOURNAL,
    ...(trackingCode ? { trackingCode } : {}),
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lng)
  };
}

// Pre-populated default collection of Postcards (Field Journals & Waypoints)
export const DEFAULT_MARKERS = [
  {
    id: 'kenosha-00',
    type: 'field-journal',
    title: 'Greetings from Kenosha Mural',
    address: '5500 Sixth Ave, Kenosha, WI',
    lat: 42.5858139,
    lng: -87.8191389,
    edition: 'No. 00',
    editionNum: 0,
    imageUrl: './assets/Todd Burleson - 00.jpeg',
    summary: 'Painted in 2018 by local artist Kelly Witte on the historic Jockey Factory Store building, this vibrant public art piece features hidden tributes to local history, including historic PCC streetcars and the Southport Light Station.',
    link: 'https://whereimaginationtakesflight.substack.com/p/kenosha-through-a-new-lens?r=4abqy&utm_campaign=post-expanded-share&utm_medium=web',
    year: '2018',
    artist: 'Kelly Witte',
    tags: ['Mural', 'Public Art', 'Downtown', 'Historic Jockey Building'],
    isDefault: true,
    dateAdded: '2026-09-07T17:30:00Z'
  },
  {
    id: 'kenosha-01',
    type: 'field-journal',
    title: 'Dinosaur Discovery Museum',
    address: '5608 10th Avenue, Kenosha, WI',
    lat: 42.5839345,
    lng: -87.8234616,
    edition: 'No. 01',
    editionNum: 1,
    imageUrl: './assets/Todd Burleson - 01.jpeg',
    summary: 'The Stone Fortress That Walked Across the Square. Housed in a historic 1908 neoclassical federal post office building on Library Square, this unique institution explores the evolutionary link between meat-eating theropod dinosaurs and modern birds.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal?r=4abqy&utm_campaign=post-expanded-share&utm_medium=web',
    year: '1908',
    artist: 'Todd Burleson',
    tags: ['Museum', 'Civic Center', 'Historic Architecture', 'Paleontology'],
    isDefault: true,
    dateAdded: '2026-09-08T00:00:00Z'
  },
  {
    id: 'kenosha-02',
    type: 'field-journal',
    title: "Anna's on the Lake",
    address: '5159 6th Avenue, Kenosha, WI',
    lat: 42.5883908,
    lng: -87.8192056,
    edition: 'No. 02',
    editionNum: 2,
    imageUrl: './assets/Todd Burleson - 02.jpeg',
    summary: 'The Fish Shanty That Learned to steam milk. Situated along the north side of the harbor basin, this cozy lakeside café sits in a 1928 Milwaukee Cream City brick building steeped in maritime heritage, offering espresso and views across the water.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-02?r=4abqy&utm_campaign=post-expanded-share&utm_medium=web',
    year: '1928',
    artist: 'Todd Burleson',
    tags: ['Harbor', 'Coffee Shop', 'Historic Building', 'Cream City Brick'],
    isDefault: true,
    dateAdded: '2026-09-08T01:00:00Z'
  },
  {
    id: 'kenosha-03',
    type: 'field-journal',
    title: 'Weiskopf-Mica Block (Olafson & Porter Vintage Goods)',
    address: '5000 7th Ave Kenosha WI 53140',
    lat: 42.5906507,
    lng: -87.8206569,
    edition: 'No. 03',
    editionNum: 3,
    imageUrl: './assets/Todd Burleson - 03.jpeg',
    summary: 'In the 1890s, the Weiskopf block was a disjointed row of three separate wood-frame storefronts. They housed a barbershop, Charles Skidd’s hardware store, and a plumbing shop. The local editors of the Kenosha News publicly shamed the corner as an architectural eyesore. It sure has changed today!',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-3?r=4abqy&utm_campaign=post-expanded-share&utm_medium=web',
    year: "1890s",
    artist: 'Todd Burleson',
    tags: ['Historic Building', 'Downtown', 'Weiskopf Block', 'Vintage Goods'],
    isDefault: true,
    dateAdded: '2026-09-09T16:40:06.768Z'
  },
  {
    id: 'kenosha-04',
    type: 'field-journal',
    title: 'US Coast Guard Station Kenosha',
    address: '5036 4th Ave, Kenosha, WI 53140',
    lat: 42.5901200,
    lng: -87.8168100,
    edition: 'No. 04',
    editionNum: 4,
    imageUrl: './assets/Todd Burleson - 04.jpeg',
    summary: 'If you walk the Simmons Island harbor path on a clear, sunny afternoon, the contrast is impossible to miss. To your left lies the serene, open basin of the Southport Marina, where pleasure boats rock gently against their slips, and gulls drift lazily overhead. But to your right, bounded by a security fence and brick perimeter at 5036 Fourth Avenue, is a disciplined hive of active-duty military life.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-04?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1879',
    artist: 'Todd Burleson',
    tags: ['Coast Guard', 'Simmons Island', 'Historic Landmark', 'Maritime', 'Southport Marina'],
    isDefault: true,
    dateAdded: '2026-09-12T20:15:00Z'
  },
  {
    id: 'kenosha-05',
    type: 'field-journal',
    title: 'Southport Lighthouse',
    address: '5117 4th Ave, Kenosha, WI 53140',
    lat: 42.5894400,
    lng: -87.8158300,
    edition: 'No. 05',
    editionNum: 5,
    imageUrl: './assets/Todd Burleson - 05.jpeg',
    summary: 'The Sentinel on the Sands. Built in 1866 of Milwaukee Cream City brick, this 55-foot conical lighthouse stands as a timeless beacon on Simmons Island, preserving Kenosha\'s rich maritime heritage.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-05?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1866',
    artist: 'Todd Burleson',
    tags: ['Lighthouse', 'Simmons Island', 'Cream City Brick', 'Historic Landmark', 'Lake Michigan'],
    isDefault: true,
    dateAdded: '2026-09-12T21:26:00Z'
  },
  {
    id: 'kenosha-06',
    type: 'field-journal',
    title: 'Kenosha History Center',
    address: '220 51st Place, Kenosha, WI 53140',
    lat: 42.5889940,
    lng: -87.8154048,
    edition: 'No. 06',
    editionNum: 6,
    imageUrl: './assets/Todd Burleson - 06.jpeg',
    summary: 'I stood on the 50th Street harbor bridge this morning and felt the city grid give way to the open expanse of Lake Michigan. The air always shifts here. It turns sharp with freshwater wind. Follow 51st Place toward the water and look below the grassy hill holding the 1866 Southport Lighthouse. You will find a stout red-brick building at 220 51st Place. It features arched multipane windows, heavy limestone accents, and solid load-bearing masonry. It carries the mechanical gravity of a classic Great Lakes civic landmark.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-06?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1899',
    artist: 'Todd Burleson',
    tags: ['Museum', 'Simmons Island', 'Historic Landmark', 'Great Lakes History', 'Maritime', 'Pump House'],
    isDefault: true,
    dateAdded: '2026-09-13T17:07:00Z'
  },
  {
    id: 'kenosha-07',
    type: 'field-journal',
    title: 'Kenosha North Pier Lighthouse',
    address: 'North Pier, Simmons Island Park, Kenosha, WI 53140',
    lat: 42.5888000,
    lng: -87.8086000,
    edition: 'No. 07',
    editionNum: 7,
    imageUrl: './assets/Todd Burleson - 07.jpeg?v=20260925_h1',
    summary: 'The Walk Out to the Red Tower. Walk to the very end of 50th Street on Simmons Island. Past the white clapboard Coast Guard Station and the historic pump house of the Kenosha History Center, the paved road gives way to beach sand. The harbor’s edge sits on your right. From there, you step out onto wave-washed concrete and open water.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-07?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1906',
    artist: 'Todd Burleson',
    tags: ['Lighthouse', 'Simmons Island', 'North Pier', 'Historic Landmark', 'Lake Michigan', 'Red Tower'],
    isDefault: true,
    dateAdded: '2026-09-13T14:38:00Z'
  },
  {
    id: 'kenosha-08',
    type: 'field-journal',
    title: 'Simmons Island Beach House',
    address: '5001 Simmons Island Rd, Kenosha, WI 53140',
    lat: 42.5909800,
    lng: -87.8143600,
    edition: 'No. 08',
    editionNum: 8,
    imageUrl: './assets/Todd Burleson - 08.jpeg',
    summary: 'An English Manor on a Great Lakes Dune\n\nFollowing 50th Street past the marina and across the parkland of Simmons Island, the city grid falls away. The mechanical hum of downtown traffic yields to dune grass, gull cries, and the steady roll of Lake Michigan. Walking from my apartment in the early morning, I look for the exact moment the sunrise catches the shoreline. Cresting the slight rise near the sand reveals an architectural outlier. It looks like a heavy English manor dropped onto a Great Lakes dune. A steep slate roof caps dark-stained timber gables. Forged wrought-iron strap hinges anchor a rigid limestone entrance pavilion. Carved into the stone above the massive doors is a simple date: Anno Municipal Bathhouse 1934.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-08?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1934',
    artist: 'Todd Burleson',
    tags: ['Beach House', 'Simmons Island', 'Municipal Bathhouse', 'Historic Landmark', 'Lake Michigan', 'WPA Era'],
    isDefault: true,
    dateAdded: '2026-09-13T20:04:00Z'
  },
  {
    id: 'kenosha-09',
    type: 'field-journal',
    title: 'Pennoyer Park Bandshell',
    address: '3601 7th Ave (Kennedy Dr), Kenosha, WI 53140',
    lat: 42.6059400,
    lng: -87.8200300,
    edition: 'No. 09',
    editionNum: 9,
    imageUrl: './assets/Todd Burleson - 09.png',
    summary: 'The Shell on the Shore, Summer Brass, and Rainstorms at Pennoyer Park\n\nStanding on the Lake Michigan shoreline along Kennedy Drive, the Sesquicentennial Bandshell in Pennoyer Park has been Kenosha’s premier outdoor acoustic stage since 1988. Designed by Kenosha architect Robert M. Kueny to celebrate the city’s 150th anniversary, its soaring shell and vibrant youth mosaic murals provide a sun-drenched home for the Kenosha Pops Concert Band and summer evening music over the water.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-09?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1988',
    artist: 'Todd Burleson',
    tags: ['Bandshell', 'Pennoyer Park', 'Historic Landmark', 'Lake Michigan', 'Summer Concerts', 'Kennedy Drive'],
    isDefault: true,
    dateAdded: '2026-09-16T11:38:00Z'
  },
  {
    id: 'kenosha-10',
    type: 'field-journal',
    title: 'St. Elizabeth Catholic Church',
    address: '719 49th Street, Kenosha, WI 53140',
    lat: 42.5918500,
    lng: -87.8214000,
    edition: 'No. 10',
    editionNum: 10,
    imageUrl: './assets/Todd Burleson - 10.jpeg',
    summary: 'Echoes in Pale Yellow Brick: Survival, Sacrifice, and Secrets in Kenosha\n\nErected in 1875 of distinctive Cream City brick following a fire that claimed the original 1852 church, this Romanesque Revival landmark stands proudly in downtown Kenosha. Formed from the historic German congregation of St. George and later merged with St. Casimir to become St. Elizabeth, its soaring bell tower and warm pale brickwork preserve generations of neighborhood faith, sacrifice, and community heritage.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-10?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1875',
    artist: 'Todd Burleson',
    tags: ['Historic Church', 'Cream City Brick', 'Downtown', 'Romanesque Revival', 'St. George', 'St. Elizabeth', '49th Street'],
    isDefault: true,
    dateAdded: '2026-10-05T23:25:00Z'
  },
  {
    id: 'kenosha-11',
    type: 'field-journal',
    title: 'Joseph McCarthy Transportation Center (54th Street Carhouse)',
    address: '724 54th Street, Kenosha, WI 53140',
    lat: 42.5868800,
    lng: -87.8206900,
    edition: 'No. 11',
    editionNum: 11,
    imageUrl: './assets/Todd Burleson - 11.jpeg',
    summary: 'Above the Bays: History and City Colors from the Mezzanine View\n\nStanding on the metal grating of the mezzanine above the inspection pits of the 54th Street Carhouse, damp concrete and aged shop grease tell the story of Kenosha’s resilient streetcars. Built on a foundation of crushed concrete salvaged from the demolished AMC Auto Plant and Simmons Bedding factories, Kenosha’s historic PCC streetcar line returned heavy iron to the downtown lakefront in 2000 after a 68-year absence.',
    link: 'https://whereimaginationtakesflight.substack.com/p/above-the-bays-history-and-city-colors?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '2000',
    artist: 'Todd Burleson',
    tags: ['Streetcar', 'PCC Streetcars', 'Carhouse', 'Transit Center', '54th Street', 'Historic Transit', 'Lakefront'],
    isDefault: true,
    dateAdded: '2026-10-12T23:40:00Z'
  },
  {
    id: 'kenosha-12',
    type: 'field-journal',
    title: 'Kenosha Metra Station',
    address: '5414 13th Avenue, Kenosha, WI 53140',
    lat: 42.5859000,
    lng: -87.8258000,
    edition: 'No. 12',
    editionNum: 12,
    imageUrl: './assets/Todd Burleson - 12.jpeg',
    summary: 'The 51.6-Mile Marker: History and Freedom on the Elevated Rails\n\nStanding on the elevated platform at 5414 13th Avenue, Kenosha marks the northernmost terminus and only Metra station located outside of Illinois—51.6 miles from Chicago’s Ogilvie Transportation Center. Built along the historic corridor where railway crews drove the final spike in 1855, these elevated tracks hauled industrial freight and welcomed generations of immigrants. Today, connected directly with the downtown electric streetcar loop, this platform serves as a vital commuter sanctuary, bridge between cities, and symbol of personal freedom.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-guide-no-12-the-516-mile-marker?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1855',
    artist: 'Todd Burleson',
    tags: ['Metra', 'Train Station', '13th Avenue', 'C&NW', 'Union Pacific', 'Railroad', 'Historic Transit', 'Downtown', 'Commuter Rail', '51.6-Mile Marker'],
    isDefault: true,
    dateAdded: '2026-10-15T18:50:00Z'
  },
  {
    id: 'kenosha-13',
    type: 'field-journal',
    title: 'The Maple House',
    address: '1213 55th Street, Kenosha, WI 53140',
    lat: 42.5850100,
    lng: -87.8257300,
    edition: 'No. 13',
    editionNum: 13,
    imageUrl: './assets/Todd Burleson - 13.jpeg',
    summary: 'The Forgotten Island Behind the Tracks: The Skywalk, the Schlitz Tavern, and the 30-Year Slumber of the Maple House\n\nBuilt in 1880 of Cream City brick at 1213 55th Street, this landmark became the Maple House in 1896 after the Joseph Schlitz Brewing Company acquired it as a tied-house saloon, adding its iconic corner turret topped with the Schlitz globe. Tucked behind the elevated railroad embankment in the Pearl Street Historic District, it was once connected by a covered overhead skywalk to the 1850 Seymour House next door. After surviving Prohibition, a 30-year abandonment, and near-demolition, a community restoration in 1990 returned this storied sanctuary to the heart of Kenosha.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-13-the-forgotten?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1880',
    artist: 'Todd Burleson',
    tags: ['The Maple House', 'Cream City Brick', 'Pearl Street Historic District', 'Schlitz Tied-House', 'Corner Turret', 'William Seymour House', '55th Street', 'Historic Saloon', 'Railroad Wall'],
    isDefault: true,
    dateAdded: '2026-10-20T12:40:00Z'
  },
  {
    id: 'kenosha-14',
    type: 'field-journal',
    title: 'The Winberg Building',
    address: '1109-1111 55th Street, Kenosha, WI 53140',
    lat: 42.5850200,
    lng: -87.8252000,
    edition: 'No. 14',
    editionNum: 14,
    imageUrl: './assets/Todd Burleson - 14.jpeg',
    summary: 'The Builders, the Sammy Man, and the Ghost of Pearl Street\n\nBuilt in 1907 at 1109-1111 55th Street, this Classical Revival commercial block is anchored by a deep, stone-trimmed arched vestibule designed to trap still air against brutal midwestern winters. Scandinavian immigrants Johan and Jennie Winberg founded the building as a neighborhood grocery and credit lifeline for local factory hands and railway switchmen. Upstairs, Ottoman-born Albanian immigrant A. Emin found a quiet 40-year sanctuary overlooking the elevated tracks. In the 1960s, George and Rose Polanin ran their famous Sammy Ice Cream Company and roving street carts from the ground floor, before the building was rescued from neglect in the 1990s as a cornerstone of the Pearl Street Historic District.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-14-the-builders?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1907',
    artist: 'Todd Burleson',
    tags: ['The Winberg Building', 'Classical Revival', 'Pearl Street Historic District', 'Sammy Ice Cream Company', 'Sammy Man', '55th Street', 'A. Emin', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-10-22T17:45:00Z'
  },
  {
    id: 'kenosha-15',
    type: 'field-journal',
    title: 'The Cast Iron Front Building',
    address: '1100-1106 55th Street, Kenosha, WI 53140',
    lat: 42.5852700,
    lng: -87.8249400,
    edition: 'No. 15',
    editionNum: 15,
    imageUrl: './assets/Todd Burleson - 15.jpeg',
    summary: 'Built in 1868, this industrial pioneer is Pearl Street’s oldest commercial survivor. Heavy cast-iron columns allowed expansive glass storefronts, framing over a century of rail history and completing the Pearl Street Island Trilogy.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-15-the-cast-iron?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1868',
    artist: 'Todd Burleson',
    tags: ['The Cast Iron Front Building', 'Cast Iron Architecture', 'Pearl Street Historic District', 'Cream City Brick', '55th Street', 'Kenosha Coffee Roasters', 'Trevor Brooks', 'Industrial Heritage', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-10-27T17:05:00Z'
  },
  {
    id: 'kenosha-16',
    type: 'field-journal',
    title: 'The Old Moose Lodge',
    address: '1010 56th Street, Kenosha, WI 53140',
    lat: 42.5845396,
    lng: -87.8236784,
    edition: 'No. 16',
    editionNum: 16,
    imageUrl: './assets/Todd Burleson - 16.jpeg',
    summary: 'Built in 1926–1927 by architect Joseph Lindl for Loyal Order of Moose Lodge No. 286, this working-class limestone fortress became The Union Club in 1943 before serving as the Kenosha County Administration Building.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-16-the-old-moose?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1926',
    artist: 'Todd Burleson',
    tags: ['The Old Moose Lodge', 'Loyal Order of Moose', 'Lodge No. 286', 'Joseph Lindl', 'The Union Club', 'Civic Center Historic District', '56th Street', '10th Avenue', 'Labor History', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-10-29T12:38:00Z'
  },
  {
    id: 'kenosha-17',
    type: 'field-journal',
    title: 'Kenosha County Courthouse',
    address: '912 56th Street, Kenosha, WI 53140',
    lat: 42.5849079,
    lng: -87.8229201,
    edition: 'No. 17',
    editionNum: 17,
    imageUrl: './assets/Todd Burleson - 17.jpeg',
    summary: 'Dedicated in 1925 and designed by Joseph Lindl, Charles Lesser, and Albert J. Scholtz, this Neoclassical Indiana limestone landmark is anchored by 22 colossal stone columns and a newly restored 1925 leaded glass skylight.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-17-the-kenosha-county?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1925',
    artist: 'Todd Burleson',
    tags: ['Kenosha County Courthouse', 'Joseph Lindl', 'Charles Lesser', 'Albert J. Scholtz', 'Neoclassical Architecture', 'Civic Center Historic District', '56th Street', 'Judge Bode', 'John R. Collins', 'Ceremonial Courtroom', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-11-03T16:50:00Z'
  },
  {
    id: 'kenosha-18',
    type: 'field-journal',
    title: 'Reuther Central High School',
    address: '913 57th Street, Kenosha, WI 53140',
    lat: 42.5832719,
    lng: -87.8222273,
    edition: 'No. 18',
    editionNum: 18,
    imageUrl: './assets/Todd Burleson - 18.jpeg',
    summary: 'Opened in 1926 at 913 57th Street and championed by visionary Superintendent Mary D. Bradford with Chicago school architect Charles D. Chubb, this full-block Indiana limestone palace of learning anchors the south edge of Civic Center Park.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-18-reuther-central?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1926',
    artist: 'Todd Burleson',
    tags: ['Reuther Central High School', 'Kenosha High School', 'Central High School', 'Mary D. Bradford', 'Charles D. Chubb', 'C. Wilkins Beemer', 'Civic Center Historic District', '57th Street', 'Indiana Limestone', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-11-04T22:48:00Z'
  },
  {
    id: 'kenosha-19',
    type: 'field-journal',
    title: 'The 1933 Post Office',
    address: '5605 Sheridan Road, Kenosha, WI 53140',
    lat: 42.5841181,
    lng: -87.8216621,
    edition: 'No. 19',
    editionNum: 19,
    imageUrl: './assets/Todd Burleson - 19.jpeg',
    summary: 'Dedicated in 1933 at 5605 Sheridan Road and designed by federal architect George Daidy, this Neo-Classical Revival post office features six paired groups of colossal Doric columns anchoring the east edge of Civic Center Plaza.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-19-the-1933-post?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1933',
    artist: 'Todd Burleson',
    tags: ['The 1933 Post Office', '1933 United States Post Office', 'United States Post Office', 'Kenosha Post Office', 'George Daidy', 'Harland Bartholomew', 'Neo-Classical Revival', 'Doric Columns', 'Civic Center Historic District', 'Civic Center Plaza', 'Sheridan Road', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-11-10T14:25:00Z'
  },
  {
    id: 'kenosha-20',
    type: 'field-journal',
    title: 'The Stella Hotel & Ballroom (Kenosha Elks Club)',
    address: '5706 8th Avenue, Kenosha, WI 53140',
    lat: 42.5834723,
    lng: -87.8211412,
    edition: 'No. 20',
    editionNum: 20,
    imageUrl: './assets/Todd Burleson - 20.jpeg',
    summary: 'Dedicated in 1919 at 5706 8th Avenue as BPOE Lodge #750 and designed by Milwaukee architect Robert Messmer on the ashes of the 1914 Pettit Malting fire, this Georgian Revival landmark reopened in 2019 as The Stella Hotel.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-20-the-stella?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1919',
    artist: 'Todd Burleson',
    tags: ['The Stella Hotel', 'Stella Hotel and Ballroom', 'Kenosha Elks Club', 'BPOE Lodge #750', 'Heritage House Inn', 'Pettit Malting Company', 'Robert Messmer', 'Zalmon G. Simmons', 'Georgian Revival', 'Mel Torme', 'Preserve the Elks', '8th Avenue', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-11-12T14:45:00Z'
  },
  {
    id: 'kenosha-21',
    type: 'field-journal',
    title: 'Henry M. Simmons Memorial Church (Bradford Community Church UU)',
    address: '5810 8th Avenue, Kenosha, WI 53140',
    lat: 42.5824711,
    lng: -87.8209576,
    edition: 'No. 21',
    editionNum: 21,
    imageUrl: './assets/Todd Burleson - 21.jpeg',
    summary: 'Built in 1907 at 5810 8th Avenue by architect N. Max Dunning, this Late Gothic Revival limestone fortress served for 50 years as Wisconsin’s first children’s library before becoming Bradford Community Church.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-21-henry-m-simmons?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1907',
    artist: 'Todd Burleson',
    tags: ['Henry M. Simmons Memorial Church', 'Bradford Community Church', 'Simmons Boys and Girls Library', 'Boys and Girls Library', 'The Landmark', 'Zalmon G. Simmons', 'N. Max Dunning', 'Cora M. Frantz', 'Mary D. Bradford', 'Florence Buck', 'Late Gothic Revival', '8th Avenue', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-11-17T19:48:00Z'
  },
  {
    id: 'kenosha-22',
    type: 'field-journal',
    title: 'St. James the Apostle Catholic Church',
    address: '5821 10th Avenue, Kenosha, WI 53140',
    lat: 42.5824609,
    lng: -87.8227995,
    edition: 'No. 22',
    editionNum: 22,
    imageUrl: './assets/Todd Burleson - 22.jpeg',
    summary: 'Built in 1883 at 5821 10th Avenue by pioneering Chicago architect John Mills Van Osdel for Father James M. Cleary’s working-class Irish parish, this Cream City brick sanctuary is anchored by a soaring four-story belfry.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-22-st-james-the?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1883',
    artist: 'Todd Burleson',
    tags: ['St. James the Apostle Catholic Church', 'St. James Catholic Church', 'St. Marks Catholic Church', 'Father James M. Cleary', 'John Mills Van Osdel', 'Cream City Brick', 'Civic Center Historic District', '10th Avenue', '58th Street', 'Downtown Kenosha Catholic Food Pantry', 'Irish Heritage', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-11-19T15:50:00Z'
  },
  {
    id: 'kenosha-23',
    type: 'field-journal',
    title: 'The Apis Hotel & Restaurant (Isermann Building)',
    address: '614 56th Street, Kenosha, WI 53140',
    lat: 42.5852200,
    lng: -87.8193723,
    edition: 'No. 23',
    editionNum: 23,
    imageUrl: './assets/Todd Burleson - 23.jpeg',
    summary: 'Opened in 1914 at 614 56th Street as Isermann Brothers Clothiers with a Chicago School mezzanine and basement bowling alley, and later home to Furr by Us, it was restored by Paul Campagna as The Apis Hotel & Restaurant.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-23-apis-hotel-and?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1914',
    artist: 'Todd Burleson',
    tags: ['The Apis Hotel & Restaurant', 'Apis Hotel & Restaurant', 'Isermann Building', 'Isermann Brothers Clothiers', 'National Bowling Alley', 'Furr by Us', 'Mary Kipp', 'Paul Campagna', 'Chicago School Architecture', '56th Street', 'Market Street', 'Downtown', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-11-24T04:00:00Z'
  },
  {
    id: 'kenosha-24',
    type: 'field-journal',
    title: 'Rhode Center for the Arts (Gateway Theatre)',
    address: '514 56th Street, Kenosha, WI 53140',
    lat: 42.5853500,
    lng: -87.8180965,
    edition: 'No. 24',
    editionNum: 24,
    imageUrl: './assets/Todd Burleson - 24.jpeg',
    summary: 'Opened in 1927 at 514 56th Street as Rapp & Rapp’s 1,800-seat Gateway Theatre on the site of Peter Rhode’s 1891 Opera House, this Spanish-tiled stage hosted a 1939 Wizard of Oz preview and lives on with the Lakeside Players.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-24-the-rhode-center?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1927',
    artist: 'Todd Burleson',
    tags: ['Rhode Center for the Arts', 'The Rhode Center for the Arts', 'Rhode Opera House', 'Gateway Theatre', 'Lake Theatre', 'Lakeside Players', 'Peter Rhode Sr.', 'Rapp & Rapp', 'Judy Rossow', 'Pollard Gallery', 'The Wizard of Oz', '56th Street', 'Historic Theater', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-11-26T01:35:00Z'
  },
  {
    id: 'kenosha-25',
    type: 'field-journal',
    title: 'Kenosha Alano Club (Former VFW Club #1865)',
    address: '630 56th Street, Kenosha, WI 53140',
    lat: 42.5851753,
    lng: -87.8198311,
    edition: 'No. 25',
    editionNum: 25,
    imageUrl: './assets/Todd Burleson - 25.jpeg',
    summary: 'Standing at 630 56th Street with glazed terra cotta, carved lyre reliefs, and an inlaid VFW mosaic threshold, this postwar home of VFW Junker-Ball Post 1865 has served since 1961 as the open-door Kenosha Alano Club.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-25-the-alano-clubformer?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1945',
    artist: 'Todd Burleson',
    tags: ['Kenosha Alano Club', 'The Alano Club', 'VFW Club #1865', 'VFW Junker-Ball Post 1865', 'Cpl. Arthur Christian Junker', 'Cpl. William Ball', 'Morton Johnson', 'Dale Block', '56th Street', '7th Avenue', 'Terra Cotta Architecture', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-11-30T22:42:00Z'
  },
  {
    id: 'kenosha-26',
    type: 'field-journal',
    title: 'Former Kenosha Eagles Club / Marina Shores',
    address: '302 58th Street, Kenosha, WI 53140',
    lat: 42.5839180,
    lng: -87.8150874,
    edition: 'No. 26',
    editionNum: 26,
    imageUrl: './assets/Todd Burleson - 26.jpeg',
    summary: 'Built in 1915 for Kenosha Aerie 1055 and wrapped in a Mediterranean Revival shell by architect Joseph Lindl in 1929, this lakefront landmark hosted polka dances, Golden Gloves bouts, the 1959 Winter Dance Party with Buddy Holly, and 35 years as Marina Shores.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-26-the-former-kenosha?r=4abqy&utm_campaign=post&utm_medium=web&showWelcomeOnShare=true',
    year: '1929',
    artist: 'Todd Burleson',
    tags: ['Former Kenosha Eagles Club', 'Kenosha Eagles Club', 'Marina Shores', 'Kenosha Aerie 1055', 'Fraternal Order of Eagles', 'Joseph Lindl', 'Mediterranean Revival', 'Winter Dance Party', 'Buddy Holly', 'Ritchie Valens', 'The Big Bopper', 'Tony Szikil', 'Golden Gloves', '58th Street', '3rd Avenue', 'Southport Marina', 'Historic Architecture', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-12-08T16:15:00Z'
  },
  {
    id: 'kenosha-27',
    type: 'field-journal',
    title: 'The Kenosha Theater',
    address: '5919 6th Avenue, Kenosha, WI 53140',
    lat: 42.5820240,
    lng: -87.8177560,
    edition: 'No. 27',
    editionNum: 27,
    imageUrl: './assets/Todd Burleson - 27.jpeg',
    summary: 'Opened September 1, 1927 by Universal Pictures co-founder Carl Laemmle and designed by architect Larry P. Larsen in the Spanish atmospheric style, this 2,400-seat movie palace featured a constellation-lit dome and Wurlitzer pipe organ—later shuttered under a 30-year deed restriction in 1963 and kept standing for over four decades by the Baas family.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-27-the-kenosha-theater',
    year: '1927',
    artist: 'Todd Burleson',
    tags: ['The Kenosha Theater', 'Kenosha Theatre', '5919 6th Avenue', '6th Avenue', 'Carl Laemmle', 'Universal Pictures', 'Larry P. Larsen', 'Spanish Revival', 'Atmospheric Theater', 'Movie Palace', 'Wurlitzer Pipe Organ', 'Baas Family', 'Historic Architecture', 'Downtown', 'Theater & Entertainment', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-12-15T23:20:00Z'
  },
  {
    id: 'kenosha-28',
    type: 'field-journal',
    title: 'Forward Together Mural',
    address: '630 56th Street (West Wall), Kenosha, WI 53140',
    lat: 42.5851850,
    lng: -87.8199800,
    edition: 'No. 28',
    editionNum: 28,
    imageUrl: './assets/Todd Burleson - 28.jpeg',
    summary: 'Painted across the west brick wall of 630 56th Street in August 2025 by Algoma studio Yonder (Don Krumpos and Erin LaBonte), David Carpenter, and ten Kenosha scholarship painters, this civic mural carries the eye from Potawatomi portraits and a downtown streetcar east to Lady Wisconsin gazing over Lake Michigan.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-26-forward-together',
    year: '2025',
    artist: 'Yonder (Don Krumpos & Erin LaBonte), David Carpenter & Local Scholarship Painters',
    tags: ['Forward Together', 'Forward Together Mural', '630 56th Street', '56th Street', 'Yonder', 'Don Krumpos', 'Erin LaBonte', 'David Carpenter', 'Kenosha Murals Project', 'Kenosha Creative Space', 'Kenosha Community Foundation', 'Karrick Apartments', 'Lady Wisconsin', 'Potawatomi', 'Mural', 'Public Art', 'Downtown', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-12-16T08:30:00Z'
  },
  {
    id: 'kenosha-29',
    type: 'field-journal',
    title: 'The Historic 625 Building',
    address: '625 57th Street, Kenosha, WI 53140',
    lat: 42.5840000,
    lng: -87.8186800,
    edition: 'No. 29',
    editionNum: 29,
    imageUrl: './assets/Todd Burleson - 29.jpeg',
    summary: 'Opened in March 1928 by Chicago architects Childs & Smith for the United States National Bank, this eight-story flat-iron skyscraper hides a 24-ton basement bank vault, Antony DiLorenzo\'s hand-restored horsehair plaster ceiling, Frank Colicki\'s 1966 Unity mural, 35 years of WLIP 1050 AM radio history, and today\'s grand event hall The Marianne.',
    link: 'https://whereimaginationtakesflight.substack.com/p/field-journal-no-29-the-historic',
    year: '1928',
    artist: 'Todd Burleson',
    tags: ['The Historic 625 Building', 'Historic 625 Building', '625 57th Street', '57th Street', '6th Avenue', 'United States National Bank', 'Kenosha National Bank', '1st Bank Southeast', 'Childs & Smith', 'Antony DiLorenzo', 'Frank Colicki', 'Unity Mural', 'WLIP 1050 AM', 'Bill Lipman', 'The Marianne', 'The Vault', 'Tom and Julie Kook', 'Skyscraper', 'Historic Architecture', 'Downtown', 'Adaptive Reuse', 'Kenosha History'],
    isDefault: true,
    dateAdded: '2026-12-19T20:42:00Z'
  },
  {
    id: 'waypoint-blak-coffee',
    type: 'waypoint',
    trackingCode: 'WP01',
    title: 'BLAK Coffee Kenosha',
    address: '5615 7th Avenue, Kenosha, WI 53140',
    lat: 42.5842833,
    lng: -87.8194348,
    edition: '',
    editionNum: null,
    imageUrl: './assets/Todd Burleson - WP01.jpeg',
    summary: 'WAYPOINT: BLAK Coffee Kenosha (5615 7th Avenue)\nJust south of 56th Street, DeShaun Foster runs BLAK Coffee in the storefront where Blue House Books got its start beside Kenosha Creative Space. Built with help from 265 local $5 donors, the shop mixes a bold coffee-toned mural and family-named drinks with real neighborhood care, including nearly 75 Thanksgiving meal kits for Kenosha school families.',
    link: 'https://whereimaginationtakesflight.substack.com/p/waypoint-blak-coffee-kenosha?r=4abqy&utm_campaign=post-expanded-share&utm_medium=web',
    year: '',
    artist: 'Todd Burleson',
    tags: ['BLAK Coffee Kenosha', 'BLAK Coffee', 'DeShaun Foster', '5615 7th Avenue', '7th Avenue', 'Kenosha Creative Space', 'Blue House Books', 'Mahone Foundation', 'Coffee Shop', 'Downtown', 'Waypoint', 'WP01', 'Kenosha Community'],
    isDefault: true,
    dateAdded: '2026-12-09T22:35:00Z'
  }
];

class MarkerStore {
  constructor() {
    this.markers = DEFAULT_MARKERS.map(m => normalizeMarkerRecord(m, false));
    // Immediately load locally saved planned pins from localStorage
    this.plannedMarkers = this.loadLocalPlanned().map(m => normalizeMarkerRecord(m, true));
    this.listeners = [];
    try {
      localStorage.removeItem('wpa_custom_live_coordinates');
    } catch (e) {}
  }

  updateMarkerCoordinates(id, lat, lng) {
    const idx = this.markers.findIndex(m => m.id === id);
    if (idx !== -1) {
      this.markers[idx] = {
        ...this.markers[idx],
        lat: parseFloat(lat),
        lng: parseFloat(lng)
      };
      this.notify();
      return this.markers[idx];
    }
    return null;
  }

  setPlannedMarkers(list) {
    const deletedIds = this.loadDeletedPlannedIds();
    const localStored = this.loadLocalPlanned().map(m => normalizeMarkerRecord(m, true));
    const localMap = new Map(localStored.map(item => [item.id, item]));
    
    // Published IDs / numbered Field Journal editions to prevent duplicate draft pins if published
    const publishedEditions = new Set(
      this.markers
        .filter(m => !isWaypointEntry(m))
        .map(m => (m.edition || '').toLowerCase().replace(/\s+/g, ''))
        .filter(Boolean)
    );
    const publishedIds = new Set(this.markers.map(m => m.id));

    const combined = [];
    const seenIds = new Set();

    const isItemAlreadyPublished = (item) => {
      if (publishedIds.has(item.id)) return true;
      if (isWaypointEntry(item)) return false;
      const itemEditionClean = (item.plannedEdition || item.edition || '').toLowerCase().replace(/\s+/g, '');
      return Boolean(itemEditionClean && publishedEditions.has(itemEditionClean));
    };

    if (Array.isArray(list)) {
      for (const rawItem of list) {
        const item = normalizeMarkerRecord(rawItem, true);
        if (!deletedIds.has(item.id) && !isItemAlreadyPublished(item)) {
          const localItem = localMap.get(item.id) || {};
          const merged = normalizeMarkerRecord({
            ...localItem,
            ...item,
            imageUrl: item.imageUrl || localItem.imageUrl || '',
            lat: parseFloat(localItem.lat ?? item.lat),
            lng: parseFloat(localItem.lng ?? item.lng)
          }, true);
          combined.push(merged);
          seenIds.add(merged.id);
        }
      }
    }

    for (const item of localStored) {
      if (!seenIds.has(item.id) && !deletedIds.has(item.id) && !isItemAlreadyPublished(item)) {
        combined.push(item);
        seenIds.add(item.id);
      }
    }

    this.plannedMarkers = combined;
    this.saveLocalPlanned();
    this.notify();
  }

  exportPlannedMarkersJSON() {
    return JSON.stringify(this.plannedMarkers, null, 2);
  }

  exportPlannedMarkersFileContent() {
    return `/**\n * PRIVATE LOCAL-ONLY CURATOR PLANNING LAYER\n * This file is git-ignored and NEVER pushed to GitHub.\n * Total Draft Pins: ${this.plannedMarkers.length}\n * Generated: ${new Date().toLocaleString()}\n */\n\nexport const PLANNED_MARKERS = ${JSON.stringify(this.plannedMarkers, null, 2)};\n`;
  }

  importPlannedMarkers(data) {
    let list = data;
    if (typeof data === 'string') {
      try {
        // Handle JS export syntax if pasted with 'export const PLANNED_MARKERS = ...'
        let clean = data.trim();
        if (clean.includes('=')) {
          clean = clean.split('=').slice(1).join('=').trim().replace(/;$/, '');
        }
        list = JSON.parse(clean);
      } catch (e) {
        return { success: false, error: 'Invalid JSON/Code format.' };
      }
    }

    if (!Array.isArray(list)) {
      return { success: false, error: 'Data must be an array of markers.' };
    }

    const current = this.loadLocalPlanned().map(m => normalizeMarkerRecord(m, true));
    const map = new Map(current.map(m => [m.id, m]));
    let importedCount = 0;

    list.forEach(m => {
      if (m && (m.id || m.title)) {
        const id = m.id || `plan-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
        map.set(id, normalizeMarkerRecord({
          ...m,
          id,
          lat: parseFloat(m.lat),
          lng: parseFloat(m.lng)
        }, true));
        importedCount++;
      }
    });

    this.plannedMarkers = Array.from(map.values());
    this.saveLocalPlanned();
    this.notify();
    return { success: true, count: importedCount, total: this.plannedMarkers.length };
  }

  addPlannedMarker(plannedData) {
    const type = normalizeEntryType(plannedData);
    const id = plannedData.id || `${type === ENTRY_TYPES.WAYPOINT ? 'plan-wp' : 'plan'}-${Date.now()}`;
    const newPlanned = normalizeMarkerRecord({
      ...plannedData,
      id,
      type,
      plannedEdition: type === ENTRY_TYPES.WAYPOINT ? '' : (plannedData.plannedEdition || 'Draft'),
      trackingCode: (plannedData.trackingCode || '').trim(),
      status: plannedData.status || 'Researching',
      lat: parseFloat(plannedData.lat),
      lng: parseFloat(plannedData.lng),
      dateAdded: new Date().toISOString()
    }, true);

    this.plannedMarkers.push(newPlanned);
    this.saveLocalPlanned();
    this.notify();
    return newPlanned;
  }

  updatePlannedMarker(id, updatedData) {
    const idx = this.plannedMarkers.findIndex(m => m.id === id);
    if (idx !== -1) {
      const existing = this.plannedMarkers[idx];
      const type = normalizeEntryType(updatedData.type ?? existing.type);
      this.plannedMarkers[idx] = normalizeMarkerRecord({
        ...existing,
        ...updatedData,
        type,
        plannedEdition: type === ENTRY_TYPES.WAYPOINT ? '' : (updatedData.plannedEdition ?? existing.plannedEdition ?? 'Draft'),
        trackingCode: updatedData.trackingCode !== undefined ? String(updatedData.trackingCode).trim() : (existing.trackingCode || ''),
        lat: parseFloat(updatedData.lat ?? existing.lat),
        lng: parseFloat(updatedData.lng ?? existing.lng)
      }, true);
      this.saveLocalPlanned();
      this.notify();
      return this.plannedMarkers[idx];
    }
    return null;
  }

  deletePlannedMarker(id) {
    const deletedIds = this.loadDeletedPlannedIds();
    deletedIds.add(id);
    this.saveDeletedPlannedIds(deletedIds);

    this.plannedMarkers = this.plannedMarkers.filter(m => m.id !== id);
    this.saveLocalPlanned();
    this.notify();
    return true;
  }

  saveLocalPlanned() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('wpa_local_planned_markers', JSON.stringify(this.plannedMarkers));
      }
    } catch (e) {
      console.warn('Could not save planned markers to localStorage', e);
    }
  }

  loadLocalPlanned() {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('wpa_local_planned_markers');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        }
      }
    } catch (e) {
      console.warn('Could not load planned markers from localStorage', e);
    }
    return [];
  }

  loadDeletedPlannedIds() {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('wpa_deleted_planned_ids');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            return new Set(parsed);
          }
        }
      }
    } catch (e) {}
    return new Set();
  }

  saveDeletedPlannedIds(setObj) {
    try {
      localStorage.setItem('wpa_deleted_planned_ids', JSON.stringify([...setObj]));
    } catch (e) {}
  }

  _filterByType(list, typeFilter = 'all') {
    if (!typeFilter || typeFilter === 'all') return list;
    const normalizedFilter = normalizeEntryType(typeFilter);
    return list.filter(m => normalizeEntryType(m) === normalizedFilter);
  }

  _sortMarkers(list) {
    return [...list].sort((a, b) => {
      const aIsWp = isWaypointEntry(a);
      const bIsWp = isWaypointEntry(b);
      if (aIsWp !== bIsWp) {
        return aIsWp ? 1 : -1;
      }
      if (!aIsWp && !bIsWp) {
        const numA = typeof a.editionNum === 'number' ? a.editionNum : 999;
        const numB = typeof b.editionNum === 'number' ? b.editionNum : 999;
        if (numA !== numB) return numA - numB;
      }
      const dateA = a.dateAdded ? Date.parse(a.dateAdded) : 0;
      const dateB = b.dateAdded ? Date.parse(b.dateAdded) : 0;
      if (dateA !== dateB) return dateA - dateB;
      return (a.title || '').localeCompare(b.title || '');
    });
  }

  getAll(includePlanned = false, typeFilter = 'all') {
    const list = includePlanned ? [...this.markers, ...this.plannedMarkers] : [...this.markers];
    return this._sortMarkers(this._filterByType(list, typeFilter));
  }

  getPublished(typeFilter = 'all') {
    return this._sortMarkers(this._filterByType(this.markers, typeFilter));
  }

  getDefault(typeFilter = 'all') {
    return this.getPublished(typeFilter);
  }

  getPlanned(typeFilter = 'all') {
    return this._filterByType([...this.plannedMarkers], typeFilter);
  }

  getCounts(includePlanned = false) {
    const list = includePlanned ? [...this.markers, ...this.plannedMarkers] : [...this.markers];
    let fieldJournals = 0;
    let waypoints = 0;
    list.forEach(m => {
      if (isWaypointEntry(m)) {
        waypoints++;
      } else {
        fieldJournals++;
      }
    });
    return {
      all: list.length,
      fieldJournals,
      waypoints
    };
  }

  getById(id) {
    return this.markers.find(m => m.id === id) || this.plannedMarkers.find(m => m.id === id) || null;
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    const all = this.getAll();
    this.listeners.forEach(fn => fn(all));
  }
}

export const markerStore = new MarkerStore();

