/**
 * Kenosha Waterfront, Parks & WPA Landmark Boundaries (GeoJSON / Feature Layers)
 * Enhances the 1930s WPA Poster aesthetic with sage green parks and muted teal Lake Michigan waters.
 */

export const KENOSHA_BOUNDS = {
  north: 42.6088, // 35th Street
  south: 42.5745, // 65th Street
  west: -87.8310, // Sheridan Road (Hwy 32)
  east: -87.8070, // Lake Michigan Shoreline
  center: [42.5858, -87.8191],
  getLeafletBounds: () => [
    [42.5745, -87.8310], // Southwest [lat, lng]
    [42.6088, -87.8070]  // Northeast [lat, lng]
  ],
  getMaxBounds: () => [
    [42.5600, -87.8500], // Southwest padding
    [42.6250, -87.7900]  // Northeast padding
  ]
};

// Key Kenosha Downtown Parks (Sage Green WPA Style)
export const KENOSHA_PARKS_GEOJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Library Park", type: "park" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8225, 42.5815],
          [-87.8202, 42.5815],
          [-87.8202, 42.5798],
          [-87.8225, 42.5798],
          [-87.8225, 42.5815]
        ]]
      }
    },
    {
      type: "Feature",
      properties: { name: "HarborPark & Celebration Place", type: "waterfront-park" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8155, 42.5840],
          [-87.8130, 42.5840],
          [-87.8115, 42.5870],
          [-87.8140, 42.5885],
          [-87.8160, 42.5865],
          [-87.8155, 42.5840]
        ]]
      }
    },
    {
      type: "Feature",
      properties: { name: "Simmons Island Beach & Lighthouse Park", type: "park" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8145, 42.5895],
          [-87.8105, 42.5895],
          [-87.8090, 42.5975],
          [-87.8135, 42.5975],
          [-87.8145, 42.5895]
        ]]
      }
    },
    {
      type: "Feature",
      properties: { name: "Pennoyer Park (South Section)", type: "park" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8145, 42.5980],
          [-87.8095, 42.5980],
          [-87.8110, 42.6085],
          [-87.8155, 42.6085],
          [-87.8145, 42.5980]
        ]]
      }
    },
    {
      type: "Feature",
      properties: { name: "Eichelman Park", type: "park" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8175, 42.5775],
          [-87.8135, 42.5775],
          [-87.8130, 42.5745],
          [-87.8175, 42.5745],
          [-87.8175, 42.5775]
        ]]
      }
    },
    {
      type: "Feature",
      properties: { name: "Civic Center Park", type: "park" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8258, 42.5835],
          [-87.8238, 42.5835],
          [-87.8238, 42.5820],
          [-87.8258, 42.5820],
          [-87.8258, 42.5835]
        ]]
      }
    }
  ]
};

// Major Historical Grid Arterials for WPA Road overlay
export const KENOSHA_BOUNDING_LINES = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "35th Street (North Boundary)", class: "boundary" },
      geometry: {
        type: "LineString",
        coordinates: [[-87.8350, 42.6088], [-87.8080, 42.6088]]
      }
    },
    {
      type: "Feature",
      properties: { name: "65th Street (South Boundary)", class: "boundary" },
      geometry: {
        type: "LineString",
        coordinates: [[-87.8350, 42.5745], [-87.8120, 42.5745]]
      }
    },
    {
      type: "Feature",
      properties: { name: "Sheridan Road / Highway 32 (West Boundary)", class: "highway" },
      geometry: {
        type: "LineString",
        coordinates: [
          [-87.8305, 42.5740],
          [-87.8308, 42.5850],
          [-87.8310, 42.5950],
          [-87.8312, 42.6095]
        ]
      }
    },
    {
      type: "Feature",
      properties: { name: "Historic Streetcar Route (Loop)", class: "streetcar" },
      geometry: {
        type: "LineString",
        coordinates: [
          [-87.8200, 42.5840],
          [-87.8180, 42.5840],
          [-87.8180, 42.5875],
          [-87.8140, 42.5875],
          [-87.8140, 42.5850],
          [-87.8160, 42.5830],
          [-87.8200, 42.5830],
          [-87.8200, 42.5840]
        ]
      }
    }
  ]
};

