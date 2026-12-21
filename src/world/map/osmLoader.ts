// Reads the OSM extract written by tools/fetch-osm.py (public/data/diani-osm.json).
// Validates the shape at runtime, because the file comes from outside the build.
export interface LatLon {
  readonly lat: number;
  readonly lon: number;
}

export interface OsmNode extends LatLon {
  readonly id: number;
}

export interface OsmWay {
  readonly id: number;
  readonly name: string | null;
  readonly highway: string;
  readonly lanes: number | null;
  readonly surface: string | null;
  readonly nodes: readonly OsmNode[];
}

export interface OsmStand {
  readonly id: string;
  readonly name: string;
  readonly lat: number;
  readonly lon: number;
}

export interface OsmData {
  readonly centre: LatLon;
  readonly ways: readonly OsmWay[];
  readonly stands: readonly OsmStand[];
}

const METRES_PER_DEG_LAT = 110_540;
const METRES_PER_DEG_LON_AT_EQUATOR = 111_320;

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function num(v: unknown, what: string): number {
  if (typeof v !== 'number' || !Number.isFinite(v))
    throw new Error(`OSM data: ${what} is not a number`);
  return v;
}

function parseNode(v: unknown): OsmNode {
  if (!isObj(v)) throw new Error('OSM data: node is not an object');
  return { id: num(v['id'], 'node id'), lat: num(v['lat'], 'lat'), lon: num(v['lon'], 'lon') };
}

function parseWay(v: unknown): OsmWay {
  if (!isObj(v)) throw new Error('OSM data: way is not an object');
  const rawNodes = v['nodes'];
  if (!Array.isArray(rawNodes)) throw new Error('OSM data: way has no nodes array');
  const lanes = v['lanes'];
  return {
    id: num(v['id'], 'way id'),
    name: typeof v['name'] === 'string' ? v['name'] : null,
    highway: typeof v['highway'] === 'string' ? v['highway'] : 'unknown',
    lanes: typeof lanes === 'number' ? lanes : null,
    surface: typeof v['surface'] === 'string' ? v['surface'] : null,
    nodes: rawNodes.map(parseNode),
  };
}

function parseStand(v: unknown): OsmStand {
  if (!isObj(v)) throw new Error('OSM data: stand is not an object');
  return {
    id: typeof v['id'] === 'string' || typeof v['id'] === 'number' ? String(v['id']) : '',
    name: typeof v['name'] === 'string' ? v['name'] : 'Unnamed stop',
    lat: num(v['lat'], 'stand lat'),
    lon: num(v['lon'], 'stand lon'),
  };
}

export function parseOsm(json: unknown): OsmData {
  if (!isObj(json)) throw new Error('OSM data: root is not an object');
  const centre = json['centre'];
  if (!isObj(centre)) throw new Error('OSM data: missing centre');
  const ways = json['ways'];
  const stands = json['stands'];
  if (!Array.isArray(ways)) throw new Error('OSM data: missing ways');
  return {
    centre: { lat: num(centre['lat'], 'centre lat'), lon: num(centre['lon'], 'centre lon') },
    ways: ways.map(parseWay),
    stands: Array.isArray(stands) ? stands.map(parseStand) : [],
  };
}

// Equirectangular projection around the centre: x east, z north, both in metres.
// Positive x is east (the sea side, D-027), positive z is north.
export function toLocal(p: LatLon, centre: LatLon): { x: number; z: number } {
  const cosLat = Math.cos((centre.lat * Math.PI) / 180);
  return {
    x: (p.lon - centre.lon) * METRES_PER_DEG_LON_AT_EQUATOR * cosLat,
    z: (p.lat - centre.lat) * METRES_PER_DEG_LAT,
  };
}
