// Regression: main.ts looks up element IDs that must exist in index.html.
// A missing element once crashed the game on start (M1 index.html was out of date).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const html = readFileSync('index.html', 'utf8');
const main = readFileSync('src/main.ts', 'utf8');

function idsInHtml(): Set<string> {
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m.at(1) ?? ''));
}

function idsLookedUpInMain(): string[] {
  const found = [
    ...main.matchAll(/getElementById\('([^']+)'\)/g),
    ...main.matchAll(/element\('([^']+)'\)/g),
  ];
  return found.map((m) => m.at(1) ?? '');
}

describe('index.html and main.ts agree', () => {
  it('main.ts looks up at least the game elements', () => {
    expect(idsLookedUpInMain().length).toBeGreaterThan(0);
  });

  it('every element main.ts looks up exists in index.html', () => {
    const present = idsInHtml();
    const missing = idsLookedUpInMain().filter((id) => !present.has(id));
    expect(missing).toEqual([]);
  });
});
