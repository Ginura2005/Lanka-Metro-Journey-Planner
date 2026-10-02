/**
 * Lanka Metro Transit (LMT) Corridor Road Geometries
 * Provides high-density road-snapped coordinate polylines for all 7 corridors
 * adhering to Colombo's actual street grid, bypasses, flyovers, and arterial bridges.
 */

export interface CorridorRoadGeometry {
  routeId: string;
  publicCode: string;
  name: string;
  color: string;
  roadWaypoints: Array<[number, number]>;
}

// 1. CM01: Makumbura MMC -> High Level Rd (A4) -> Kottawa -> Maharagama -> Nugegoda -> Baseline/Havelock -> Borella -> D.R. Wijewardena -> Fort / Pettah
export const CM01_ROAD_WAYPOINTS: Array<[number, number]> = [
  [6.8407, 79.9967], // Makumbura MMC Hub
  [6.8415, 79.9885], // Kottawa Bypass entry
  [6.8428, 79.9782], // Kottawa expressway flyover
  [6.8436, 79.9656], // Kottawa Town Junction
  [6.8452, 79.9598], // Palam Thuna Junction
  [6.8471, 79.9548], // Pannipitiya Flyover
  [6.8485, 79.9452], // Maharagama East
  [6.8504, 79.9278], // Maharagama Clock Tower
  [6.8564, 79.9145], // Navinna / Arpico
  [6.8612, 79.9045], // Delkanda Junction
  [6.8675, 79.9002], // Nugegoda Flyover approach
  [6.8724, 79.8974], // Nugegoda Supermarket / St. John's
  [6.8778, 79.8912], // High Level Rd / Pagoda
  [6.8821, 79.8824], // Kirulapone Junction / Baseline entry
  [6.8885, 79.8785], // Thimbirigasyaya Rd entry
  [6.8965, 79.8742], // Havelock / Torrington Junction
  [6.9038, 79.8715], // Independence Avenue / Arcade
  [6.9095, 79.8784], // Castle Street Hospital / Welikada
  [6.9147, 79.8850], // Borella Junction / YMBA
  [6.9195, 79.8752], // Ward Place / Maradana link
  [6.9254, 79.8685], // Maradana Railway Station
  [6.9284, 79.8612], // Technical College Junction
  [6.9312, 79.8512], // D.R. Wijewardena Mawatha
  [6.9332, 79.8465], // Olcott Mawatha / Pettah Central
  [6.9344, 79.8438], // Colombo Fort Railway Station
];

// 2. CM02: Millennium City / Athurugiriya -> Malabe -> Battaramulla -> Rajagiriya -> Borella -> Town Hall -> Fort
export const CM02_ROAD_WAYPOINTS: Array<[number, number]> = [
  [6.8712, 79.9882], // Millennium City Gate
  [6.8785, 79.9821], // Athurugiriya Clock Tower
  [6.8874, 79.9745], // Hokandara / Arangala Rd
  [6.8967, 79.9682], // Arangala Junction
  [6.9038, 79.9554], // Malabe Junction / SLIIT IT Park
  [6.9074, 79.9421], // Thalahena Junction
  [6.9032, 79.9312], // Koswatta Junction
  [6.8995, 79.9184], // Battaramulla / Sethsiripaya (Capital Admin Complex)
  [6.9045, 79.9075], // Welikada / Rajagiriya flyover approach
  [6.9095, 79.8974], // Rajagiriya Junction
  [6.9124, 79.8912], // Borella approach bridge
  [6.9147, 79.8850], // Borella YMBA
  [6.9168, 79.8782], // Ward Place / Hedges Court
  [6.9175, 79.8682], // Town Hall / Public Library
  [6.9204, 79.8615], // Union Place / Ibbanwala
  [6.9254, 79.8564], // T.B. Jayah Mawatha (Darley Rd)
  [6.9312, 79.8512], // D.R. Wijewardena Mawatha / Beira Lake bank
  [6.9344, 79.8438], // Colombo Fort Central
];

