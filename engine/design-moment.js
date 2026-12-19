// Finds the Human Design Design Moment by solving for a solar longitude 88° behind birth.
// The caller supplies a geocentric tropical apparent Sun longitude in degrees.
const norm = x => ((x % 360) + 360) % 360;
const signedAngle = (a, b) => ((a - b + 540) % 360) - 180;

export function findDesignMoment(birthDate, sunLongitudeAt, options = {}) {
  const { arcDegrees = 88, toleranceMs = 250, maxIterations = 100 } = options;
  if (!(birthDate instanceof Date) || !Number.isFinite(birthDate.getTime())) {
    throw new TypeError('birthDate must be a valid Date');
  }
  if (typeof sunLongitudeAt !== 'function') throw new TypeError('sunLongitudeAt must be a function');
  if (!(arcDegrees > 0 && arcDegrees < 180)) throw new RangeError('arcDegrees must be between 0 and 180');

  const birthLon = norm(sunLongitudeAt(birthDate));
  if (!Number.isFinite(birthLon)) throw new Error('Ephemeris returned an invalid birth Sun longitude');
  const target = norm(birthLon - arcDegrees);

  // Bracket broadly; the solar longitude is monotonic over this short interval.
  let lo = new Date(birthDate.getTime() - 100 * 86400000);
  let hi = new Date(birthDate.getTime() - 70 * 86400000);
  const f = date => signedAngle(norm(sunLongitudeAt(date)), target);
  let flo = f(lo), fhi = f(hi);
  if (!(flo <= 0 && fhi >= 0)) {
    // Handle the circular boundary while preserving chronological ordering.
    if (!(flo >= 0 && fhi <= 0)) throw new Error('Could not bracket the Design Moment; check ephemeris and date range');
  }
  const increasing = fhi > flo;
  for (let i = 0; i < maxIterations && hi.getTime() - lo.getTime() > toleranceMs; i++) {
    const mid = new Date((lo.getTime() + hi.getTime()) / 2);
    const fm = f(mid);
    if ((increasing && fm < 0) || (!increasing && fm > 0)) lo = mid;
    else hi = mid;
  }
  const result = new Date((lo.getTime() + hi.getTime()) / 2);
  const errorDegrees = Math.abs(signedAngle(norm(sunLongitudeAt(result)), target));
  return { date: result, targetSunLongitude: target, birthSunLongitude: birthLon, errorDegrees };
}
