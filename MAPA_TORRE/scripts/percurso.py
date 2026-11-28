# Percurso infantil: 10 pontos de controle no pasto aberto ao norte da estrada de terra, em frente à coordenada
# da largada (Torre, Amontada-CE). Coordenadas locais em metros (x = leste, y = norte, origem na largada),
# traçadas sobre imagem aérea com grade de 10 m (precisão aproximada de ±2 m).
# Saída: dados/percurso.json e kit/js/dados.js (pontos, lat/lon, UTM, rumos verdadeiro e magnético, passos).
import math, json
from pyproj import Transformer
from pygeomag import GeoMag
LA0, LO0 = -3.36165, -39.81897
KX, KY = 111320 * math.cos(math.radians(LA0)), 110574.0
CTRL = [  # (x, y, descrição para o monitor)
    (-8, 27, 'no pasto, logo depois de atravessar a estrada'),
    (-30, 41, 'no pasto, a uns 10 m a leste do grupo de árvores'),
    (-24, 63, 'no pasto aberto, a nordeste do grupo de árvores'),
    (-4, 79, 'no meio do pasto, ponto mais a noroeste da volta'),
    (19, 92, 'ponto mais ao norte da trilha'),
    (41, 80, 'no pasto, descendo para o sudeste'),
    (58, 62, 'perto da moita isolada (a moita fica ~25 m a leste)'),
    (45, 44, 'no pasto, voltando para a estrada'),
    (24, 35, 'no pasto, a uns 18 m da estrada'),
    (8, 25, 'beira do pasto, a uns 10 m da estrada'),
]
TRAVESSIAS = [0, 10]          # trechos que cruzam a estrada (largada → 1 e 10 → chegada)
LETRAS = list('ORIENTAÇÃO')
DECL = GeoMag().calculate(glat=LA0, glon=LO0, alt=0, time=2026 + 332 / 365).d
utm = Transformer.from_crs('EPSG:4326', 'EPSG:31984', always_xy=True)
pts = [{'nome': 'LARGADA', 'x': 0.0, 'y': 0.0}] + [{'nome': str(i + 1), 'x': float(x), 'y': float(y), 'desc': ds, 'letra': LETRAS[i]} for i, (x, y, ds) in enumerate(CTRL)] + [{'nome': 'CHEGADA', 'x': 0.0, 'y': 0.0}]
for p in pts:
    la, lo = LA0 + p['y'] / KY, LO0 + p['x'] / KX; e, n = utm.transform(lo, la)
    p.update(lat=round(la, 7), lon=round(lo, 7), utmE=round(e, 1), utmN=round(n, 1))
pernas = []
for i, (a, b) in enumerate(zip(pts[:-1], pts[1:])):
    dx, dy = b['x'] - a['x'], b['y'] - a['y']; d = math.hypot(dx, dy)
    azv = (math.degrees(math.atan2(dx, dy)) + 360) % 360
    pernas.append({'de': a['nome'], 'para': b['nome'], 'dist': round(d, 1), 'az_verdadeiro': round(azv), 'az_magnetico': round((azv - DECL) % 360), 'passos': round(d / 0.5), 'travessia': i in TRAVESSIAS})
J = {'largada': {'lat': LA0, 'lon': LO0}, 'declinacao': round(DECL, 1), 'data_decl': '2026-11', 'pontos': pts, 'pernas': pernas, 'total_m': round(sum(p['dist'] for p in pernas))}
json.dump(J, open('dados/percurso.json', 'w'), ensure_ascii=False, indent=1)
open('kit/js/dados.js', 'w').write('const DADOS = ' + json.dumps(J, ensure_ascii=False) + ';\n')
print('declinação', round(DECL, 2), '| total', J['total_m'], 'm')
for q in pernas: print(f"{q['de']:>8} → {q['para']:<8} {q['dist']:5.1f} m  verd. {q['az_verdadeiro']:3d}°  bússola {q['az_magnetico']:3d}°  ≈{q['passos']} passos{'  (estrada)' if q['travessia'] else ''}")