// 3. CM03: Kadawatha -> Kelaniya -> Baseline Rd (A0) -> Dematagoda -> Borella -> Narahenpita -> Nugegoda -> Makumbura
export const CM03_ROAD_WAYPOINTS: Array<[number, number]> = [
  [7.0014, 79.9542], // Kadawatha Expressway Interchange Hub
  [6.9912, 79.9424], // Mahabage / Eldeniya
  [6.9812, 79.9324], // Kiribathgoda Town Junction
  [6.9712, 79.9145], // Kelaniya University / Dalugama
  [6.9621, 79.9042], // Thorana Junction / Peliyagoda East
  [6.9545, 79.8924], // Peliyagoda / Kelani River Overpass
  [6.9472, 79.8854], // Baseline Road (A0) / New Kelani Bridge
  [6.9384, 79.8824], // Dematagoda Station approach
  [6.9342, 79.8812], // Dematagoda Junction Flyover
  [6.9245, 79.8832], // Baseline Rd / Campbell Park
  [6.9147, 79.8850], // Borella Junction (Interchange Hub)
  [6.9054, 79.8864], // Castle Street Women's Hospital
  [6.8921, 79.8842], // Narahenpita Junction / Elvitigala Mawatha
  [6.8852, 79.8834], // Kirulapone Market
  [6.8821, 79.8824], // Kirulapone High Level Rd Junction
  [6.8765, 79.8894], // Delkanda approach
  [6.8724, 79.8974], // Nugegoda Flyover
  [6.8612, 79.9045], // Delkanda Junction
  [6.8504, 79.9278], // Maharagama Town
  [6.8471, 79.9548], // Pannipitiya
  [6.8436, 79.9656], // Kottawa Junction
  [6.8407, 79.9967], // Makumbura Multimodal Center
];

// 4. CM04: Dematagoda -> Town Hall -> Galle Road (A2) -> Kollupitiya -> Bambalapitiya -> Dehiwala -> Moratuwa -> Panadura
export const CM04_ROAD_WAYPOINTS: Array<[number, number]> = [
  [6.9342, 79.8812], // Dematagoda
  [6.9284, 79.8672], // Maradana Junction
  [6.9212, 79.8624], // Ibbanwala / Union Place
  [6.9142, 79.8624], // Town Hall / Public Library
  [6.9147, 79.8512], // Kollupitiya Junction / Galle Road (A2)
  [6.9072, 79.8514], // Kollupitiya Supermarket
  [6.8995, 79.8532], // St. Peter's / Bambalapitiya North
  [6.8942, 79.8554], // Bambalapitiya Junction / Majestic City
  [6.8845, 79.8574], // Wellawatta North / Savoy Cinema
  [6.8742, 79.8604], // Wellawatta Bridge / Canal
  [6.8632, 79.8624], // Dehiwala Canal bridge
  [6.8521, 79.8645], // Dehiwala Flyover / Zoo Road
  [6.8412, 79.8658], // Mount Lavinia Hotel approach
  [6.8365, 79.8665], // Mount Lavinia Town / Lalanka
  [6.8285, 79.8712], // Ratmalana Airport approach
  [6.8228, 79.8785], // Maliban Junction / Ratmalana
  [6.8042, 79.8827], // Golumadama Junction
  [6.7938, 79.8856], // German Tech CGTTI / Angulana
  [6.7812, 79.8891], // Moratuwa Town / Rawathawatta
  [6.7584, 79.8967], // Koralawella / Moratuwa South
  [6.7328, 79.9042], // Egoda Uyana / Panadura River Bridge
  [6.7185, 79.9082], // Jayanthi Mawatha Panadura
  [6.7142, 79.9095], // Panadura River Bridge entry
  [6.7118, 79.9074], // Panadura Base Hospital / Town Terminal
];

