/**
 * Greetings From Kenosha — Custom 1930s WPA Vector Map Style (MapLibre GL / OpenFreeMap)
 * Palette derived directly from the Greetings From Kenosha design system & "The Colors of Kenosha":
 *   Cream City Paper (#F4EFE6), Lake Michigan Teal (#7CA4AA), WPA Sage Parks (#C3D3BC),
 *   Ochre Gold Arteries (#E5BF78), Ink Navy Typography (#1D2D44), and Crisp Charcoal Rail.
 */

export const WPA_PALETTE = {
  // Land & Surfaces (Cream City Parchment)
  landBg:          '#F4EFE6',
  landUrban:       '#EFE8DC',
  landCivic:       '#EAE2D4',
  landCemetery:    '#DFE4D8',
  sandBeach:       '#E9DEC5',

  // Parks & Nature (WPA Sage / Verdigris)
  parkFill:        '#C3D3BC',
  parkOutline:     '#8BA787',
  woodFill:        '#B1C6A9',
  grassFill:       '#CDDDC6',
  wetlandFill:     '#B6CBC3',

  // Lake Michigan & Waterways (WPA Lake Teal)
  waterFill:       '#7DA6AC',
  waterOutline:    '#57848B',
  waterwayLine:    '#749EA4',

  // Architecture (Cream City Brick & Limestone Footprints)
  buildingFill:    '#E6DDD0',
  buildingOutline: '#CFC2AD',

  // Roads & Transit (Voyager-sharp clarity in Project Colors)
  minorRoad:       '#FDFBF7',
  minorCasing:     '#C8BCA8',
  serviceRoad:     '#F9F6F0',
  serviceCasing:   '#D6CBB8',
  secondaryRoad:   '#F2E0B8',
  secondaryCasing: '#C5A66E',
  primaryRoad:     '#E5BE75',
  primaryCasing:   '#B68947',
  motorwayRoad:    '#DCA062',
  motorwayCasing:  '#A66B3A',
  pathLine:        '#9B9283',
  railLine:        '#58636E',
  railHatch:       '#F4EFE6',

  // Typography (Deep WPA Ink Navy & Lake Teal)
  labelInk:        '#1D2D44',
  labelStreet:     '#32404F',
  labelPark:       '#34523A',
  labelWater:      '#1A484F',
  labelHalo:       'rgba(251, 248, 241, 0.94)',
  waterHalo:       'rgba(186, 214, 218, 0.78)',
  boundaryLine:    '#8B7F70'
};

const NAME_EXPR = [
  'coalesce',
  ['get', 'name_en'],
  ['get', 'name:latin'],
  ['get', 'name']
];

