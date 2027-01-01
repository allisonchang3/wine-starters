#!/usr/bin/env python3
"""산지 지도 바탕 그림(images/maps/*.svg)을 만드는 스크립트.

점·이름표는 그림에 넣지 않아요. 그건 js/maps.js 가 js/maps-data.js 를 읽어 그림 위에 얹어요.
이 스크립트는 같은 maps-data.js 의 bounds / focus / rivers / states 만 사용해요.

지도 자료: Natural Earth (퍼블릭 도메인) https://www.naturalearthdata.com
필요한 파일(GeoJSON)을 한 폴더에 받아 두고 그 폴더를 인자로 넘겨요.
  ne_110m_admin_0_countries  ne_50m_admin_0_countries  ne_50m_lakes
  ne_10m_rivers_lake_centerlines  ne_50m_admin_1_states_provinces_lines
  (https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/<이름>.geojson)

사용법:  python3 tools/make_maps.py <geojson 폴더> [지도 id ...]
"""
import json
import math
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = 1000.0

SEA = "#dfe8eb"
LAND = "#ebe3d6"
LAND_LINE = "#cdbfad"
FOCUS = "#fffcf7"
FOCUS_LINE = "#9f8a72"
RIVER = "#8aaec4"
STATE_LINE = "#cdbba4"
OLD = "#d4a0a7"
NEW = "#dcc08e"
BELT = "rgba(167,131,74,0.14)"


def load_maps():
    src = open(os.path.join(ROOT, "js", "maps-data.js"), encoding="utf-8").read()
    start = src.index("=", src.index("window.WINE_MAPS")) + 1
    end = src.rindex(";")
    return json.loads(src[start:end])


def load(geo, name):
    with open(os.path.join(geo, name + ".geojson"), encoding="utf-8") as f:
        return json.load(f)["features"]


class Proj:
    def __init__(self, m):
        self.lon0, self.lon1, self.lat0, self.lat1 = m["bounds"]
        k = m.get("k")
        if k is None:
            k = math.cos(math.radians((self.lat0 + self.lat1) / 2))
        self.H = W / ((self.lon1 - self.lon0) * k / (self.lat1 - self.lat0))

    def __call__(self, lon, lat):
        return ((lon - self.lon0) / (self.lon1 - self.lon0) * W,
                (self.lat1 - lat) / (self.lat1 - self.lat0) * self.H)

    def hits(self, coords, pad=0.15):
        lons = [c[0] for c in coords]
        lats = [c[1] for c in coords]
        dl = (self.lon1 - self.lon0) * pad
        dt = (self.lat1 - self.lat0) * pad
        return not (max(lons) < self.lon0 - dl or min(lons) > self.lon1 + dl or
                    max(lats) < self.lat0 - dt or min(lats) > self.lat1 + dt)


def simplify(pts, tol):
    out = [pts[0]]
    for p in pts[1:]:
        q = out[-1]
        if abs(p[0] - q[0]) + abs(p[1] - q[1]) >= tol:
            out.append(p)
    return out


def ring_path(proj, ring, closed, tol=0.9, min_size=1.6):
    if not proj.hits(ring):
        return ""
    pts = simplify([proj(lon, lat) for lon, lat in ring], tol)
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    if closed and (len(pts) < 3 or max(max(xs) - min(xs), max(ys) - min(ys)) < min_size):
        return ""
    if len(pts) < 2:
        return ""
    d = "M" + " ".join("%.1f %.1f" % p for p in pts)
    return d + ("Z" if closed else "")


def geom_rings(geom):
    t = geom["type"]
    if t == "Polygon":
        return geom["coordinates"]
    if t == "MultiPolygon":
        return [r for poly in geom["coordinates"] for r in poly]
    if t == "LineString":
        return [geom["coordinates"]]
    if t == "MultiLineString":
        return geom["coordinates"]
    return []


def feature_path(proj, f, closed):
    return "".join(ring_path(proj, r, closed) for r in geom_rings(f["geometry"]))


def iso(f):
    p = f["properties"]
    code = p.get("ADM0_A3") or p.get("ISO_A3")
    return code


def build(mid, m, geo):
    proj = Proj(m)
    H = proj.H
    world = m.get("type") == "world"
    countries = load(geo, "ne_110m_admin_0_countries" if world else "ne_50m_admin_0_countries")
    parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" width="%d" height="%d">' % (W, round(H), W, round(H)),
             '<rect width="100%%" height="100%%" fill="%s"/>' % SEA]

    if world:
        old, new = set(m["old"]), set(m["new"])
        for f in countries:
            d = feature_path(proj, f, True)
            if not d:
                continue
            c = iso(f)
            fill = OLD if c in old else NEW if c in new else LAND
            parts.append('<path d="%s" fill="%s" stroke="#fbf7f1" stroke-width=".8" stroke-linejoin="round"/>' % (d, fill))
        for a, b in m.get("belts", []):
            y1 = proj(0, max(a, b))[1]
            y2 = proj(0, min(a, b))[1]
            parts.append('<rect x="0" y="%.1f" width="%d" height="%.1f" fill="%s"/>' % (y1, W, y2 - y1, BELT))
            for y in (y1, y2):
                parts.append('<line x1="0" x2="%d" y1="%.1f" y2="%.1f" stroke="#b89a68" stroke-width="1" stroke-dasharray="4 5" opacity=".7"/>' % (W, y, y))
    else:
        focus = set(m.get("focus", []))
        others, mains = [], []
        for f in countries:
            d = feature_path(proj, f, True)
            if d:
                (mains if iso(f) in focus else others).append(d)
        for d in others:
            parts.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1" stroke-linejoin="round"/>' % (d, LAND, LAND_LINE))
        for d in mains:
            parts.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.4" stroke-linejoin="round"/>' % (d, FOCUS, FOCUS_LINE))

        states = set(m.get("states", []))
        if states:
            for f in load(geo, "ne_50m_admin_1_states_provinces_lines"):
                if f["properties"].get("ADM0_A3") in states:
                    d = feature_path(proj, f, False)
                    if d:
                        parts.append('<path d="%s" fill="none" stroke="%s" stroke-width="1.1" stroke-dasharray="5 4"/>' % (d, STATE_LINE))

        for f in load(geo, "ne_50m_lakes"):
            d = feature_path(proj, f, True)
            if d:
                parts.append('<path d="%s" fill="%s" stroke="%s" stroke-width=".8"/>' % (d, SEA, RIVER))

        rivers = set(m.get("rivers", []))
        if rivers:
            for f in load(geo, "ne_10m_rivers_lake_centerlines"):
                if f["properties"].get("name") in rivers:
                    d = feature_path(proj, f, False)
                    if d:
                        parts.append('<path d="%s" fill="none" stroke="%s" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' % (d, RIVER))

    parts.append("</svg>")
    out = os.path.join(ROOT, "images", "maps", mid + ".svg")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(parts) + "\n")
    print("%-14s %5.0f x %4.0f  %6.1f KB" % (mid, W, H, os.path.getsize(out) / 1024))


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    geo = sys.argv[1]
    maps = load_maps()
    ids = sys.argv[2:] or list(maps)
    for mid in ids:
        build(mid, maps[mid], geo)


if __name__ == "__main__":
    main()