// 5. CM05: Battaramulla -> Rajagiriya -> New Kelani Bridge -> Negombo Rd (A3) -> Wattala -> Kandana -> Ja-Ela -> Ekala
export const CM05_ROAD_WAYPOINTS: Array<[number, number]> = [
  [6.8995, 79.9184], // Battaramulla Thalangama Depot
  [6.9095, 79.8974], // Rajagiriya Flyover
  [6.9245, 79.8942], // Kolonnawa corridor
  [6.9412, 79.8912], // Kelanitissa / Kelani River approach
  [6.9545, 79.8924], // New Kelani Bridge (Golden Gate of Colombo)
  [6.9654, 79.8872], // Peliyagoda 02 / Negombo Road (A3) start
  [6.9821, 79.8912], // Hekitta Junction / Wattala Town
  [6.9904, 79.8924], // Hendala Junction
  [7.0028, 79.8935], // Mabola Junction
  [7.0185, 79.8942], // Mahabage Junction
  [7.0345, 79.8945], // Nagoda / Kandana South
  [7.0452, 79.8948], // Kandana Railway Station Junction
  [7.0642, 79.8951], // Weligampitiya Church Halt
  [7.0784, 79.8964], // Ja-Ela Interchange Flyover
  [7.0912, 79.9034], // Ja-Ela - Ekala Link Road
  [7.1042, 79.9124], // Ekala Industrial Estate Terminal
];

// 6. CM06: Kollupitiya Inner City Circular Loop (Bidirectional)
export const CM06_ROAD_WAYPOINTS: Array<[number, number]> = [
  [6.9147, 79.8512], // Kollupitiya Station
  [6.9124, 79.8542], // Liberty Plaza / R.A. De Mel Mawatha
  [6.9142, 79.8624], // Dharmapala Mawatha / Town Hall
  [6.9095, 79.8654], // Cinnamon Gardens / Nelum Pokuna Theater
  [6.9038, 79.8682], // Independence Square / Arcade
  [6.9015, 79.8712], // Torrington Square / Sports Ministry
  [6.8921, 79.8842], // Narahenpita Elvitigala Mawatha / VTA
  [6.8852, 79.8834], // Kirulapone North
  [6.8795, 79.8702], // Havelock City / Commercial Hub
  [6.8742, 79.8604], // Wellawatta Savoy / Galle Rd
  [6.8852, 79.8548], // Marine Drive Coastal Avenue
  [6.8942, 79.8554], // Bambalapitiya Majestic City
  [6.9045, 79.8524], // Kollupitiya South / Galle Face Terrace
  [6.9147, 79.8512], // Return to Kollupitiya Station Loop
];

// 7. CM08: Kesbewa -> Piliyandala -> Werahera (RMV) -> Boralesgamuwa -> Kohuwala -> Havelock -> UOC Reid Ave -> Fort
export const CM08_ROAD_WAYPOINTS: Array<[number, number]> = [
  [6.7924, 79.9324], // Kesbewa Clock Tower
  [6.8045, 79.9168], // Lanka Fiber / Piliyandala Road
  [6.8182, 79.9125], // Weerasinghe Mawatha Bypass
  [6.8342, 79.9074], // Werahera DMT / RMV Headquarters
  [6.8451, 79.9032], // Raththanapitiya / Boralesgamuwa South
  [6.8512, 79.9012], // Boralesgamuwa Junction
  [6.8592, 79.8968], // Pepiliyana Junction
  [6.8654, 79.8885], // Kohuwala Junction Flyover
  [6.8712, 79.8742], // Pamankada Bridge / Dutugemunu St
  [6.8794, 79.8702], // Havelock Road / Royal Institute
  [6.8892, 79.8645], // BRC Junction / Havelock Grounds
  [6.8954, 79.8624], // Thummulla Junction
  [6.9015, 79.8608], // University of Colombo / Reid Avenue
  [6.9054, 79.8595], // Royal College / Thurstan Road
  [6.9142, 79.8564], // Cambridge Place / National Museum
  [6.9212, 79.8524], // Kompannavidiya (Slave Island)
  [6.9284, 79.8445], // Galle Face Green / Presidential Secretariat
  [6.9344, 79.8438], // Colombo Fort Central
];

