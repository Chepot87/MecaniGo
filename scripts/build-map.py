"""Regenerate the local map from extracted Census 2024 Polk County shapefiles.
Run with Python 3 + GDAL bindings: python3 scripts/build-map.py /path/to/extracted/files
"""
from pathlib import Path
import json
import sys
from osgeo import ogr

ogr.UseExceptions()
base = Path(sys.argv[1])
box = ogr.CreateGeometryFromWkt('POLYGON ((-81.84 27.92,-81.595 27.92,-81.595 28.125,-81.84 28.125,-81.84 27.92))')
data = {'water': [], 'local': [], 'main': []}

def parts(geom):
    if geom.IsEmpty():
        return
    if geom.GetGeometryName() in ('POLYGON', 'LINESTRING'):
        yield geom
    else:
        for piece in geom:
            yield from parts(piece)

def line(geom):
    return [[round(y, 4), round(x, 4)] for x, y in geom.GetPoints()]

for layer in ['areawater', 'roads']:
    source = ogr.Open(str(base / f'tl_2024_12105_{layer}.shp'))
    features = source.GetLayer()
    features.SetSpatialFilter(box)
    for feature in features:
        water = layer == 'areawater'
        category = feature['MTFCC']
        if not water and category not in ['S1100','S1200','S1400','S1630']:
            continue
        if water and feature['AWATER'] < 13000:
            continue
        clipped = feature.geometry().Intersection(box)
        for geom in parts(clipped):
            if water and geom.GetGeometryName() == 'POLYGON':
                polygon = geom.SimplifyPreserveTopology(0.00016)
                data['water'].append([line(ring) for ring in polygon])
            elif not water and geom.GetGeometryName() == 'LINESTRING':
                if geom.Length() < 0.00068:
                    continue
                group = 'local' if category == 'S1400' else 'main'
                data[group].append(line(geom.Simplify(0.00012)))

# One feature per line for readable diffs. Coordinates use Leaflet's [lat,lng] order.
target = Path(__file__).resolve().parents[1] / 'src' / 'map' / 'winter-haven.json'
with target.open('w', encoding='utf-8', newline='\n') as out:
    groups = []
    for name, items in data.items():
        lines = [json.dumps(item, separators=(',', ':')) for item in items]
        groups.append('"' + name + '":[\n' + ',\n'.join(lines) + '\n]')
    out.write('{\n' + ',\n'.join(groups) + '\n}\n')
