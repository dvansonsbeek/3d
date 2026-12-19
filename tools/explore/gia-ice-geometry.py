#!/usr/bin/env python3
"""Plan 69 piece F1 — the GIA channel's degree-2 GEOMETRY from the cited LGM ice distribution. Print-only;
frozen research one-off (holisticuniverse plan 69 §3 R-G, §4 F; the owner's "build the P₂ instrument", 2026-12-19).

WHAT IT DERIVES. The channel's rigid-Earth response per metre of sea-level equivalent is
c = −(ρ_w A_ocean / M⊕) · G / J₂₀ with G = ⟨P₂⟩ice − ⟨P₂⟩ocean (climate/gia-channel.cjs; public/input/gia-load-physics.json).
⟨P₂⟩ice shipped as 0.70 inside the plan-67 band [0.60, 0.80] because no open regional LGM split had been obtained; this
script derives it from ICE-6G_C (VM5a)'s own grids: the MASS-weighted mean of P₂(sin φ) = (3 sin²φ − 1)/2 over the ice
ABOVE PRESENT, cell by cell (thickness `stgit` × ice-area fraction `sftgif` × the cell's area, the epoch minus 0 ka), at
every epoch the files cover inside the channel's LGM window — the window mean is the value, the spread the band.
⟨P₂⟩ocean follows from the same files' present land fraction `sftlf` (the eustatic convention the channel carries: the
meltwater spread uniformly over the ocean of the mask); the LGM mask is the second reading. The regional split (North
America, Greenland, Eurasia, Antarctica, the rest — approximate longitude/latitude boxes, for the reader) and the
total in metres of sea-level equivalent are printed beside the cited −134 m at 21 ka (Lambeck et al. 2014).

THE DATA. W. R. Peltier's dataset page (https://www.atmosp.physics.utoronto.ca/~peltier/data.php), the 1° grids
`datasets/Ice6G_C_VM5a/I6_C.VM5a_1deg.<ka>.nc.gz` (NetCDF classic, 180 × 360, every 0.5 kyr to 21 ka and every 1 kyr to
26 ka). The files' own acknowledgement names the two papers to cite: Argus, Peltier, Drummond & Moore 2014, GJI 198,
537–563 (doi:10.1093/gji/ggu140) and Peltier, Argus & Drummond 2015, JGR Solid Earth 120, 450–487
(doi:10.1002/2014JB011176). NOT redistributed here: the grids live in the gitignored data/.cache and are pinned by
sha256 below — a file that does not match is refused, never read. The server's certificate chain is incomplete (the
Sectigo "Public Server Authentication CA OV R36" intermediate is not served); complete it from the certificate's own
AIA URL and verify, never skip verification:

    D=data/.cache/ice6g-c-vm5a; mkdir -p $D
    curl -sS -o $D/sectigo-ov-r36.crt http://crt.sectigo.com/SectigoPublicServerAuthenticationCAOVR36.crt
    openssl x509 -inform DER -in $D/sectigo-ov-r36.crt -out $D/sectigo-ov-r36.pem
    cat /etc/ssl/certs/ca-certificates.crt $D/sectigo-ov-r36.pem > $D/chain.pem
    for e in 0 15 15.5 16 16.5 17 17.5 18 18.5 19 19.5 20 20.5 21 22 23 24 25 26; do
      curl -sS --cacert $D/chain.pem -o $D/I6_C.VM5a_1deg.$e.nc.gz \\
        https://www.atmosp.physics.utoronto.ca/~peltier/datasets/Ice6G_C_VM5a/I6_C.VM5a_1deg.$e.nc.gz; done

    python3 tools/explore/gia-ice-geometry.py [--data-dir DIR]

Python is analysis here (§2f): every model number is READ from public/input/gia-load-physics.json; the only literals
are the ice density and the Earth's mean radius for the cell areas (standard physical values, not model constants).
"""
import argparse
import gzip
import hashlib
import io
import json
import os
import sys

import numpy as np
from scipy.io import netcdf_file

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
INPUT = os.path.join(ROOT, 'public', 'input', 'gia-load-physics.json')
DEFAULT_DATA_DIR = os.path.join(ROOT, 'data', '.cache', 'ice6g-c-vm5a')

