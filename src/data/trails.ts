export interface TrailTheme {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  accentColor: string;
  coverImage: string;
  walkingEstimate: string;
  description: string;
  stopIds: string[];
  audioGuideUrl?: string;
}

export const TRAILS: TrailTheme[] = [
  {
    id: 'simmons-island-maritime',
    title: 'Simmons Island & Maritime Heritage Loop',
    subtitle: 'Lighthouses, Cream City Brick & Lake Michigan Breeze',
    badge: 'Harbor & Island',
    accentColor: '#2B6870',
    coverImage: '/assets/Todd Burleson - 07.jpeg',
    walkingEstimate: '7 Stops • ~1.6 mi loop',
    description:
      'Cross the harbor bridge from lakeside espresso into Kenosha’s enduring maritime story—passing the active Coast Guard station, the 1866 Southport Lighthouse, Big Red on the North Pier, the 1930s WPA Beach House, and Pennoyer Park’s bandshell.',
    stopIds: [
      'kenosha-02',
      'kenosha-04',
      'kenosha-05',
      'kenosha-06',
      'kenosha-07',
      'kenosha-08',
      'kenosha-09'
    ]
  },
  {
    id: 'pearl-street-trilogy-rails',
    title: 'Pearl Street Island Trilogy & Rails Walk',
    subtitle: 'PCC Streetcars, Metra Tracks & 19th-Century Survivors',
    badge: 'Rails & Bricks',
    accentColor: '#C45934',
    coverImage: '/assets/Todd Burleson - 15.jpeg',
    walkingEstimate: '5 Stops • ~1.1 mi walk',
    description:
      'Follow the clang of streetcar bells and commuter locomotives from the 54th Street Carhouse to the quiet four-building historic island preserved behind the 1920s railroad embankment.',
    stopIds: ['kenosha-11', 'kenosha-12', 'kenosha-13', 'kenosha-14', 'kenosha-15']
  },
  {
    id: 'civic-center-stone-monuments',
    title: 'Civic Center & Stone Monuments',
    subtitle: 'Indiana Limestone, Neoclassical Columns & WPA Pride',
    badge: 'Civic Core',
    accentColor: '#1D2D44',
    coverImage: '/assets/Todd Burleson - 19.jpeg',
    walkingEstimate: '7 Stops • ~1.0 mi loop',
    description:
      'Wander Library Square and the Civic Center Historic District—a masterclass in 1900s–1930s civic ambition spanning the 1908 Post Office turned dinosaur museum, the County Courthouse, Reuther Central, the 1933 Post Office, and landmark sanctuaries.',
    stopIds: [
      'kenosha-01',
      'kenosha-16',
      'kenosha-17',
      'kenosha-18',
      'kenosha-19',
      'kenosha-21',
      'kenosha-22'
    ]
  },
  {
    id: 'downtown-56th-street-second-acts',
    title: '56th Street Arts, Clubs & Second Acts',
    subtitle: 'Murals, Movie Palaces, Fraternal Halls & Coffee Waypoints',
    badge: 'Downtown Soul',
    accentColor: '#4F6F53',
    coverImage: '/assets/Todd Burleson - 28.jpeg',
    walkingEstimate: '12 Stops • ~1.5 mi stroll',
    description:
      'Trace the heartbeat of downtown Kenosha from the Greetings from Kenosha mural and Olafson & Porter Vintage Goods down 56th Street—taking in grand adaptive-reuse hotels, historic theaters, the Forward Together wall, and BLAK Coffee.',
    stopIds: [
      'kenosha-00',
      'kenosha-03',
      'kenosha-10',
      'kenosha-20',
      'kenosha-23',
      'kenosha-24',
      'kenosha-25',
      'kenosha-26',
      'kenosha-27',
      'kenosha-28',
      'kenosha-29',
      'waypoint-blak-coffee'
    ]
  }
];
