#!/usr/bin/env python3
"""
THE HONGSHUIZHUANG CORE READ ON THE MODEL'S RATIOS — the raw proxies' spectrum against depth, judged in the windows the
prediction fixed before this script first ran (holisticuniverse plan 84, item 1, A2).

    python3 scripts/hongshuizhuang_core_spectrum.py --write    (re)write data/hongshuizhuang-core-spectrum.json
    python3 scripts/hongshuizhuang_core_spectrum.py            reproduce the record (exit 1 on divergence)
    ESSRT_CORE_SPECTRUM_PLANT=1 python3 scripts/hongshuizhuang_core_spectrum.py   the fail-proof (see PLANT)

THE SOURCE. Cheng et al. 2020's Mendeley dataset (doi:10.17632/dtvn4nwfxy.1, CC BY-NC 3.0): XRF element counts against
depth in the YuanJi-2 core, 1,584 samples over 456.4–579.8 m. The file is the owner's copy under
data/Data for An astronomically calibrated stratigraphy/data.xlsx — OUT of the repository (non-commercial terms); the record
carries its byte hash and size, the derived peaks and ratios with the citation, never the data. Without the file the plain
run verifies the repository-side inputs only and says so (exit 0): the derived record is the recording.

THE RULE (plan 84 R84-2, R84-3), written in data/hongshuizhuang-core-prediction.json BEFORE this ran:
  proxies    Al and Ca (the two Cheng names that the file holds; no magnetic susceptibility in it);
  grid       linear interpolation onto a uniform 5-cm depth grid (the finest spacing present), the whole interval;
  detrend    linear;
  spectrum   multitaper power (Slepian tapers, NW = 2, K = 3) against depth, in cycles per metre;
  level      AR1 red noise from the lag-1 autocorrelation of the detrended series, the 95 % level as the AR1 spectrum
             scaled by χ²(2K)₀.₉₅ / 2K;
  unit       the long-eccentricity peak = the dominant line below 1/8 m⁻¹ present in BOTH proxies (within one Rayleigh
             width of each other); its frequency f_unit; the ratio of any peak = f_peak / f_unit = cycles per long cycle;
  peaks      every local maximum above the level in 0.5–4 m⁻¹ listed with its frequency, ratio, power over level;
  verdict    per window of the prediction: model-only (the model's short precession lines), Cheng-only (his obliquity
             band), shared (no verdict); and the obliquity/precession ratio of the strongest peak in each cluster;
  resolution the Rayleigh width 1/L (L the record length) and the multitaper bandwidth 2·NW/L, in m⁻¹ and as a fraction
             of f_unit — the ratio's own resolution, stated.

PLANT (ESSRT_CORE_SPECTRUM_PLANT=1): the depth axis stretched by 10 % — every absolute frequency must move by the stretch
while every ratio stays within the resolution, or the instrument is not rate-free as it claims; the run exits 1 either way.

THE AMENDMENT (2027-01-01, plan 84 §4a, written before the second read). The first run showed the long-eccentricity unit
UNRESOLVED at this record's length: 123.4 m gives a bandwidth of 0.032 m⁻¹ against the 0.0625 m⁻¹ the unit should sit at
under either reading, and the unit rule landed on a 58-m two-cycle feature, so every cycles-per-unit ratio was a ratio
to an artefact and the windows read empty. The test moves to the rate-free structure the prediction named as its fine
measure: the SHARED lines of the band 0.8–2.5 m⁻¹ (local maxima above the level present in both proxies within one
bandwidth, deduplicated within a bandwidth, the strongest six), their pairwise frequency ratios against the model's
obliquity/precession ratio and Cheng's, and each line converted to kyr at the REFEREE's own rate (3.94 cm/kyr — his 405
tuning, stated as his) and assigned to the model's lines within the bandwidth's fraction at that frequency and to
Cheng's bands by inclusion. The unit is still searched, but only where at least five cycles fit the record (f ≥ 5/L);
the cycles-per-unit windows stay in the record as unresolvable. The first run's verdict is kept in the record. The first
AMENDED run took the shared lines over the whole listing band (0.5–4 m⁻¹) and its strongest pair was two sub-precession
harmonics (35 and 26 cm) whose ratio happened to match — not an obliquity–precession pair; the shared lines are read in
the amendment's own band 0.8–2.5 m⁻¹ (SHARED_BAND_F), as §4a states, and this note records the slip.
"""
from __future__ import annotations

