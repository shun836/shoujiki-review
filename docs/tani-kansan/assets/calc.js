/* 単位換算ノート: 換算の計算 (ブラウザの計算ツールと verify.py の照合で同じコードを使う。古い JScript でも動くよう ES3 で書く) */
var TaniCalc = (function () {
  var IN = 0.0254, FT = 0.3048, YD = 0.9144, MI = 1609.344, SHAKU = 10 / 33, GN = 9.80665, LB = 0.45359237;
  var USGAL = 231 * IN * IN * IN, UKGAL = 0.00454609, SHO = 2401 / 1331000, TSUBO = 400 / 121;
  /* 基本単位 (m, m², m³, kg, m/s, Pa, J, ビット, ビット毎秒) に直した値 */
  var U = {
    m: 1, mm: 0.001, cm: 0.01, km: 1000, inch: IN, ft: FT, yard: YD, mile: MI, nmi: 1852,
    shaku: SHAKU, sun: SHAKU / 10, bu: SHAKU / 100, jo: SHAKU * 10, ken: SHAKU * 6, cho: SHAKU * 360, ri: SHAKU * 12960, kujira: 25 / 66,
    m2: 1, cm2: 0.0001, km2: 1e6, are: 100, ha: 10000, tsubo: TSUBO, se: TSUBO * 30, tan: TSUBO * 300, chobu: TSUBO * 3000, tatami: 1.62,
    sqin: IN * IN, sqft: FT * FT, sqyd: YD * YD, sqmile: MI * MI, acre: 4840 * YD * YD,
    m3: 1, L: 0.001, mL: 1e-6, cc: 1e-6, cuyd: YD * YD * YD, in3: IN * IN * IN, ft3: FT * FT * FT,
    usgal: USGAL, ukgal: UKGAL, usfloz: USGAL / 128, ukfloz: UKGAL / 160, uspint: USGAL / 8, ukpint: UKGAL / 8, usquart: USGAL / 4,
    barrel: USGAL * 42, sho: SHO, go: SHO / 10, shakuv: SHO / 100, to: SHO * 10, koku: SHO * 100,
    oosaji: 15e-6, kosaji: 5e-6, cupjp: 200e-6, uscup: USGAL / 16, ustbsp: USGAL / 256, ustsp: USGAL / 768,
    kg: 1, g: 0.001, mg: 1e-6, ug: 1e-9, t: 1000, lb: LB, oz: LB / 16, grain: LB / 7000, troyoz: LB / 7000 * 480, carat: 0.0002,
    stone: LB * 14, shortton: LB * 2000, longton: LB * 2240, kan: 3.75, monme: 0.00375, kin: 0.6, komego: 0.15,
    ms: 1, kmh: 1000 / 3600, mpm: 1 / 60, knot: 1852 / 3600, mph: MI / 3600,
    Pa: 1, hPa: 100, kPa: 1000, MPa: 1e6, atm: 101325, mmHg: 101325 / 760, bar: 1e5, psi: LB * GN / (IN * IN), kgfcm2: GN / 0.0001,
    J: 1, kJ: 1000, MJ: 1e6, cal: 4.184, kcal: 4184, Wh: 3600, kWh: 3.6e6,
    bit: 1, "byte": 8, kB: 8e3, MB: 8e6, GB: 8e9, TB: 8e12, PB: 8e15, KiB: 8 * 1024, MiB: 8 * 1048576, GiB: 8 * 1073741824, TiB: 8 * 1099511627776,
    bps: 1, kbps: 1e3, Mbps: 1e6, Gbps: 1e9, MBps: 8e6
  };
  function toK(v, u) {
    if (u === "K") return v;
    if (u === "C") return v + 273.15;
    if (u === "F") return (v + 459.67) / 1.8;
    return NaN;
  }
  function fromK(t, u) {
    if (u === "K") return t;
    if (u === "C") return t - 273.15;
    if (u === "F") return t * 1.8 - 459.67;
    return NaN;
  }
  function isTemp(u) { return u === "K" || u === "C" || u === "F"; }
  function convert(v, a, b) {
    if (isTemp(a)) return fromK(toK(v, a), b);
    if (!(a in U) || !(b in U)) return NaN;
    return v * U[a] / U[b];
  }
  /* 有効数字 sig 桁で四捨五入 (1以上は整数部を丸めない)、末尾の0を消し、3桁ごとにカンマ。lib.py の fmt と同じ手順 */
  function fmt(x, sig) {
    if (sig === undefined) sig = 6;
    if (x === 0) return "0";
    if (isNaN(x) || !isFinite(x)) return "—";
    var neg = x < 0, a = neg ? -x : x, d, n, t, z;
    if (a >= 1) {
      n = 0; t = a;
      while (t >= 1) { t /= 10; n++; }
      d = Math.max(0, sig - n);
    } else {
      z = 0;
      while (a * Math.pow(10, z + 1) < 1) z++;
      d = sig + z;
    }
    d = Math.min(d, 12);
    var r = Math.floor(a * Math.pow(10, d) * (1 + 1e-13) + 0.5);
    var s = String(r), ip, fp;
    if (d > 0) {
      while (s.length < d + 1) s = "0" + s;
      ip = s.substring(0, s.length - d);
      fp = s.substring(s.length - d).replace(/0+$/, "");
    } else { ip = s; fp = ""; }
    ip = ip.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    var out = ip + (fp ? "." + fp : "");
    if (neg && out !== "0") out = "-" + out;
    return out;
  }
  /* cm → [フィート, インチ(小数1桁), フィート, インチ(整数)] */
  function ftin(cm) {
    var x = cm / 2.54, ft = Math.floor(x / 12), inch = x - ft * 12;
    var i1 = Math.floor(inch * 10 + 0.5) / 10, f1 = ft, i0 = Math.floor(inch + 0.5), f0 = ft;
    if (i1 >= 12) { f1 = ft + 1; i1 -= 12; }
    if (i0 >= 12) { f0 = ft + 1; i0 -= 12; }
    return [f1, i1, f0, i0];
  }
  return { U: U, convert: convert, fmt: fmt, ftin: ftin, isTemp: isTemp };
})();
