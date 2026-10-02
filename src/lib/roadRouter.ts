/**
 * Colombo Road Network Routing Graph & Arterial Pathfinding
 * Provides realistic road routing for Private Vehicles (Driving fallback)
 * and pedestrian street routing without geometric chords cutting across water/buildings.
 */

export interface RoadNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  neighbors: string[]; // Connected road node IDs
}

export const COLOMBO_ROAD_NODES: Record<string, RoadNode> = {
  // Northern Corridor (A1 / A3 / Expressway)
  kadawatha: { id: 'kadawatha', name: 'Kadawatha Expressway Hub', lat: 7.0014, lng: 79.9542, neighbors: ['kiribathgoda'] },
  kiribathgoda: { id: 'kiribathgoda', name: 'Kiribathgoda Junction', lat: 6.9812, lng: 79.9324, neighbors: ['kadawatha', 'kelaniya_uni'] },
  kelaniya_uni: { id: 'kelaniya_uni', name: 'Kelaniya University', lat: 6.9712, lng: 79.9145, neighbors: ['kiribathgoda', 'peliyagoda_junction'] },
  ja_ela: { id: 'ja_ela', name: 'Ja-Ela Interchange', lat: 7.0784, lng: 79.8964, neighbors: ['kandana'] },
  kandana: { id: 'kandana', name: 'Kandana Town', lat: 7.0452, lng: 79.8948, neighbors: ['ja_ela', 'wattala'] },
  wattala: { id: 'wattala', name: 'Wattala Junction', lat: 6.9821, lng: 79.8912, neighbors: ['kandana', 'peliyagoda_junction'] },
  peliyagoda_junction: { id: 'peliyagoda_junction', name: 'Peliyagoda Junction', lat: 6.9654, lng: 79.8872, neighbors: ['kelaniya_uni', 'wattala', 'new_kelani_bridge'] },
  new_kelani_bridge: { id: 'new_kelani_bridge', name: 'New Kelani Bridge', lat: 6.9545, lng: 79.8924, neighbors: ['peliyagoda_junction', 'dematagoda_flyover', 'rajagiriya'] },

  // Central Hubs
  dematagoda_flyover: { id: 'dematagoda_flyover', name: 'Dematagoda Baseline Flyover', lat: 6.9342, lng: 79.8812, neighbors: ['new_kelani_bridge', 'borella', 'maradana'] },
  maradana: { id: 'maradana', name: 'Maradana Station', lat: 6.9284, lng: 79.8672, neighbors: ['dematagoda_flyover', 'pettah', 'town_hall'] },
  pettah: { id: 'pettah', name: 'Pettah Central / Olcott Mawatha', lat: 6.9332, lng: 79.8495, neighbors: ['maradana', 'fort', 'dr_wijewardena'] },
  fort: { id: 'fort', name: 'Colombo Fort Central Station', lat: 6.9344, lng: 79.8438, neighbors: ['pettah', 'galle_face', 'dr_wijewardena'] },
  dr_wijewardena: { id: 'dr_wijewardena', name: 'D.R. Wijewardena Mawatha', lat: 6.9312, lng: 79.8512, neighbors: ['pettah', 'fort', 'slave_island', 'union_place'] },
  galle_face: { id: 'galle_face', name: 'Galle Face Green', lat: 6.9284, lng: 79.8445, neighbors: ['fort', 'slave_island', 'kollupitiya'] },
  slave_island: { id: 'slave_island', name: 'Kompannavidiya (Slave Island)', lat: 6.9212, lng: 79.8524, neighbors: ['galle_face', 'dr_wijewardena', 'union_place', 'kollupitiya'] },
  union_place: { id: 'union_place', name: 'Union Place / Ibbanwala', lat: 6.9212, lng: 79.8624, neighbors: ['dr_wijewardena', 'slave_island', 'town_hall', 'maradana'] },
  town_hall: { id: 'town_hall', name: 'Town Hall / Cinnamon Gardens', lat: 6.9142, lng: 79.8624, neighbors: ['union_place', 'kollupitiya', 'ward_place', 'cinnamon_gardens', 'maradana'] },
  ward_place: { id: 'ward_place', name: 'Ward Place (National Hospital)', lat: 6.9168, lng: 79.8732, neighbors: ['town_hall', 'borella'] },
  borella: { id: 'borella', name: 'Borella Junction (YMBA)', lat: 6.9147, lng: 79.8850, neighbors: ['ward_place', 'dematagoda_flyover', 'rajagiriya', 'narahenpita'] },

  // Eastern Arterial (Parliament Road to Malabe & Athurugiriya)
  rajagiriya: { id: 'rajagiriya', name: 'Rajagiriya Flyover', lat: 6.9095, lng: 79.8974, neighbors: ['borella', 'new_kelani_bridge', 'battaramulla'] },
  battaramulla: { id: 'battaramulla', name: 'Battaramulla / Sethsiripaya', lat: 6.8995, lng: 79.9184, neighbors: ['rajagiriya', 'malabe'] },
  malabe: { id: 'malabe', name: 'Malabe Junction', lat: 6.9038, lng: 79.9554, neighbors: ['battaramulla', 'athurugiriya'] },
  athurugiriya: { id: 'athurugiriya', name: 'Athurugiriya Clock Tower', lat: 6.8785, lng: 79.9821, neighbors: ['malabe', 'kottawa'] },

  // Southern Coastal Arterial (Galle Road A2)
  kollupitiya: { id: 'kollupitiya', name: 'Kollupitiya Junction', lat: 6.9147, lng: 79.8512, neighbors: ['galle_face', 'slave_island', 'town_hall', 'bambalapitiya', 'uoc_reid_ave'] },
  bambalapitiya: { id: 'bambalapitiya', name: 'Bambalapitiya Majestic City', lat: 6.8942, lng: 79.8554, neighbors: ['kollupitiya', 'wellawatta', 'thummulla'] },
  wellawatta: { id: 'wellawatta', name: 'Wellawatta Savoy', lat: 6.8742, lng: 79.8604, neighbors: ['bambalapitiya', 'dehiwala', 'pamankada'] },
  dehiwala: { id: 'dehiwala', name: 'Dehiwala Flyover', lat: 6.8521, lng: 79.8645, neighbors: ['wellawatta', 'mount_lavinia', 'kohuwala'] },
  mount_lavinia: { id: 'mount_lavinia', name: 'Mount Lavinia Town', lat: 6.8365, lng: 79.8665, neighbors: ['dehiwala', 'ratmalana'] },
  ratmalana: { id: 'ratmalana', name: 'Ratmalana Maliban Junction', lat: 6.8228, lng: 79.8785, neighbors: ['mount_lavinia', 'moratuwa'] },
  moratuwa: { id: 'moratuwa', name: 'Moratuwa Town', lat: 6.7812, lng: 79.8891, neighbors: ['ratmalana', 'panadura', 'piliyandala'] },
  panadura: { id: 'panadura', name: 'Panadura Base Hospital', lat: 6.7118, lng: 79.9074, neighbors: ['moratuwa'] },

  // Inner City & High Level Road Corridor (A4)
  cinnamon_gardens: { id: 'cinnamon_gardens', name: 'Independence Square / Arcade', lat: 6.9038, lng: 79.8682, neighbors: ['town_hall', 'uoc_reid_ave', 'torrington'] },
  uoc_reid_ave: { id: 'uoc_reid_ave', name: 'University of Colombo (Reid Ave)', lat: 6.9015, lng: 79.8608, neighbors: ['kollupitiya', 'cinnamon_gardens', 'thummulla'] },
  thummulla: { id: 'thummulla', name: 'Thummulla Junction', lat: 6.8954, lng: 79.8624, neighbors: ['uoc_reid_ave', 'bambalapitiya', 'havelock_city'] },
  torrington: { id: 'torrington', name: 'Torrington / BMICH', lat: 6.9015, lng: 79.8712, neighbors: ['cinnamon_gardens', 'narahenpita', 'borella'] },
  narahenpita: { id: 'narahenpita', name: 'Narahenpita Baseline Junction', lat: 6.8921, lng: 79.8842, neighbors: ['borella', 'torrington', 'kirulapone'] },
  havelock_city: { id: 'havelock_city', name: 'Havelock City / Road', lat: 6.8852, lng: 79.8654, neighbors: ['thummulla', 'pamankada', 'kirulapone'] },
  pamankada: { id: 'pamankada', name: 'Pamankada Bridge', lat: 6.8712, lng: 79.8742, neighbors: ['havelock_city', 'wellawatta', 'kohuwala'] },
  kirulapone: { id: 'kirulapone', name: 'Kirulapone High Level Junction', lat: 6.8821, lng: 79.8824, neighbors: ['narahenpita', 'havelock_city', 'nugegoda'] },
  nugegoda: { id: 'nugegoda', name: 'Nugegoda Supermarket / Flyover', lat: 6.8724, lng: 79.8974, neighbors: ['kirulapone', 'delkanda', 'kohuwala'] },
  kohuwala: { id: 'kohuwala', name: 'Kohuwala Junction', lat: 6.8654, lng: 79.8885, neighbors: ['nugegoda', 'pamankada', 'dehiwala', 'boralesgamuwa'] },
  delkanda: { id: 'delkanda', name: 'Delkanda Junction', lat: 6.8612, lng: 79.9045, neighbors: ['nugegoda', 'maharagama'] },
  boralesgamuwa: { id: 'boralesgamuwa', name: 'Boralesgamuwa Town', lat: 6.8451, lng: 79.9032, neighbors: ['kohuwala', 'werahera', 'maharagama'] },
  maharagama: { id: 'maharagama', name: 'Maharagama Clock Tower', lat: 6.8504, lng: 79.9278, neighbors: ['delkanda', 'boralesgamuwa', 'pannipitiya'] },
  werahera: { id: 'werahera', name: 'Werahera RMV / DMT', lat: 6.8342, lng: 79.9074, neighbors: ['boralesgamuwa', 'piliyandala'] },
  pannipitiya: { id: 'pannipitiya', name: 'Pannipitiya Flyover', lat: 6.8471, lng: 79.9548, neighbors: ['maharagama', 'kottawa'] },
  piliyandala: { id: 'piliyandala', name: 'Piliyandala Clock Tower', lat: 6.8045, lng: 79.9168, neighbors: ['werahera', 'kesbewa', 'moratuwa'] },
  kesbewa: { id: 'kesbewa', name: 'Kesbewa Junction', lat: 6.7924, lng: 79.9324, neighbors: ['piliyandala', 'kottawa'] },
  kottawa: { id: 'kottawa', name: 'Kottawa Town Junction', lat: 6.8436, lng: 79.9656, neighbors: ['pannipitiya', 'athurugiriya', 'kesbewa', 'makumbura_hub'] },
  makumbura_hub: { id: 'makumbura_hub', name: 'Makumbura Multimodal Center Hub', lat: 6.8407, lng: 79.9967, neighbors: ['kottawa'] },
};