RHO_ICE_KG_M3 = 917.0          # glacier ice (standard value)
EARTH_RADIUS_M = 6371.0e3      # the mean radius, for the 1° cells' areas (the ⟨P₂⟩ ratios need only cos φ)
CITED_LGM_SLE_M = 134.0        # Lambeck et al. 2014 (PNAS 111, 15296): −134 m at 21 ka — the reader's check on the total

# the grids this derivation was made on — sha256 of the .nc.gz bytes as served 2026-12-19
PINNED = {
    'I6_C.VM5a_1deg.0.nc.gz': 'ca6262d23cdae07e3ed286e8b3c6cabcc4327db63caec70fa4096811bb0f6f88',
    'I6_C.VM5a_1deg.15.nc.gz': '1b60f0c58e6be350b74cfa160d309312a2dfa5b584822fea2bd5a0de620567ea',
    'I6_C.VM5a_1deg.15.5.nc.gz': '4430739effe87d6b6290845ad878430f8a1443a3742c1f6fdd1f2399c2eb513d',
    'I6_C.VM5a_1deg.16.nc.gz': 'c91539b1ae365120ba360e22ed0ef11783dcf76e59ea2a29370614bfbad37a19',
    'I6_C.VM5a_1deg.16.5.nc.gz': 'e302b70006817f79fb6d902c31bc4258d3745f6c9cfc56d6c7ffb4b3fabf804d',
    'I6_C.VM5a_1deg.17.nc.gz': '20887af039bd69c37a7e950604bb21c608bd908db325eebc2feb8b3be3e342fd',
    'I6_C.VM5a_1deg.17.5.nc.gz': 'ea31028ca5c05ff8a11d26c7ddde7b25d64ad1556328c4c94617e14bdbbeed97',
    'I6_C.VM5a_1deg.18.nc.gz': '18da872e17da4cca0dd0b0e0a958dc3f0e942aa4ef0fbb8be943769a73a36223',
    'I6_C.VM5a_1deg.18.5.nc.gz': '557e7b0fa67741a4731649e940bf592165e088a9d0e30aba53d9825f00e3b4c2',
    'I6_C.VM5a_1deg.19.nc.gz': 'cb5d41f35eb92ed9108549ad628fe6ae48f61eb87c0846b64e3a12723eb22a51',
    'I6_C.VM5a_1deg.19.5.nc.gz': '85ec0e3576191746483a558bf0a07373e58513b7c1edd5303e1341f8d7db2401',
    'I6_C.VM5a_1deg.20.nc.gz': '63558909c89de96f5a5954f6ce60616719e4b32782df906f7d17ecbf1d20bf62',
    'I6_C.VM5a_1deg.20.5.nc.gz': 'e940a69df11a3f56179c4002c6ccb4e4a21c97fa3f5d0c5134b4f4d4192b268e',
    'I6_C.VM5a_1deg.21.nc.gz': '09d6a94b6f470812ea9f6f7f42027bd491f774fa8ef980341192242d70bb0a51',
    'I6_C.VM5a_1deg.22.nc.gz': 'bd2337a45a2664e75c70b6f52e2d9972ccf4bbfe4449296ad78af3ebb8f65646',
    'I6_C.VM5a_1deg.23.nc.gz': '1f1b3d6ec6bf4c019a52aaafb39d77c28d676a3dcec819d57bb83045603e6a8b',
    'I6_C.VM5a_1deg.24.nc.gz': 'f0e8255be5af19264d158ab21ec4f561134beee8f48a0ea50e920c27c5ca1c96',
    'I6_C.VM5a_1deg.25.nc.gz': 'b4cf7be4a74e8ec571808f06d38cb01c319b332ce0819698bb3080f21bc538f1',
    'I6_C.VM5a_1deg.26.nc.gz': 'f219b296032f0850772c3a26b90b0072a140ac307e4e0a0ebe5937ecaf401b95',
}
EPOCHS_KA = [0, 15, 15.5, 16, 16.5, 17, 17.5, 18, 18.5, 19, 19.5, 20, 20.5, 21, 22, 23, 24, 25, 26]