export const WPA_VECTOR_STYLE = {
  version: 8,
  name: 'Greetings From Kenosha — 1930s WPA Vector',
  sources: {
    openmaptiles: {
      type: 'vector',
      url: 'https://tiles.openfreemap.org/planet'
    }
  },
  sprite: 'https://tiles.openfreemap.org/sprites/ofm_f384/ofm',
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  layers: [
    // 1. Cream City Paper Background
    {
      id: 'wpa-background',
      type: 'background',
      paint: {
        'background-color': WPA_PALETTE.landBg
      }
    },

    // 2. Subtle Landuse & Landcover
    {
      id: 'wpa-landuse-residential',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'landuse',
      filter: ['==', ['get', 'class'], 'residential'],
      paint: {
        'fill-color': WPA_PALETTE.landUrban,
        'fill-opacity': ['interpolate', ['linear'], ['zoom'], 10, 0.5, 14, 0.45]
      }
    },
    {
      id: 'wpa-landuse-civic',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'landuse',
      filter: ['match', ['get', 'class'], ['school', 'hospital', 'university', 'college'], true, false],
      paint: {
        'fill-color': WPA_PALETTE.landCivic,
        'fill-opacity': 0.75
      }
    },
    {
      id: 'wpa-landuse-cemetery',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'landuse',
      filter: ['==', ['get', 'class'], 'cemetery'],
      paint: {
        'fill-color': WPA_PALETTE.landCemetery
      }
    },
    {
      id: 'wpa-landcover-grass',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'grass'],
      paint: {
        'fill-antialias': false,
        'fill-color': WPA_PALETTE.grassFill,
        'fill-opacity': 0.55
      }
    },
    {
      id: 'wpa-landcover-wood',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'wood'],
      paint: {
        'fill-antialias': false,
        'fill-color': WPA_PALETTE.woodFill,
        'fill-opacity': 0.55
      }
    },
    {
      id: 'wpa-landcover-wetland',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'wetland'],
      paint: {
        'fill-color': WPA_PALETTE.wetlandFill,
        'fill-opacity': 0.6
      }
    },
    {
      id: 'wpa-park-fill',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'park',
      filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false],
      paint: {
        'fill-color': WPA_PALETTE.parkFill,
        'fill-opacity': 0.82
      }
    },
    {
      id: 'wpa-park-outline',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'park',
      filter: ['match', ['geometry-type'], ['Polygon', 'MultiPolygon'], true, false],
      paint: {
        'line-color': WPA_PALETTE.parkOutline,
        'line-width': ['interpolate', ['linear'], ['zoom'], 11, 0.6, 15, 1.2],
        'line-opacity': 0.85
      }
    },
    {
      id: 'wpa-landuse-pitch',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'landuse',
      filter: ['match', ['get', 'class'], ['pitch', 'stadium', 'playground'], true, false],
      paint: {
        'fill-color': WPA_PALETTE.grassFill,
        'fill-outline-color': WPA_PALETTE.parkOutline,
        'fill-opacity': 0.7
      }
    },
    {
      id: 'wpa-landcover-sand',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'landcover',
      filter: ['==', ['get', 'class'], 'sand'],
      paint: {
        'fill-color': WPA_PALETTE.sandBeach
      }
    },

    // 3. Lake Michigan, Harbor & Pike Creek Waterways
    {
      id: 'wpa-waterway',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'waterway',
      filter: ['!=', ['get', 'brunnel'], 'tunnel'],
      layout: {
        'line-cap': 'round',
        'line-join': 'round'
      },
      paint: {
        'line-color': WPA_PALETTE.waterwayLine,
        'line-width': ['interpolate', ['exponential', 1.2], ['zoom'], 10, 0.8, 16, 4]
      }
    },
    {
      id: 'wpa-water',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'water',
      filter: ['!=', ['get', 'brunnel'], 'tunnel'],
      paint: {
        'fill-color': WPA_PALETTE.waterFill
      }
    },
    {
      id: 'wpa-water-shoreline',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'water',
      filter: ['!=', ['get', 'brunnel'], 'tunnel'],
      paint: {
        'line-color': WPA_PALETTE.waterOutline,
        'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.6, 15, 1.3],
        'line-opacity': 0.65
      }
    },

    // 4. Architectural Building Footprints (Crisp 2D across all downtown zooms)
    {
      id: 'wpa-buildings',
      type: 'fill',
      source: 'openmaptiles',
      'source-layer': 'building',
      minzoom: 12.5,
      paint: {
        'fill-color': WPA_PALETTE.buildingFill,
        'fill-outline-color': WPA_PALETTE.buildingOutline,
        'fill-opacity': ['interpolate', ['linear'], ['zoom'], 12.5, 0, 13.2, 0.85, 15, 0.95]
      }
    },

    // 5. Paths, Lakefront Walkways & Railroads
    {
      id: 'wpa-paths',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 13,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'class'], ['path', 'pedestrian', 'track'], true, false]
      ],
      layout: {
        'line-cap': 'round',
        'line-join': 'round'
      },
      paint: {
        'line-color': WPA_PALETTE.pathLine,
        'line-dasharray': [2, 2],
        'line-width': ['interpolate', ['linear'], ['zoom'], 13, 0.8, 16, 1.8],
        'line-opacity': 0.75
      }
    },
    {
      id: 'wpa-rail',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 10,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'class'], ['rail', 'transit'], true, false],
        ['!=', ['get', 'brunnel'], 'tunnel']
      ],
      paint: {
        'line-color': WPA_PALETTE.railLine,
        'line-width': ['interpolate', ['linear'], ['zoom'], 10, 0.9, 15, 2.2]
      }
    },
    {
      id: 'wpa-rail-hatching',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 12,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'class'], ['rail', 'transit'], true, false],
        ['!=', ['get', 'brunnel'], 'tunnel']
      ],
      paint: {
        'line-color': WPA_PALETTE.railHatch,
        'line-dasharray': [0.5, 4],
        'line-width': ['interpolate', ['linear'], ['zoom'], 12, 1.4, 15, 3]
      }
    },

    // 6. Road Casings (Crisp Voyager-level edge separation)
    {
      id: 'wpa-road-service-casing',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 13.5,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['==', ['get', 'class'], 'service']
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.serviceCasing,
        'line-width': ['interpolate', ['exponential', 1.2], ['zoom'], 13.5, 1.5, 17, 6]
      }
    },
    {
      id: 'wpa-road-minor-casing',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 11.5,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['==', ['get', 'class'], 'minor']
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.minorCasing,
        'line-width': ['interpolate', ['exponential', 1.25], ['zoom'], 11.5, 1.1, 13, 2.8, 15, 6.5, 18, 16]
      }
    },
    {
      id: 'wpa-road-secondary-casing',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 9,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'class'], ['secondary', 'tertiary'], true, false]
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.secondaryCasing,
        'line-width': ['interpolate', ['exponential', 1.25], ['zoom'], 9, 1.2, 13, 4.8, 15, 9, 18, 18]
      }
    },
    {
      id: 'wpa-road-primary-casing',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 8,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'class'], ['primary', 'trunk'], true, false]
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.primaryCasing,
        'line-width': ['interpolate', ['exponential', 1.25], ['zoom'], 8, 1.5, 13, 6.2, 15, 11, 18, 22]
      }
    },
    {
      id: 'wpa-road-motorway-casing',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 6,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['==', ['get', 'class'], 'motorway']
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.motorwayCasing,
        'line-width': ['interpolate', ['exponential', 1.25], ['zoom'], 6, 1.2, 13, 7, 16, 15, 18, 24]
      }
    },

    // 7. Road Fills
    {
      id: 'wpa-road-service',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 13.5,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['==', ['get', 'class'], 'service']
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.serviceRoad,
        'line-width': ['interpolate', ['exponential', 1.2], ['zoom'], 13.5, 0.8, 17, 4.4]
      }
    },
    {
      id: 'wpa-road-minor',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 11.5,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['==', ['get', 'class'], 'minor']
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.minorRoad,
        'line-width': ['interpolate', ['exponential', 1.25], ['zoom'], 11.5, 0.5, 13, 1.8, 15, 4.8, 18, 13.5]
      }
    },
    {
      id: 'wpa-road-secondary',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 9,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'class'], ['secondary', 'tertiary'], true, false]
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.secondaryRoad,
        'line-width': ['interpolate', ['exponential', 1.25], ['zoom'], 9, 0.6, 13, 3.2, 15, 6.8, 18, 15]
      }
    },
    {
      id: 'wpa-road-primary',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 8,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'class'], ['primary', 'trunk'], true, false]
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.primaryRoad,
        'line-width': ['interpolate', ['exponential', 1.25], ['zoom'], 8, 0.8, 13, 4.4, 15, 8.6, 18, 18.5]
      }
    },
    {
      id: 'wpa-road-motorway',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'transportation',
      minzoom: 6,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['==', ['get', 'class'], 'motorway']
      ],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': WPA_PALETTE.motorwayRoad,
        'line-width': ['interpolate', ['exponential', 1.25], ['zoom'], 6, 0.7, 13, 5, 16, 12, 18, 20.5]
      }
    },

    // 8. Administrative Boundaries (Subtle dashed archival line)
    {
      id: 'wpa-boundary',
      type: 'line',
      source: 'openmaptiles',
      'source-layer': 'boundary',
      filter: ['<=', ['get', 'admin_level'], 4],
      paint: {
        'line-color': WPA_PALETTE.boundaryLine,
        'line-dasharray': [3, 2],
        'line-width': 1,
        'line-opacity': 0.5
      }
    },

    // 9. Crisp Labels — Water, Parks, Streets, Shields & Place Names
    {
      id: 'wpa-water-label-point',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'water_name',
      filter: ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false],
      layout: {
        'text-field': NAME_EXPR,
        'text-font': ['Noto Sans Italic'],
        'text-letter-spacing': 0.18,
        'text-max-width': 7,
        'text-size': ['interpolate', ['linear'], ['zoom'], 10, 12, 14, 15]
      },
      paint: {
        'text-color': WPA_PALETTE.labelWater,
        'text-halo-color': WPA_PALETTE.waterHalo,
        'text-halo-width': 1.5
      }
    },
    {
      id: 'wpa-waterway-label',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'waterway',
      minzoom: 12.5,
      filter: ['has', 'name'],
      layout: {
        'symbol-placement': 'line',
        'text-field': NAME_EXPR,
        'text-font': ['Noto Sans Italic'],
        'text-letter-spacing': 0.12,
        'text-size': 11
      },
      paint: {
        'text-color': WPA_PALETTE.labelWater,
        'text-halo-color': WPA_PALETTE.waterHalo,
        'text-halo-width': 1.2
      }
    },
    {
      id: 'wpa-park-labels',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'poi',
      minzoom: 12.5,
      filter: [
        'all',
        ['match', ['geometry-type'], ['Point', 'MultiPoint'], true, false],
        ['match', ['get', 'class'], ['park', 'cemetery', 'harbor', 'swimming_pool'], true, false]
      ],
      layout: {
        'text-field': NAME_EXPR,
        'text-font': ['Noto Sans Italic'],
        'text-max-width': 8,
        'text-size': ['interpolate', ['linear'], ['zoom'], 12.5, 10, 15, 12]
      },
      paint: {
        'text-color': WPA_PALETTE.labelPark,
        'text-halo-color': WPA_PALETTE.labelHalo,
        'text-halo-width': 1.4
      }
    },
    {
      id: 'wpa-road-label-minor',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'transportation_name',
      minzoom: 12.5,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'class'], ['minor', 'service'], true, false]
      ],
      layout: {
        'symbol-placement': 'line',
        'symbol-spacing': 260,
        'text-field': NAME_EXPR,
        'text-font': ['Noto Sans Regular'],
        'text-rotation-alignment': 'map',
        'text-size': ['interpolate', ['linear'], ['zoom'], 12.5, 10, 14, 11.5, 16, 13]
      },
      paint: {
        'text-color': WPA_PALETTE.labelStreet,
        'text-halo-color': WPA_PALETTE.labelHalo,
        'text-halo-width': 1.5
      }
    },
    {
      id: 'wpa-road-label-major',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'transportation_name',
      minzoom: 11,
      filter: [
        'all',
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'class'], ['primary', 'secondary', 'tertiary', 'trunk'], true, false]
      ],
      layout: {
        'symbol-placement': 'line',
        'symbol-spacing': 280,
        'text-field': NAME_EXPR,
        'text-font': ['Noto Sans Bold'],
        'text-rotation-alignment': 'map',
        'text-size': ['interpolate', ['linear'], ['zoom'], 11, 10.5, 14, 12.5, 16, 14]
      },
      paint: {
        'text-color': WPA_PALETTE.labelInk,
        'text-halo-color': WPA_PALETTE.labelHalo,
        'text-halo-width': 1.7
      }
    },
    {
      id: 'wpa-road-shield-us',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'transportation_name',
      minzoom: 10,
      filter: [
        'all',
        ['<=', ['get', 'ref_length'], 6],
        ['match', ['geometry-type'], ['LineString', 'MultiLineString'], true, false],
        ['match', ['get', 'network'], ['us-highway', 'us-state'], true, false]
      ],
      layout: {
        'icon-image': ['concat', ['get', 'network'], '_', ['get', 'ref_length']],
        'icon-rotation-alignment': 'viewport',
        'icon-size': 0.95,
        'symbol-placement': ['step', ['zoom'], 'point', 11, 'line'],
        'symbol-spacing': 260,
        'text-field': ['to-string', ['get', 'ref']],
        'text-font': ['Noto Sans Bold'],
        'text-rotation-alignment': 'viewport',
        'text-size': 9.5
      },
      paint: {
        'text-color': WPA_PALETTE.labelInk
      }
    },
    {
      id: 'wpa-label-neighborhood',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'place',
      minzoom: 11,
      filter: ['match', ['get', 'class'], ['suburb', 'neighbourhood', 'quarter'], true, false],
      layout: {
        'text-field': NAME_EXPR,
        'text-font': ['Noto Sans Bold'],
        'text-letter-spacing': 0.14,
        'text-transform': 'uppercase',
        'text-max-width': 9,
        'text-size': ['interpolate', ['linear'], ['zoom'], 11, 9.5, 14, 11]
      },
      paint: {
        'text-color': WPA_PALETTE.labelStreet,
        'text-halo-color': WPA_PALETTE.labelHalo,
        'text-halo-width': 1.5,
        'text-opacity': 0.85
      }
    },
    {
      id: 'wpa-label-city',
      type: 'symbol',
      source: 'openmaptiles',
      'source-layer': 'place',
      minzoom: 6,
      maxzoom: 14.5,
      filter: ['match', ['get', 'class'], ['city', 'town'], true, false],
      layout: {
        'text-field': NAME_EXPR,
        'text-font': ['Noto Sans Bold'],
        'text-letter-spacing': 0.12,
        'text-transform': 'uppercase',
        'text-max-width': 8,
        'text-size': ['interpolate', ['linear'], ['zoom'], 8, 12, 12, 15, 14, 17]
      },
      paint: {
        'text-color': WPA_PALETTE.labelInk,
        'text-halo-color': WPA_PALETTE.labelHalo,
        'text-halo-width': 2
      }
    }
  ]
};