/**
 * Calculates Euclidean distance approximation for graph edge weights
 */
function nodeDist(n1: RoadNode, n2: RoadNode): number {
  const dLat = n1.lat - n2.lat;
  const dLng = (n1.lng - n2.lng) * Math.cos((n1.lat * Math.PI) / 180);
  return Math.sqrt(dLat * dLat + dLng * dLng) * 111.32; // km
}

/**
 * Finds the nearest arterial road node to any given GPS coordinate in Colombo.
 */
export function findNearestRoadNode(lat: number, lng: number): RoadNode {
  let nearest: RoadNode = COLOMBO_ROAD_NODES['fort'];
  let minDist = 99999;

  for (const key in COLOMBO_ROAD_NODES) {
    const node = COLOMBO_ROAD_NODES[key];
    const dLat = node.lat - lat;
    const dLng = (node.lng - lng) * Math.cos((lat * Math.PI) / 180);
    const dist = Math.sqrt(dLat * dLat + dLng * dLng) * 111.32;
    if (dist < minDist) {
      minDist = dist;
      nearest = node;
    }
  }

  return nearest;
}

/**
 * Dijkstra shortest path routing across Colombo arterial road network.
 */
export function routeThroughArterialRoads(
  startLat: number,
  startLng: number,
  endLat: number,
  endLng: number
): { pathCoordinates: Array<[number, number]>; distanceKm: number } {
  const startNode = findNearestRoadNode(startLat, startLng);
  const endNode = findNearestRoadNode(endLat, endLng);

  if (startNode.id === endNode.id) {
    return {
      pathCoordinates: [
        [startLat, startLng],
        [startNode.lat, startNode.lng],
        [endLat, endLng],
      ],
      distanceKm: Number(
        (nodeDist({ id: 's', name: 's', lat: startLat, lng: startLng, neighbors: [] }, { id: 'e', name: 'e', lat: endLat, lng: endLng, neighbors: [] }) * 1.25).toFixed(1)
      ),
    };
  }

  // Priority Queue / Dijkstra implementation
  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const unvisited = new Set<string>();

  for (const id in COLOMBO_ROAD_NODES) {
    distances[id] = Infinity;
    previous[id] = null;
    unvisited.add(id);
  }

  distances[startNode.id] = 0;

  while (unvisited.size > 0) {
    // Find unvisited node with smallest distance
    let currentId: string | null = null;
    let smallestDist = Infinity;

    for (const id of unvisited) {
      if (distances[id] < smallestDist) {
        smallestDist = distances[id];
        currentId = id;
      }
    }

    if (!currentId || distances[currentId] === Infinity) break;
    if (currentId === endNode.id) break;

    unvisited.delete(currentId);
    const currNode = COLOMBO_ROAD_NODES[currentId];

    for (const neighborId of currNode.neighbors) {
      if (!unvisited.has(neighborId)) continue;
      const neighborNode = COLOMBO_ROAD_NODES[neighborId];
      if (!neighborNode) continue;

      const alt = distances[currentId] + nodeDist(currNode, neighborNode);
      if (alt < distances[neighborId]) {
        distances[neighborId] = alt;
        previous[neighborId] = currentId;
      }
    }
  }

  // Reconstruct path
  const pathNodes: RoadNode[] = [];
  let curr: string | null = endNode.id;

  while (curr) {
    pathNodes.unshift(COLOMBO_ROAD_NODES[curr]);
    curr = previous[curr];
  }

  // Assemble full coordinates polyline
  const coords: Array<[number, number]> = [[startLat, startLng]];
  let totalKm = nodeDist(
    { id: 's', name: 's', lat: startLat, lng: startLng, neighbors: [] },
    startNode
  );

  for (let i = 0; i < pathNodes.length; i++) {
    coords.push([pathNodes[i].lat, pathNodes[i].lng]);
    if (i > 0) {
      totalKm += nodeDist(pathNodes[i - 1], pathNodes[i]);
    }
  }

  coords.push([endLat, endLng]);
  totalKm += nodeDist(
    endNode,
    { id: 'e', name: 'e', lat: endLat, lng: endLng, neighbors: [] }
  );

  // In Greater Colombo, actual winding road factor is approx 1.12x of arterial node straight segments
  const realisticKm = Number((totalKm * 1.12).toFixed(1));

  return {
    pathCoordinates: coords,
    distanceKm: Math.max(1.0, realisticKm),
  };
}