# approximate boxes for the reader's regional split (longitudes 0–360 east); the total needs no split
REGIONS = {
    'Antarctica': lambda lat, lon: lat < -60,
    'Greenland': lambda lat, lon: (lat >= 59) & (lat <= 84) & (lon >= 288) & (lon <= 350) & ~((lat > 76) & (lon < 300)),
    'North America': lambda lat, lon: (lat >= 30) & (lat <= 85) & (lon >= 190) & (lon < 300) & ~((lat >= 59) & (lon >= 288) & ~((lat > 76) & (lon < 300))),
    'Eurasia': lambda lat, lon: (lat >= 45) & (lat <= 85) & ((lon >= 345) | (lon <= 120)),
}


def p2(lat_deg):
    s = np.sin(np.radians(lat_deg))
    return (3.0 * s * s - 1.0) / 2.0


def file_name(ka):
    return f'I6_C.VM5a_1deg.{ka:g}.nc.gz'


def read_grid(data_dir, ka):
    name = file_name(ka)
    path = os.path.join(data_dir, name)
    if not os.path.exists(path):
        sys.exit(f'REFUSED: {path} is absent — fetch it with the recipe in this script\'s header')
    raw = open(path, 'rb').read()
    sha = hashlib.sha256(raw).hexdigest()
    if sha != PINNED[name]:
        sys.exit(f'REFUSED: {name} sha256 {sha[:16]}… ≠ the pinned {PINNED[name][:16]}… — a different file than this derivation was made on')
    with netcdf_file(io.BytesIO(gzip.decompress(raw)), 'r', mmap=False) as f:
        g = {k: np.array(f.variables[k].data, dtype=np.float64) for k in ('lat', 'lon', 'stgit', 'sftgif', 'sftlf')}
        g['attrs'] = {k: (v.decode() if isinstance(v, bytes) else v) for k, v in f._attributes.items()}
    for k in ('stgit', 'sftgif', 'sftlf'):
        g[k] = np.where(g[k] > 1e19, 0.0, g[k])   # _FillValue 1e20
    return g, sha


