// ═══════════════════════════════════════════════════════════════════════════
// IAU 1976 PRECESSION — the tools/lib adapter (plan 74 B)
//
// The IAU 1976 (Lieske 1979, via Meeus ch. 21) precession from J2000/ICRF to
// the equator of date has ONE home: `@essrt/physics` `sky/precession-iau1976`.
// This module keeps its three export names for its readers (the chain-vs-JPL
// RMS record, the ELP import, the explore scripts) and adds nothing.
//
// Usage:
//   const { j2000ToOfDate } = require('./precession');
//   const ofDate = j2000ToOfDate(raJ2000_deg, decJ2000_deg, jd);
//   // → { ra: ra_ofDate_deg, dec: dec_ofDate_deg }
//
// Background: JPL Horizons returns astrometric RA/Dec in the fixed ICRF/J2000
// frame; the geocentric model computes in the equatorial frame of date (the
// equator precesses in the scene graph). The difference is ~50.3″/yr in RA
// near the ecliptic, ~3° over 200 years. The IAU 1976 model is adequate for
// the comparison's centuries around J2000; the deep-time pole is the chain's.
// ═══════════════════════════════════════════════════════════════════════════

const H = require('../../packages/physics/src/sky/precession-iau1976.cjs');

module.exports = {
  j2000ToOfDate: H.precessJ2000ToOfDateRaDec,
  ofDateToJ2000: H.precessOfDateToJ2000RaDec,
  precessionAngles: H.precessionAnglesIAU1976Rad,
};
