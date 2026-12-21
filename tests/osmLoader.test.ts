import { describe, expect, it } from 'vitest';
import { parseOsm, toLocal } from '../src/world/map/osmLoader';
import { buildRoute, roadKind, roadWidth } from '../src/world/map/roads';

const centre = { lat: -4.32, lon: 39.575 };
const node = (id: number, lat: number, lon: number) => ({ id, lat, lon });

// Two Diani Beach Road parts joined at node 2, drawn south to north in the file.
const fixture = {
  centre,
  stands: [{ id: 'osm-9', name: 'Stop A', lat: -4.319, lon: 39.575 }],
  ways: [
    {
      id: 10,
      name: 'Diani Beach Road',
      highway: 'primary',
      lanes: 2,
      surface: 'asphalt',
      nodes: [node(1, -4.33, 39.575), node(2, -4.325, 39.575)],
    },
    {
      id: 11,
      name: 'Diani Beach Road',
      highway: 'primary',
      lanes: 2,
      surface: 'asphalt',
      nodes: [node(2, -4.325, 39.575), node(3, -4.315, 39.575)],
    },
    {
      id: 12,
      name: 'Side track',
      highway: 'track',
      lanes: null,
      surface: 'gravel',
      nodes: [node(5, -4.32, 39.576), node(6, -4.321, 39.577)],
    },
  ],
};

describe('OSM parsing', () => {
  it('reads ways and stands', () => {
    const data = parseOsm(fixture);
    expect(data.ways).toHaveLength(3);
    expect(data.stands.at(0)?.name).toBe('Stop A');
  });

  it('rejects a file with the wrong shape', () => {
    expect(() => parseOsm({ nope: true })).toThrow();
    expect(() => parseOsm({ centre, ways: [{ id: 'x', nodes: [] }] })).toThrow();
  });

  it('projects north as +z and east as +x, in metres', () => {
    const north = toLocal({ lat: -4.32 + 0.001, lon: 39.575 }, centre);
    expect(north.z).toBeCloseTo(110.54, 1);
    expect(north.x).toBeCloseTo(0, 6);
    const east = toLocal({ lat: -4.32, lon: 39.576 }, centre);
    expect(east.x).toBeGreaterThan(100);
  });

  it('classifies surfaces and widths', () => {
    const data = parseOsm(fixture);
    const track = data.ways.at(2);
    const main = data.ways.at(0);
    if (!track || !main) throw new Error('fixture');
    expect(roadKind(track)).toBe('murram');
    expect(roadKind(main)).toBe('tarmac');
    expect(roadWidth(main)).toBeCloseTo(6.4, 6);
  });
});

describe('route building', () => {
  it('joins the Diani Beach Road parts into one route, north to south', () => {
    const data = parseOsm(fixture);
    const route = buildRoute(data);
    expect(route).not.toBeNull();
    if (!route) return;
    const first = route.points.at(0);
    const last = route.points.at(-1);
    if (!first || !last) return;
    expect(first.z).toBeGreaterThan(last.z); // starts at the north end (D-024)
    expect(route.length).toBeGreaterThan(1000);
  });

  it('returns null when the main road is not in the extract', () => {
    const data = parseOsm({ ...fixture, ways: [fixture.ways[2]] });
    expect(buildRoute(data)).toBeNull();
  });
});