def weighted_p2(mass, p2grid):
    tot = mass.sum()
    return (mass * p2grid).sum() / tot if tot else float('nan'), tot


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--data-dir', default=DEFAULT_DATA_DIR)
    args = ap.parse_args()

    inp = json.load(open(INPUT))['giaLoadPhysics']['loadResponse']
    rho_w = inp['seaWaterDensityKgM3']
    a_ocean_input = inp['oceanAreaM2']
    window = inp['lgmWindowKyr']
    shipped_ice, band, shipped_ocean = inp['iceMeanP2'], inp['iceMeanP2Band'], inp['oceanMeanP2']

    present, sha0 = read_grid(args.data_dir, 0)
    lat, lon = present['lat'], present['lon']
    LAT, LON = np.meshgrid(lat, lon, indexing='ij')
    dlat = np.radians(abs(lat[1] - lat[0])); dlon = np.radians(abs(lon[1] - lon[0]))
    area = (EARTH_RADIUS_M ** 2) * np.cos(np.radians(LAT)) * dlat * dlon          # m² per cell
    P2 = p2(LAT)
    vol0 = present['stgit'] * present['sftgif'] / 100.0 * area                     # m³ of ice today
    ocean_frac0 = 1.0 - present['sftlf'] / 100.0
    a_ocean_mask = (ocean_frac0 * area).sum()
    p2_ocean_present, _ = weighted_p2(ocean_frac0 * area, P2)

    print('ICE-6G_C (VM5a) 1° grids — the files\' own acknowledgement:')
    for k in ('Model', 'Date', 'PAPER1', 'PAPER2'):
        print(f'  {k}: {present["attrs"].get(k, "")}')
    print(f'  0 ka  sha256 {sha0[:16]}…   ocean area from the present mask {a_ocean_mask:.4e} m² (the input\'s {a_ocean_input:.4e}: {a_ocean_mask / a_ocean_input - 1:+.2%})')
    print(f'  present ice {vol0.sum() * RHO_ICE_KG_M3 / rho_w / a_ocean_input:.1f} m SLE on the input\'s ocean area')
    print()
    print(f'{"ka":>5} {"SLE m":>7} {"<P2>ice":>8} {"signed":>8} {"h-only":>8}  {"regions: SLE m / <P2>":}')
    rows = []
    for ka in EPOCHS_KA[1:]:
        if not (window[0] <= ka <= window[1]):
            continue
        g, sha = read_grid(args.data_dir, ka)
        vol = g['stgit'] * g['sftgif'] / 100.0 * area
        excess = vol - vol0                                   # m³ of ice above present, signed
        pos = np.clip(excess, 0, None)
        p2_pos, tot_pos = weighted_p2(pos, P2)
        p2_signed, tot_signed = weighted_p2(excess, P2)
        h_only = np.clip(g['stgit'] - present['stgit'], 0, None) * area
        p2_h, _ = weighted_p2(h_only, P2)
        sle = tot_signed * RHO_ICE_KG_M3 / rho_w / a_ocean_input
        ocean_frac = 1.0 - g['sftlf'] / 100.0
        p2_ocean_t, _ = weighted_p2(ocean_frac * area, P2)
        reg = {}
        assigned = np.zeros_like(P2, dtype=bool)
        for name, box in REGIONS.items():
            m = box(LAT, LON) & ~assigned
            assigned |= m
            pr, tr = weighted_p2(pos * m, P2)
            reg[name] = (tr * RHO_ICE_KG_M3 / rho_w / a_ocean_input, pr)
        pr, tr = weighted_p2(pos * ~assigned, P2)
        reg['rest'] = (tr * RHO_ICE_KG_M3 / rho_w / a_ocean_input, pr)
        rows.append((ka, sle, p2_pos, p2_signed, p2_h, p2_ocean_t, reg, sha))
        regs = '  '.join(f'{n[:4]} {v[0]:5.1f}/{v[1]:.3f}' for n, v in reg.items())
        print(f'{ka:>5g} {sle:7.1f} {p2_pos:8.4f} {p2_signed:8.4f} {p2_h:8.4f}  {regs}')

    kas = [r[0] for r in rows]
    p2_ice = np.array([r[2] for r in rows]); p2_sgn = np.array([r[3] for r in rows]); sle = np.array([r[1] for r in rows])
    p2_ocean_lgm = [r[5] for r in rows if r[0] == 21][0]
    i21 = kas.index(21)
    print()
    print(f'The window {window} kyr ({len(rows)} epochs, {kas[0]:g}–{kas[-1]:g} ka):')
    print(f'  ⟨P₂⟩ice (ice above present, mass-weighted)  mean {p2_ice.mean():.4f}   min {p2_ice.min():.4f}   max {p2_ice.max():.4f}   at 21 ka {p2_ice[i21]:.4f}   (signed excess: mean {p2_sgn.mean():.4f})')
    print(f'  total above present at 21 ka {sle[i21]:.1f} m SLE (cited {CITED_LGM_SLE_M:.0f} m, Lambeck 2014); window max {sle.max():.1f} m at {kas[int(sle.argmax())]:g} ka')
    print(f'  ⟨P₂⟩ocean  present mask {p2_ocean_present:.4f}   LGM (21 ka) mask {p2_ocean_lgm:.4f}   shipped {shipped_ocean:+.3f}')
    g_new = p2_ice.mean() - p2_ocean_present
    g_shipped = shipped_ice - shipped_ocean
    print(f'  G = ⟨P₂⟩ice − ⟨P₂⟩ocean  derived {g_new:.4f}   shipped {g_shipped:.4f}   ratio {g_new / g_shipped:.4f} (c scales with G; f and τ₂ re-solve on the two referees)')
    print()
    inside_ice = band[0] <= p2_ice.mean() <= band[1]
    inside_ocean = abs(p2_ocean_present - shipped_ocean) <= 0.03
    print(f'R-G (plan 69 §3): ⟨P₂⟩ice {p2_ice.mean():.3f} inside [{band[0]}, {band[1]}] — {"PASS" if inside_ice else "OUTSIDE: the band table was wrong, the cited value stands, said so"}; '
          f'⟨P₂⟩ocean {p2_ocean_present:.3f} within ±0.03 of {shipped_ocean:+.3f} — {"PASS" if inside_ocean else "OUTSIDE"}')
    print(f'Shipped iceMeanP2 {shipped_ice} → derived {p2_ice.mean():.3f} (window spread {p2_ice.min():.3f}–{p2_ice.max():.3f}); the value for the next cascade is the window mean.')


if __name__ == '__main__':
    main()