import hashlib
import json
import os
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'tools' / 'fit' / 'python'))
from artifact_inputs import build_inputs_block  # noqa: E402

SELF_REL = 'scripts/hongshuizhuang_core_spectrum.py'
PRED_REL = 'data/hongshuizhuang-core-prediction.json'
OUT = ROOT / 'data' / 'hongshuizhuang-core-spectrum.json'
SOURCE = ROOT / 'data' / 'Data for An astronomically calibrated stratigraphy' / 'data.xlsx'
WRITE = '--write' in sys.argv
REBASELINE = '--rebaseline' in sys.argv
PLANT = os.environ.get('ESSRT_CORE_SPECTRUM_PLANT') == '1'

GRID_M = 0.05
NW, K = 2.0, 3
LEVEL = 0.95
UNIT_MAX_F = 1 / 8.0          # the long-eccentricity line lies below this (m⁻¹)
BAND_F = (0.5, 4.0)           # every peak above the level is listed in this band (m⁻¹)
SHARED_BAND_F = (0.8, 2.5)    # the amendment's band (plan 84 §4a): where both readings put obliquity and precession at the
                              # referee's rate (Cheng 14–28 kyr → 0.9–1.8 m⁻¹; the model 12.4–21.3 kyr → 1.2–2.05 m⁻¹);
                              # the shared lines and their pair ratios are read here — the first amended run had taken
                              # the shared lines over the whole listing band and its "strongest pair" was two
                              # sub-precession harmonics at 35 and 26 cm, not an obliquity–precession pair
PROXIES = ('Al', 'Ca')


def load_source():
    import openpyxl
    wb = openpyxl.load_workbook(SOURCE, read_only=True, data_only=True)
    ws = wb.worksheets[0]
    rows = list(ws.iter_rows(values_only=True))
    header = [str(c) for c in rows[0]]
    idx = {name: header.index(name) for name in ('depth', *PROXIES)}
    data = np.array([[float(r[idx['depth']])] + [float(r[idx[p]]) for p in PROXIES] for r in rows[1:] if r[idx['depth']] is not None])
    order = np.argsort(data[:, 0])
    return header, data[order]


