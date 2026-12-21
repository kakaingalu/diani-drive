// Turns the OSM extract into (a) one route along Diani Beach Road and (b) road pieces to draw.
import { Route, type Point } from '../../gameplay/route';
import { ROAD } from '../../core/settings';
import { toLocal, type LatLon, type OsmData, type OsmNode, type OsmWay } from './osmLoader';

export interface RoadPiece {
  readonly kind: 'tarmac' | 'murram';
  readonly widthM: number;
  readonly points: readonly Point[];
}

const MAIN_ROAD = /diani\s+beach\s+road/i;
const UNPAVED_SURFACES = new Set([
  'unpaved',
  'gravel',
  'dirt',
  'earth',
  'ground',
  'sand',
  'compacted',
]);

export function roadKind(way: OsmWay): 'tarmac' | 'murram' {
  if (way.surface !== null && UNPAVED_SURFACES.has(way.surface)) return 'murram';
  if (way.surface === null && way.highway === 'track') return 'murram';
  return 'tarmac';
}

export function roadWidth(way: OsmWay): number {
  if (way.lanes !== null && way.lanes > 0) return way.lanes * ROAD.laneWidthM;
  switch (way.highway) {
    case 'primary':
    case 'secondary':
      return 6.4;
    case 'track':
    case 'service':
      return 3.0;
    default:
      return 5.0;
  }
}

// Joins ways that share end nodes into the longest continuous chain. Returns the chain's nodes.
function longestChain(ways: readonly OsmWay[]): OsmNode[] {
  const pool: OsmNode[][] = ways.map((w) => [...w.nodes]).filter((n) => n.length > 1);
  let best: OsmNode[] = [];
  const used = new Set<number>();
  for (let start = 0; start < pool.length; start++) {
    if (used.has(start)) continue;
    let chain = [...(pool[start] ?? [])];
    used.add(start);
    let grew = true;
    while (grew) {
      grew = false;
      for (let i = 0; i < pool.length; i++) {
        if (used.has(i)) continue;
        const seg = pool[i] ?? [];
        const head: OsmNode | undefined = chain.at(0);
        const tail: OsmNode | undefined = chain.at(-1);
        const segHead: OsmNode | undefined = seg.at(0);
        const segTail: OsmNode | undefined = seg.at(-1);
        if (!head || !tail || !segHead || !segTail) continue;
        if (segHead.id === tail.id) chain = chain.concat(seg.slice(1));
        else if (segTail.id === tail.id) chain = chain.concat([...seg].reverse().slice(1));
        else if (segTail.id === head.id) chain = seg.slice(0, -1).concat(chain);
        else if (segHead.id === head.id) chain = [...seg].reverse().slice(0, -1).concat(chain);
        else continue;
        used.add(i);
        grew = true;
      }
    }
    if (chain.length > best.length) best = chain;
  }
  return best;
}

// Route along Diani Beach Road, oriented north to south (D-024). Returns null if it cannot be built.
export function buildRoute(data: OsmData): Route | null {
  const named = data.ways.filter((w) => w.name !== null && MAIN_ROAD.test(w.name));
  if (named.length === 0) return null;
  let chain = longestChain(named);
  if (chain.length < 2) return null;
  const first: OsmNode | undefined = chain.at(0);
  const last: OsmNode | undefined = chain.at(-1);
  if (!first || !last) return null;
  if (first.lat < last.lat) chain = [...chain].reverse(); // start at the north end
  const points = chain.map((n) => toLocal(n, data.centre));
  const route = new Route(points);
  return route.length >= 1000 ? route : null;
}

export function roadPieces(data: OsmData): RoadPiece[] {
  const pieces: RoadPiece[] = [];
  for (const way of data.ways) {
    if (way.nodes.length < 2) continue;
    pieces.push({
      kind: roadKind(way),
      widthM: roadWidth(way),
      points: way.nodes.map((n) => toLocal(n, data.centre)),
    });
  }
  return pieces;
}

// Flat test road used when the OSM extract is missing or unusable. Same shape as a real piece.
export function straightRoadPieces(route: Route): RoadPiece[] {
  return [{ kind: 'tarmac', widthM: ROAD.halfWidthM * 2, points: route.points }];
}

export function centreOf(data: OsmData): LatLon {
  return data.centre;
}
