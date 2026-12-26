// 한국 음력(한국천문연구원 기준) ↔ 양력 변환, 1900~2049년 음력
// 표: 음력 연도별 "1월1일 양력 일련번호(1970-01-01=0, 36진수).윤달(16진수, 0=없음).달 길이 비트(36진수, 1=30일·0=29일, 윤달 포함 순서)"
// 생성: korean-lunar-calendar 0.3.6(MIT, KASI 데이터) 왕복 검사, 2026-12-07. 2027년은 천문연 달력자료 원문과 대조(아래 assert)
var LUNAR_FIRST = 1900, LUNAR_TABLE = '-jpd.8.4ia -jep.0.1g2 -j4v.0.2w5 -iv0.5.4ei -ikd.0.18r -iaj.0.23f -i0o.4.47q -hq0.0.12i -hg6.0.28p -h6b.2.4lu -gvn.0.1g2 -glt.6.5d1 -gb5.0.279 -g1b.0.217 -frh.5.3ob -fgt.0.23x -f6y.0.12i -ex4.2.295 -emg.0.2ax -ecl.7.5ea -e1x.0.2oi -ds3.0.2lh -di9.5.571 -d7l.0.1ue -cxr.0.j9 -cnx.4.4a5 -cd8.0.1ck -c3e.0.2p5 -btj.2.5ua -biv.0.2vm -b91.6.2li -aye.0.10n -aok.0.21j -aep.5.3p2 -a41.0.256 -9u6.0.1ck -9kc.3.2w9 -99o.0.1ft -8zu.7.4gj -8p6.0.237 -8fc.0.10r -85i.6.21n -7uu.0.1v1 -7kz.0.296 -7b4.4.5ec -70g.0.2as -6qm.0.289 -6gs.2.58z -664.0.239 -5wa.7.46j -5lm.0.10t -5bs.0.23x -51x.5.48a -4r9.0.2pe -4he.0.2p0 -47k.3.5s9 -3ww.0.2mi -3n2.8.591 -3ce.0.23a -32k.0.11y -2sq.6.245 -2i2.0.251 -287.0.1ci -1yd.4.2w5 -1np.0.2w5 -1du.0.2tm -140.3.2hi -td.0.23f -ji.7.47q -8u.0.12i 10.0.28p av.5.4lu lj.0.1g2 vd.0.1et 157.4.4ej 1fv.0.217 1pp.8.3or 20d.0.j1 2a7.0.12j 2k2.6.295 2uq.0.2p5 34l.0.2oi 3ef.4.5d1 3p3.0.2lh 3yx.a.571 49l.0.21i 4jf.0.ja 4t9.6.4a5 53y.0.1ck 5ds.0.2p5 5nn.5.5ua 5yb.0.2vm 685.0.2li 6hz.3.21i 6sm.0.21j 72h.8.3p2 7d5.0.28q 7n0.0.1ck 7wu.5.2x5 87i.0.1ft 8hc.0.1ar 8r6.4.46f 91u.0.10r 9bo.0.21n 9lj.2.47u 9w7.0.oa a61.7.5ed agq.0.2as aqk.0.289 b0e.5.58z bb2.0.239 bkw.0.10t buq.3.21p c5e.0.23x cf9.9.4a2 cpx.0.15e czr.0.2p1 d9m.5.5sa dka.0.2mi du4.0.239 e3y.4.46l eem.0.11y eog.0.245 eyb.2.4a2 f8z.0.1ci fit.6.2w5 fth.0.2w5 g3c.0.2tm gd6.5.2hi gnt.0.2hn gxo.0.122 h7i.3.251 hi6.0.295 hs1.b.4lu i2p.0.1g2 icj.0.279 imd.6.4ej ix1.0.217 j6v.0.x7 jgp.5.123 jrd.0.12l k18.0.295 kb3.2.5ea klr.0.2oi kvl.7.5r9 l69.0.2lh lg3.0.219 lpx.5.431 m0l.0.ja maf.0.14l'.split(' ').map(function (s) {
  var p = s.split('.'), bits = parseInt(p[2], 36), leap = parseInt(p[1], 16), n = leap ? 13 : 12, months = [];
  for (var i = 0; i < n; i++) months.push(bits & (1 << i) ? 30 : 29);
  return { start: parseInt(p[0], 36), leap: leap, months: months };
});
var GAN = '갑을병정무기경신임계', JI = '자축인묘진사오미신유술해', TTI = '쥐소호랑이토끼용뱀말양원숭이닭개돼지'.match(/원숭이|호랑이|돼지|토끼|[쥐소용뱀말양닭개]/g);
function dayNum(y, m, d) { return Math.round(Date.UTC(y, m - 1, d) / 864e5); }
function fromDayNum(n) { var t = new Date(n * 864e5); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; }
// 달 순서 i → {month, leap}
function monthAt(Y, i) { var L = Y.leap; return !L || i < L ? { month: i + 1, leap: false } : i === L ? { month: L, leap: true } : { month: i, leap: false }; }
function solarToLunar(y, m, d) {
  var n = dayNum(y, m, d);
  if (y < 1900 || y > 2050) return null;
  for (var k = LUNAR_TABLE.length - 1; k >= 0; k--) {
    var Y = LUNAR_TABLE[k]; if (n < Y.start) continue;
    var off = n - Y.start;
    for (var i = 0; i < Y.months.length; i++) {
      if (off < Y.months[i]) { var mm = monthAt(Y, i); return { year: LUNAR_FIRST + k, month: mm.month, leap: mm.leap, day: off + 1, monthDays: Y.months[i] }; }
      off -= Y.months[i];
    }
    return null;  // 표 마지막 해 다음 (2050년 음력)
  }
  return null;
}
// 없는 날짜(윤달이 없는 해의 윤달, 작은달 30일)는 null
function lunarToSolar(y, m, d, leap) {
  var Y = LUNAR_TABLE[y - LUNAR_FIRST]; if (!Y || m < 1 || m > 12 || d < 1) return null;
  if (leap && Y.leap !== m) return null;
  var idx = m - 1 + (Y.leap && (m > Y.leap || (leap && m === Y.leap)) ? 1 : 0), n = Y.start;
  if (d > Y.months[idx]) return null;
  for (var i = 0; i < idx; i++) n += Y.months[i];
  return fromDayNum(n + d - 1);
}
function yearGanji(ly) { var i = ((ly - 4) % 60 + 60) % 60; return { name: GAN[i % 10] + JI[i % 12], tti: TTI[i % 12] }; }
// 일진: 2027-02-07(음력 1월 1일)이 정사(丁巳)일 — 천문연 달력자료
function dayGanji(y, m, d) { var i = ((53 + dayNum(y, m, d) - dayNum(2027, 2, 7)) % 60 + 60) % 60; return GAN[i % 10] + JI[i % 12]; }
// 음력 기념일의 그해 양력 날짜. 관행: 작은달이라 30일이 없으면 29일, 윤달 생일은 평달로 지낸다
function anniversary(ly, m, d) {
  var s = lunarToSolar(ly, m, d, false), note = '';
  if (!s && d === 30) { s = lunarToSolar(ly, m, 29, false); note = '그해 ' + m + '월은 29일까지라 29일로 표시'; }
  return s ? { date: s, note: note } : null;
}

