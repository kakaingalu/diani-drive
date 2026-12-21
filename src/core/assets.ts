// Asset lookup. Code asks for an asset ID, never a file path (ARCHITECTURE.md).
// Until the manifest build step exists, this table is the only place a path is written (D-068).
// Add a line here for each file in public/ that the game loads.
const PATHS: ReadonlyMap<string, string> = new Map([
  ['hdri-evening-1k', 'hdri/evening_1k.hdr'], // T-M4-00: Evening Environment HDRI 001 (1K), licence in assets/licences/
]);

export function assetUrl(id: string): string {
  const path = PATHS.get(id);
  if (path === undefined) throw new Error(`Unknown asset id: ${id}`);
  return `${import.meta.env.BASE_URL}${path}`;
}