export const CORRIDOR_GEOMETRIES: Record<string, CorridorRoadGeometry> = {
  lmt_cm01: {
    routeId: 'lmt_cm01',
    publicCode: 'CM01',
    name: 'Makumbura ↔ Colombo Fort',
    color: '#1D4ED8',
    roadWaypoints: CM01_ROAD_WAYPOINTS,
  },
  lmt_cm02: {
    routeId: 'lmt_cm02',
    publicCode: 'CM02',
    name: 'Athurugiriya / Malabe ↔ Colombo Fort',
    color: '#D97706',
    roadWaypoints: CM02_ROAD_WAYPOINTS,
  },
  lmt_cm03: {
    routeId: 'lmt_cm03',
    publicCode: 'CM03',
    name: 'Kadawatha ↔ Makumbura Ring',
    color: '#DC2626',
    roadWaypoints: CM03_ROAD_WAYPOINTS,
  },
  lmt_cm04: {
    routeId: 'lmt_cm04',
    publicCode: 'CM04',
    name: 'Dematagoda ↔ Panadura',
    color: '#EA580C',
    roadWaypoints: CM04_ROAD_WAYPOINTS,
  },
  lmt_cm05: {
    routeId: 'lmt_cm05',
    publicCode: 'CM05',
    name: 'Battaramulla ↔ Ekala',
    color: '#7C3AED',
    roadWaypoints: CM05_ROAD_WAYPOINTS,
  },
  lmt_cm06: {
    routeId: 'lmt_cm06',
    publicCode: 'CM06',
    name: 'Kollupitiya Circular Loop',
    color: '#059669',
    roadWaypoints: CM06_ROAD_WAYPOINTS,
  },
  lmt_cm08: {
    routeId: 'lmt_cm08',
    publicCode: 'CM08*',
    name: 'Kesbewa ↔ Colombo Fort',
    color: '#0D9488',
    roadWaypoints: CM08_ROAD_WAYPOINTS,
  },
};

/**
 * Returns the exact road-aligned segment of a corridor between two stops.
 */
export function getCorridorSubSegment(
  routeId: string,
  startCoord: [number, number],
  endCoord: [number, number]
): Array<[number, number]> {
  const geom = CORRIDOR_GEOMETRIES[routeId];
  if (!geom || geom.roadWaypoints.length < 2) {
    return [startCoord, endCoord];
  }

  const waypoints = geom.roadWaypoints;

  // Find closest waypoint indices
  let startIdx = 0;
  let endIdx = waypoints.length - 1;
  let minStartDist = 9999;
  let minEndDist = 9999;

  for (let i = 0; i < waypoints.length; i++) {
    const wp = waypoints[i];
    const dStart = Math.hypot(wp[0] - startCoord[0], wp[1] - startCoord[1]);
    const dEnd = Math.hypot(wp[0] - endCoord[0], wp[1] - endCoord[1]);

    if (dStart < minStartDist) {
      minStartDist = dStart;
      startIdx = i;
    }
    if (dEnd < minEndDist) {
      minEndDist = dEnd;
      endIdx = i;
    }
  }

  let slice: Array<[number, number]> = [];
  if (startIdx <= endIdx) {
    slice = waypoints.slice(startIdx, endIdx + 1);
  } else {
    slice = waypoints.slice(endIdx, startIdx + 1).reverse();
  }

  // Ensure endpoints match the actual stop coordinates
  const result: Array<[number, number]> = [startCoord];
  slice.forEach((pt) => {
    const last = result[result.length - 1];
    if (Math.hypot(last[0] - pt[0], last[1] - pt[1]) > 0.0005) {
      result.push(pt);
    }
  });
  result.push(endCoord);

  return result;
}