if (typeof module !== 'undefined' && require.main === module) {
  var a = require('assert');
  // 한국천문연구원 2027 달력자료: 음력 각 달 1일의 양력 날짜(윤달 없음)
  var kasi2027 = ['2-7', '3-8', '4-7', '5-6', '6-5', '7-4', '8-2', '9-1', '9-30', '10-29', '11-28', '12-28'];
  kasi2027.forEach(function (md, i) { var s = lunarToSolar(2027, i + 1, 1, false); a.strictEqual(s.m + '-' + s.d, md); });
  a.strictEqual(LUNAR_TABLE[2027 - 1900].leap, 0);
  a.deepStrictEqual(LUNAR_TABLE[2027 - 1900].months.map(function (x) { return x === 30 ? '대' : '소'; }).join(''), '소대소대소소대소소대대대');
  var c = lunarToSolar(2027, 8, 15, false); a.deepStrictEqual(c, { y: 2027, m: 9, d: 15 });   // 2027 추석
  a.deepStrictEqual(lunarToSolar(2027, 1, 15, false), { y: 2027, m: 2, d: 21 });             // 정월대보름
  a.deepStrictEqual(lunarToSolar(2026, 1, 1, false), { y: 2026, m: 2, d: 17 });              // 2026 설날
  a.strictEqual(dayGanji(2027, 2, 7), '정사'); a.strictEqual(dayGanji(2027, 3, 8), '병술'); a.strictEqual(dayGanji(2027, 9, 30), '임자');
  a.deepStrictEqual(yearGanji(2027), { name: '정미', tti: '양' }); a.deepStrictEqual(yearGanji(2026), { name: '병오', tti: '말' });
  // 한·중 음력이 갈린 달: 2017-02-26은 한국 음력 2월 1일(중국력은 1월 30일)
  a.deepStrictEqual(solarToLunar(2017, 2, 26), { year: 2017, month: 2, leap: false, day: 1, monthDays: 30 });
  // 윤달: 2025 윤6월 1일 = 7/25, 2023 윤2월 1일 = 3/22
  a.deepStrictEqual(solarToLunar(2025, 7, 25), { year: 2025, month: 6, leap: true, day: 1, monthDays: 29 });
  a.deepStrictEqual(lunarToSolar(2023, 2, 1, true), { y: 2023, m: 3, d: 22 });
  a.strictEqual(lunarToSolar(2027, 6, 1, true), null);   // 2027엔 윤6월 없음
  a.strictEqual(lunarToSolar(2027, 1, 30, false), null); // 2027 1월은 작은달
  a.deepStrictEqual(anniversary(2027, 1, 30), { date: { y: 2027, m: 3, d: 7 }, note: '그해 1월은 29일까지라 29일로 표시' });
  // 페이지 본문 예시 1~3
  a.deepStrictEqual([2026, 2027, 2028, 2029].map(function (y) { var d = anniversary(y, 5, 15).date; return d.m + '/' + d.d; }), ['6/29', '6/19', '6/7', '6/26']);
  a.strictEqual(LUNAR_TABLE[2028 - 1900].leap, 5);
  a.deepStrictEqual(solarToLunar(1995, 3, 10), { year: 1995, month: 2, leap: false, day: 10, monthDays: 30 });
  a.deepStrictEqual(yearGanji(1995), { name: '을해', tti: '돼지' });
  a.deepStrictEqual(anniversary(2027, 3, 30).date, { y: 2027, m: 5, d: 5 }); a.deepStrictEqual(anniversary(2028, 3, 30), { date: { y: 2028, m: 4, d: 24 }, note: '' });
  a.deepStrictEqual(lunarToSolar(2026, 8, 15, false), { y: 2026, m: 9, d: 25 }); a.deepStrictEqual(lunarToSolar(2026, 4, 8, false), { y: 2026, m: 5, d: 24 });
  // 왕복: 1900-01-31 ~ 2049년 음력 끝까지 모든 날
  var last = LUNAR_TABLE[LUNAR_TABLE.length - 1], end = last.start + last.months.reduce(function (s, x) { return s + x; }, 0);
  for (var n = LUNAR_TABLE[0].start; n < end; n++) { var t = fromDayNum(n), l = solarToLunar(t.y, t.m, t.d); a.deepStrictEqual(lunarToSolar(l.year, l.month, l.day, l.leap), t); }
  // 본문 예시 4(2026-12-27): 음력 11월 26일
  a.deepStrictEqual(lunarToSolar(2026, 11, 26, false), { y: 2027, m: 1, d: 3 }); a.deepStrictEqual(lunarToSolar(2027, 11, 26, false), { y: 2027, m: 12, d: 23 }); a.deepStrictEqual(lunarToSolar(2028, 11, 26, false), { y: 2029, m: 1, d: 10 });
  console.log('ok 음력 검증 통과', fromDayNum(LUNAR_TABLE[0].start), fromDayNum(end - 1));
}
