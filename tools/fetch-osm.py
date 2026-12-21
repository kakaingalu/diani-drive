#!/usr/bin/env python3
"""Fetch the Diani Beach OpenStreetMap extract for Diani Drive (T-M3-01, T-M3-04).

Run this on your own machine. The build sandbox cannot reach the Overpass server.

    python3 tools/fetch-osm.py                  # downloads and writes the files
    python3 tools/fetch-osm.py --file raw.json  # uses an Overpass JSON you saved by hand

Writes:
    public/data/diani-osm.json       roads and stands used by the game
    public/data/matatu-stands.draft.json  stand candidates for review (T-M3-05). Copy to
                                     matatu-stands.json only after you review it.

Uses only the Python standard library. Data: (c) OpenStreetMap contributors, ODbL.
"""

import argparse
import json
import sys
import urllib.parse
import urllib.request
from pathlib import Path

# south, west, north, east (WORLD_DIANI.md)
BBOX = (-4.3357, 39.5615, -4.3087, 39.5885)
# Provisional centre (D-022). Replace with the exact pin when sent (T-REL-02).
CENTRE = {"lat": -4.32222, "lon": 39.57500}
ENDPOINT = "https://overpass-api.de/api/interpreter"
ROOT = Path(__file__).resolve().parent.parent

HIGHWAYS = "primary|secondary|tertiary|unclassified|residential|track|service"


def build_query(bbox):
    s, w, n, e = bbox
    box = f"{s},{w},{n},{e}"
    return f"""
[out:json][timeout:90];
(
  way["highway"~"^({HIGHWAYS})$"]({box});
  node["highway"="bus_stop"]({box});
  node["amenity"="bus_station"]({box});
  node["public_transport"="platform"]({box});
);
out body;
>;
out skel qt;
"""


def fetch(bbox):
    data = urllib.parse.urlencode({"data": build_query(bbox)}).encode()
    req = urllib.request.Request(ENDPOINT, data=data, headers={"User-Agent": "diani-drive-tools/0.3"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        return json.loads(resp.read().decode())


def convert(raw):
    elements = raw.get("elements", [])
    nodes = {e["id"]: e for e in elements if e["type"] == "node" and "lat" in e}
    ways = []
    stands = []
    for e in elements:
        if e["type"] == "way" and "nodes" in e:
            tags = e.get("tags", {})
            pts = [
                {"id": nid, "lat": nodes[nid]["lat"], "lon": nodes[nid]["lon"]}
                for nid in e["nodes"]
                if nid in nodes
            ]
            if len(pts) < 2:
                continue
            lanes = tags.get("lanes")
            ways.append(
                {
                    "id": e["id"],
                    "name": tags.get("name"),
                    "highway": tags.get("highway", "unknown"),
                    "lanes": int(lanes) if lanes and lanes.isdigit() else None,
                    "surface": tags.get("surface"),
                    "nodes": pts,
                }
            )
        elif e["type"] == "node" and "lat" in e:
            tags = e.get("tags", {})
            if (
                tags.get("highway") == "bus_stop"
                or tags.get("amenity") == "bus_station"
                or tags.get("public_transport") == "platform"
            ):
                stands.append(
                    {
                        "id": f"osm-{e['id']}",
                        "name": tags.get("name", "Unnamed stop"),
                        "lat": e["lat"],
                        "lon": e["lon"],
                    }
                )
    return ways, stands


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--file", help="read an Overpass JSON saved by hand instead of downloading")
    args = ap.parse_args()

    raw = json.loads(Path(args.file).read_text()) if args.file else fetch(BBOX)
    ways, stands = convert(raw)

    named = [w for w in ways if w["name"] and "diani beach road" in w["name"].lower()]
    print(f"ways: {len(ways)}  Diani Beach Road parts: {len(named)}  stand candidates: {len(stands)}")
    if not named:
        print("warning: no 'Diani Beach Road' ways found. The game will use the flat test road.", file=sys.stderr)

    out = ROOT / "public" / "data"
    out.mkdir(parents=True, exist_ok=True)
    (out / "diani-osm.json").write_text(
        json.dumps(
            {
                "version": 1,
                "licence": "(c) OpenStreetMap contributors, ODbL",
                "centre": CENTRE,
                "bbox": {"south": BBOX[0], "west": BBOX[1], "north": BBOX[2], "east": BBOX[3]},
                "ways": ways,
                "stands": stands,
            },
            indent=1,
        )
    )
    (out / "matatu-stands.draft.json").write_text(
        json.dumps(
            {
                "version": 1,
                "source": "OpenStreetMap candidates, not yet reviewed (T-M3-05)",
                "stands": [
                    {
                        "id": s["id"],
                        "name": s["name"],
                        "lat": s["lat"],
                        "lon": s["lon"],
                        "heading_deg": 0,
                        "dwell_s": 4,
                    }
                    for s in stands
                ],
            },
            indent=1,
        )
    )
    print(f"wrote {out / 'diani-osm.json'}")
    print(f"wrote {out / 'matatu-stands.draft.json'}")


if __name__ == "__main__":
    main()