// Real-world Kenosha Harbor Piers & Breakwaters (OpenStreetMap / USACE exact coordinates)
// Ensures the 1906 North Pier connects cleanly from Simmons Island out to #07 (North Pier Lighthouse)
// on vector and Voyager basemaps that omit man_made=breakwater polygons.
export const KENOSHA_HARBOR_PIERS_GEOJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: { name: "Kenosha North Pier", material: "concrete" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8124835, 42.5886721],
          [-87.8124475, 42.5886741],
          [-87.8114413, 42.5887295],
          [-87.8084826, 42.5888926],
          [-87.8084741, 42.5888096],
          [-87.8106941, 42.5886874],
          [-87.8124751, 42.5885893],
          [-87.8124761, 42.5885994],
          [-87.8124790, 42.5886275],
          [-87.8124817, 42.5886538],
          [-87.8124835, 42.5886721]
        ]]
      }
    },
    {
      type: "Feature",
      properties: { name: "North Pier Shoreline Wall", material: "rock" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8124761, 42.5885994],
          [-87.8133912, 42.5885498],
          [-87.8135094, 42.5885435],
          [-87.8134827, 42.5885643],
          [-87.8134615, 42.5885783],
          [-87.8133509, 42.5885855],
          [-87.8131940, 42.5885933],
          [-87.8130023, 42.5886000],
          [-87.8128060, 42.5886067],
          [-87.8126113, 42.5886268],
          [-87.8124790, 42.5886275],
          [-87.8124761, 42.5885994]
        ]]
      }
    },
    {
      type: "Feature",
      properties: { name: "Outer North Breakwater", material: "rock" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8079139, 42.5905687],
          [-87.8079289, 42.5905311],
          [-87.8077092, 42.5903451],
          [-87.8073946, 42.5900840],
          [-87.8067328, 42.5895673],
          [-87.8060420, 42.5890387],
          [-87.8058811, 42.5889550],
          [-87.8057818, 42.5889841],
          [-87.8057720, 42.5890531],
          [-87.8060250, 42.5892719],
          [-87.8066410, 42.5897413],
          [-87.8069511, 42.5899928],
          [-87.8073067, 42.5902643],
          [-87.8078096, 42.5906239],
          [-87.8078477, 42.5906173],
          [-87.8079139, 42.5905687]
        ]]
      }
    },
    {
      type: "Feature",
      properties: { name: "South Harbor Breakwater", material: "rock" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8078981, 42.5851388],
          [-87.8092733, 42.5851367],
          [-87.8092708, 42.5850667],
          [-87.8092731, 42.5840390],
          [-87.8092841, 42.5830425],
          [-87.8093196, 42.5827919],
          [-87.8094271, 42.5826211],
          [-87.8097094, 42.5824429],
          [-87.8099587, 42.5824096],
          [-87.8101798, 42.5823748],
          [-87.8102425, 42.5822893],
          [-87.8101459, 42.5822025],
          [-87.8096837, 42.5822595],
          [-87.8094759, 42.5823441],
          [-87.8093107, 42.5824610],
          [-87.8091841, 42.5825838],
          [-87.8090894, 42.5827850],
          [-87.8090260, 42.5838835],
          [-87.8089942, 42.5844392],
          [-87.8089718, 42.5850075],
          [-87.8089206, 42.5850358],
          [-87.8080322, 42.5850070],
          [-87.8077282, 42.5850289],
          [-87.8075864, 42.5850435],
          [-87.8075453, 42.5851064],
          [-87.8075369, 42.5854035],
          [-87.8075215, 42.5880098],
          [-87.8073890, 42.5881127],
          [-87.8076195, 42.5881041],
          [-87.8079195, 42.5880899],
          [-87.8078981, 42.5851388]
        ]]
      }
    },
    {
      type: "Feature",
      properties: { name: "South Pierhead", material: "concrete" },
      geometry: {
        type: "Polygon",
        coordinates: [[
          [-87.8079195, 42.5880899],
          [-87.8079255, 42.5881655],
          [-87.8076221, 42.5881791],
          [-87.8073951, 42.5881884],
          [-87.8073890, 42.5881127],
          [-87.8076195, 42.5881041],
          [-87.8079195, 42.5880899]
        ]]
      }
    }
  ]
};