def multitaper(x: np.ndarray, dx: float):
    from scipy.signal.windows import dpss
    n = len(x)
    tapers = dpss(n, NW, K)
    nfft = int(2 ** np.ceil(np.log2(n)) * 4)
    spec = np.zeros(nfft // 2 + 1)
    for w in tapers:
        spec += np.abs(np.fft.rfft(x * w, nfft)) ** 2
    spec /= K
    f = np.fft.rfftfreq(nfft, d=dx)
    return f, spec


def ar1_level(x: np.ndarray, f: np.ndarray, spec: np.ndarray, dx: float):
    from scipy.stats import chi2
    r1 = float(np.corrcoef(x[:-1], x[1:])[0, 1])
    r1 = min(max(r1, 0.0), 0.999)
    theory = (1 - r1 ** 2) / (1 - 2 * r1 * np.cos(2 * np.pi * f * dx) + r1 ** 2)
    scale = np.mean(spec) / np.mean(theory)     # the red-noise fit carries the series' variance
    dof = 2 * K
    return r1, theory * scale * chi2.ppf(LEVEL, dof) / dof


def peaks_above(f, spec, level, fmin, fmax, bandwidth):
    """local maxima above the level in [fmin, fmax], deduplicated within one bandwidth (the strongest kept)"""
    raw = []
    for i in range(1, len(f) - 1):
        if fmin <= f[i] <= fmax and spec[i] > level[i] and spec[i] >= spec[i - 1] and spec[i] >= spec[i + 1]:
            raw.append({'fPerM': float(f[i]), 'powerOverLevel': float(spec[i] / level[i])})
    raw.sort(key=lambda p: -p['powerOverLevel'])
    out = []
    for p in raw:
        if all(abs(p['fPerM'] - q['fPerM']) > bandwidth for q in out):
            out.append(p)
    out.sort(key=lambda p: p['fPerM'])
    return out


def analyse(stretch: float):
    header, data = load_source()
    depth = data[:, 0] * stretch
    grid = np.arange(depth[0], depth[-1], GRID_M)
    length = float(grid[-1] - grid[0])
    rayleigh = 1 / length
    bandwidth = 2 * NW / length
    per = {}
    for j, name in enumerate(PROXIES):
        y = np.interp(grid, depth, data[:, j + 1])
        y = y - np.polyval(np.polyfit(grid - grid[0], y, 1), grid - grid[0])
        f, spec = multitaper(y, GRID_M)
        r1, level = ar1_level(y, f, spec, GRID_M)
        # the amendment (§4a): a unit candidate needs at least five cycles in the record — f ≥ 5/L
        low = [(float(f[i]), float(spec[i] / level[i])) for i in range(1, len(f) - 1) if 5 / length <= f[i] < UNIT_MAX_F and spec[i] >= spec[i - 1] and spec[i] >= spec[i + 1]]
        low.sort(key=lambda t: -t[1])
        per[name] = {'lag1': r1, 'lowPeaksPerM': [p[0] for p in low[:5]], 'lowPeaksPowerOverLevel': [p[1] for p in low[:5]], 'peaks': peaks_above(f, spec, level, *BAND_F, bandwidth)}
    # the unit, if the two proxies share one above the level within one bandwidth (unresolved at this length — recorded)
    unit = None
    for fa, pa in zip(per[PROXIES[0]]['lowPeaksPerM'], per[PROXIES[0]]['lowPeaksPowerOverLevel']):
        for fb, pb in zip(per[PROXIES[1]]['lowPeaksPerM'], per[PROXIES[1]]['lowPeaksPowerOverLevel']):
            if abs(fa - fb) <= bandwidth and pa > 1 and pb > 1:
                unit = (fa + fb) / 2
                break
        if unit is not None:
            break
    for name in PROXIES:
        for p in per[name]['peaks']:
            p['cyclesPerUnit'] = None if unit is None else p['fPerM'] / unit
    # the SHARED lines of the band: a peak of one proxy with a peak of the other within one bandwidth; the strongest six
    shared = []
    for pa in per[PROXIES[0]]['peaks']:
        if not (SHARED_BAND_F[0] <= pa['fPerM'] <= SHARED_BAND_F[1]):
            continue
        for pb in per[PROXIES[1]]['peaks']:
            if abs(pa['fPerM'] - pb['fPerM']) <= bandwidth:
                shared.append({'fPerM': (pa['fPerM'] + pb['fPerM']) / 2, 'thicknessCm': 100 / ((pa['fPerM'] + pb['fPerM']) / 2),
                               'powerOverLevel': {PROXIES[0]: pa['powerOverLevel'], PROXIES[1]: pb['powerOverLevel']},
                               'strength': min(pa['powerOverLevel'], pb['powerOverLevel'])})
    shared.sort(key=lambda s: -s['strength'])
    shared = shared[:6]
    shared.sort(key=lambda s: s['fPerM'])
    return {'nSamples': int(len(depth)), 'depthRangeM': [float(depth[0]), float(depth[-1])], 'gridM': GRID_M, 'nGrid': int(len(grid)), 'lengthM': length,
            'rayleighPerM': rayleigh, 'bandwidthPerM': bandwidth, 'unitFPerM': unit,
            'unitThicknessM': None if unit is None else 1 / unit, 'unitResolutionFrac': None if unit is None else bandwidth / unit,
            'unitNote': 'the long-eccentricity line is unresolved at this record length: the bandwidth (2·NW/L) is half the frequency the unit should sit at under either reading; a unit is reported only where both proxies carry a line above the level within one bandwidth and at least five cycles fit the record',
            'sharedLines': shared, 'proxies': per, 'header': header}


def judge(res, pred):
    W = pred['windows']
    ref = pred['referee']
    lines = pred['model']['lines']
    bw = res['bandwidthPerM']
    verdict = {}
    # the cycles-per-unit windows of the prediction — unresolvable at this length (§4a), kept as the record of that
    for key in ('modelOnlyPrecession', 'chengOnlyObliquity', 'shared'):
        w = W[key]['cyclesPerUnit']
        hits = {name: [p for p in res['proxies'][name]['peaks'] if p['cyclesPerUnit'] is not None and w[0] <= p['cyclesPerUnit'] <= w[1]] for name in PROXIES}
        verdict[key] = {'window': w, 'peaksAboveLevel': {n: [{'cyclesPerUnit': p['cyclesPerUnit'], 'powerOverLevel': p['powerOverLevel']} for p in hits[n]] for n in PROXIES},
                        'inBothProxies': bool(hits[PROXIES[0]] and hits[PROXIES[1]]), 'resolved': res['unitFPerM'] is not None}
    # THE AMENDED TEST (§4a): the shared lines of the band, rate-free pairwise ratios against the two predicted
    # obliquity/precession ratios, and each line in kyr at the REFEREE's own rate assigned to the model's lines and to Cheng's bands
    shared = res['sharedLines']
    rate = ref['sedimentationRateCmPerKyr']          # Cheng's 405 tuning — his, stated as his
    for s in shared:
        s['kyrAtRefereeRate'] = s['thicknessCm'] / rate
        frac = bw / s['fPerM']                       # the bandwidth as a fraction of this line's frequency
        s['resolutionFrac'] = frac
        s['modelLines'] = [l['label'] for l in lines if abs(s['kyrAtRefereeRate'] / l['periodAtAgeKyr'] - 1) <= frac]
        s['modelFamilies'] = sorted({l['family'] for l in lines if l['label'] in s['modelLines']})
        s['chengBands'] = [b for b, (lo, hi) in (('obliquity', ref['obliquityBandKyr']), ('precession', ref['precessionBandKyr'])) if lo * (1 - frac) <= s['kyrAtRefereeRate'] <= hi * (1 + frac)]
    ratios = []
    for i in range(len(shared)):
        for j in range(i + 1, len(shared)):
            r = shared[j]['fPerM'] / shared[i]['fPerM']
            frac = shared[i]['resolutionFrac'] + shared[j]['resolutionFrac']
            ratios.append({'longerCm': shared[i]['thicknessCm'], 'shorterCm': shared[j]['thicknessCm'], 'ratio': r, 'resolutionFrac': frac,
                           'strength': min(shared[i]['strength'], shared[j]['strength']),
                           'matchesModel': abs(r / W['obliquityOverPrecession']['model'] - 1) <= frac,
                           'matchesCheng': abs(r / W['obliquityOverPrecession']['cheng'] - 1) <= frac})
    strongest_pair = max(ratios, key=lambda q: q['strength']) if ratios else None
    on_model = sum(1 for s in shared if s['modelLines'])
    in_cheng = sum(1 for s in shared if s['chengBands'])
    verdict['amended'] = {'sharedLines': len(shared), 'onAModelLine': on_model, 'insideAChengBand': in_cheng,
                          'pairRatios': ratios, 'strongestPair': strongest_pair,
                          'predictedObliquityOverPrecession': {'model': W['obliquityOverPrecession']['model'], 'cheng': W['obliquityOverPrecession']['cheng']}}
    sp = strongest_pair
    pair_word = ('the strongest pair\'s ratio matches the model\'s obliquity/precession ratio and not Cheng\'s' if sp and sp['matchesModel'] and not sp['matchesCheng'] else
                 'the strongest pair\'s ratio matches Cheng\'s obliquity/precession ratio and not the model\'s' if sp and sp['matchesCheng'] and not sp['matchesModel'] else
                 'the strongest pair\'s ratio matches both predicted ratios within the resolution' if sp and sp['matchesModel'] and sp['matchesCheng'] else
                 'the strongest pair\'s ratio matches neither predicted ratio' if sp else 'no shared pair')
    verdict['summary'] = f"{len(shared)} shared lines: {on_model} on a model line, {in_cheng} inside a Cheng band (at his rate); {pair_word}"
    return verdict


def main():
    pred = json.loads((ROOT / PRED_REL).read_text())
    inputs = build_inputs_block(f'python3 {SELF_REL} --write', [SELF_REL, PRED_REL])
    if not SOURCE.exists():
        if WRITE or PLANT:
            print(f'FAIL — the source file is absent ({SOURCE.relative_to(ROOT)}); the read needs the owner\'s copy.', file=sys.stderr)
            sys.exit(1)
        if not OUT.exists():
            print('FAIL — no recorded read and no source file.', file=sys.stderr)
            sys.exit(1)
        rec = json.loads(OUT.read_text())
        stale = [k for k, v in inputs['files'].items() if rec['inputs']['files'].get(k) != v]
        if stale:
            print(f'FAIL — the repository-side inputs moved since the recording: {stale}', file=sys.stderr)
            sys.exit(1)
        print('PASS — the source file is absent here; the repository-side inputs match the recording (the derived peaks are the recording).')
        return
    src_bytes = SOURCE.read_bytes()
    source = {'path': str(SOURCE.relative_to(ROOT)), 'sha256': hashlib.sha256(src_bytes).hexdigest(), 'bytes': len(src_bytes),
              'citation': 'Cheng, D. et al. (2020), data for "An astronomically calibrated stratigraphy of the Mesoproterozoic Hongshuizhuang Formation, North China", Mendeley Data v1, doi:10.17632/dtvn4nwfxy.1 (CC BY-NC 3.0) — the raw XRF proxies; out of the repository'}
    res = analyse(1.0)
    verdict = judge(res, pred)

    print(f"{res['nSamples']} samples, {res['depthRangeM'][0]:.1f}–{res['depthRangeM'][1]:.1f} m → {res['nGrid']} points at {GRID_M} m; Rayleigh {res['rayleighPerM']:.4f} m⁻¹, bandwidth {res['bandwidthPerM']:.4f} m⁻¹")
    print(f"unit (long eccentricity): {'none shared' if res['unitFPerM'] is None else f'{res['unitFPerM']:.4f} m⁻¹ = {res['unitThicknessM']:.2f} m; the ratio resolution ±{100 * res['unitResolutionFrac']:.0f} %'}")
    for n in PROXIES:
        print(f"  {n}: lag-1 {res['proxies'][n]['lag1']:.3f}; low peaks {[round(v, 4) for v in res['proxies'][n]['lowPeaksPerM']]}; {len(res['proxies'][n]['peaks'])} peaks above the level in {BAND_F} m⁻¹")
        for p in res['proxies'][n]['peaks']:
            print(f"      f {p['fPerM']:.3f} m⁻¹  ratio {p['cyclesPerUnit'] if p['cyclesPerUnit'] is None else round(p['cyclesPerUnit'], 2)}  ×{p['powerOverLevel']:.2f} the level")
    for key in ('modelOnlyPrecession', 'chengOnlyObliquity', 'shared'):
        v = verdict[key]
        print(f"window {key} {[round(x, 1) for x in v['window']]} (unit resolved: {v['resolved']}): " + ', '.join(f"{n} {len(v['peaksAboveLevel'][n])} peak(s)" for n in PROXIES) + f" → in both: {v['inBothProxies']}")
    print('the amended test — the shared lines of the band (kyr at the referee\'s own rate; the bandwidth as the line\'s resolution):')
    for s in res['sharedLines']:
        print(f"   {s['thicknessCm']:6.1f} cm  {s['kyrAtRefereeRate']:5.1f} kyr (±{100 * s['resolutionFrac']:.1f} %)  ×{s['powerOverLevel'][PROXIES[0]]:.2f}/{s['powerOverLevel'][PROXIES[1]]:.2f} the level  model: {', '.join(s['modelLines']) or '—'}  Cheng: {', '.join(s['chengBands']) or '—'}")
    a = verdict['amended']
    for q in sorted(a['pairRatios'], key=lambda q: -q['strength'])[:6]:
        print(f"   pair {q['longerCm']:.1f}/{q['shorterCm']:.1f} cm: ratio {q['ratio']:.3f} (±{100 * q['resolutionFrac']:.1f} %) — model {a['predictedObliquityOverPrecession']['model']:.3f} {'✓' if q['matchesModel'] else '✗'}, Cheng {a['predictedObliquityOverPrecession']['cheng']:.3f} {'✓' if q['matchesCheng'] else '✗'}")
    print('VERDICT:', verdict['summary'])

    art = {
        '_description': "The Hongshuizhuang core read on the model's ratios — GENERATED by scripts/hongshuizhuang_core_spectrum.py --write (plan 84 A2): the raw XRF proxies' multitaper spectra against depth, the long-eccentricity unit shared by both proxies, every peak above the AR1 95 % level with its cycles-per-unit ratio, and the verdict in the windows data/hongshuizhuang-core-prediction.json fixed before this first ran. The source file is the owner's copy (CC BY-NC), named by hash, out of the repository.",
        'rule': {'proxies': list(PROXIES), 'gridM': GRID_M, 'detrend': 'linear', 'multitaper': {'NW': NW, 'K': K}, 'level': f'AR1 red noise (lag-1 fit), {int(LEVEL * 100)} %', 'unit': f'the dominant line below {UNIT_MAX_F:.4f} m⁻¹ shared by both proxies within one Rayleigh width', 'band': list(BAND_F)},
        'source': source,
        'read': {k: v for k, v in res.items() if k != 'header'},
        'verdict': verdict,
        'inputs': inputs,
    }

    if PLANT:
        stretched = analyse(1.10)
        fa = [s['fPerM'] for s in res['sharedLines']]
        fb = [s['fPerM'] for s in stretched['sharedLines']]
        moved_abs = len(fa) == len(fb) and len(fa) > 0 and all(abs((b / a) * 1.10 - 1) < 0.02 for a, b in zip(fa, fb))
        ratios_a = sorted(q['ratio'] for q in judge(res, pred)['amended']['pairRatios'])
        ratios_b = sorted(q['ratio'] for q in judge(stretched, pred)['amended']['pairRatios'])
        tol = 0.02
        ratios_same = len(ratios_a) == len(ratios_b) and all(abs(a / b - 1) <= tol for a, b in zip(ratios_a, ratios_b))
        if moved_abs and ratios_same:
            print('FAIL — the plant (depth ×1.10) moved every absolute frequency by the stretch and left every ratio inside the resolution: the instrument is rate-free as it claims.', file=sys.stderr)
        else:
            print(f'FAIL — the plant exposed the instrument: absolute moved by the stretch {moved_abs}, ratios unchanged {ratios_same}.', file=sys.stderr)
        sys.exit(1)

    if WRITE:
        if OUT.exists():
            rec = json.loads(OUT.read_text())
            if rec.get('verdict', {}).get('summary') != verdict['summary'] and not REBASELINE:
                print(f"  VERDICT MOVED {rec.get('verdict', {}).get('summary')} → {verdict['summary']}", file=sys.stderr)
                print('REFUSING: the recorded verdict moved; name the cause and re-run with --write --rebaseline.', file=sys.stderr)
                sys.exit(1)
            # the first run's verdict travels with the record (plan 84 §4a: the unit unresolved, the windows empty)
            art['verdict']['firstRun'] = rec.get('verdict', {}).get('firstRun') or {'summary': rec.get('verdict', {}).get('summary'), 'unitFPerM': rec.get('read', {}).get('unitFPerM'), 'note': 'the first read, before the amendment of plan 84 §4a: the unit rule landed on a 58-m two-cycle feature and every cycles-per-unit window read empty'}
        OUT.write_text(json.dumps(art, indent=1, ensure_ascii=False) + '\n')
        print(f'✓ wrote {OUT.relative_to(ROOT)}')
    else:
        if not OUT.exists():
            print('FAIL — no recorded read. First run: python3 scripts/hongshuizhuang_core_spectrum.py --write', file=sys.stderr)
            sys.exit(1)
        rec = json.loads(OUT.read_text())
        art['verdict']['firstRun'] = rec.get('verdict', {}).get('firstRun')   # travels with the record; not recomputed
        bad = []

        def walk(a, b, p):
            if isinstance(a, (int, float)) and isinstance(b, (int, float)) and not isinstance(a, bool):
                if abs(a - b) > 1e-9 * max(1.0, abs(b)):
                    bad.append(f'{p}: recorded {b}, computed {a}')
                return
            if isinstance(a, dict) and isinstance(b, dict):
                for k in set(a) | set(b):
                    walk(a.get(k), b.get(k), p + '/' + k)
                return
            if isinstance(a, list) and isinstance(b, list):
                if len(a) != len(b):
                    bad.append(f'{p}: length {len(b)} → {len(a)}')
                    return
                for i, (x, y) in enumerate(zip(a, b)):
                    walk(x, y, f'{p}[{i}]')
                return
            if a != b:
                bad.append(f'{p}: recorded {b!r}, computed {a!r}')
        walk({'source': art['source'], 'read': art['read'], 'verdict': art['verdict']}, {'source': rec['source'], 'read': rec['read'], 'verdict': rec['verdict']}, '')
        if bad:
            for l in bad[:20]:
                print('  DIVERGED ' + l, file=sys.stderr)
            print(f'FAIL — {len(bad)} value(s) diverged from the recording.', file=sys.stderr)
            sys.exit(1)
        print('PASS — the recorded read is reproduced.')


if __name__ == '__main__':
    main()
