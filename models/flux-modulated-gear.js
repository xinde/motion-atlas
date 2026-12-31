import {
  model,
  range,
  bench,
  disc,
  dark,
  group,
  iron,
  ring,
  paint,
  PI,
  sector,
  teal,
  orange,
  TAU,
  steel,
  deg,
  tag,
} from '../lib/solid.js'
import { pillar, ceramic, stud } from '../lib/assemblies/exhibit.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 16,
  cat: '电磁',
  facets: { motion: ['旋转 → 旋转'], purpose: ['减速', '动力传递'], scene: ['工业传动', '风能与水能'] },
  title: '调磁式同轴磁齿轮',
  type: '旋转 → 旋转',
  desc: '两圈磁极之间隔着两道空气隙和一圈静止铁片，内外转子仍能反向变速。',
  detail:
    '橙色与蓝绿色分别标出交替磁极。中间铁片数等于内外极对数之和，固定调制环时，外圈每转过一对磁极，内圈也扫过一对磁极。按理想同步关系演示，不计算漏磁和失步。',
  tryIt: [
    '保持内圈极对数不变，增加外圈极对数。追踪两个白点，比较内圈转一周时外圈转过的角度。',
    'Hold the inner pole count fixed. Add outer poles and follow the white marks during one full input turn.',
  ],
  reading: [
    {
      label: 'K. Atallah and D. Howe · IEEE Transactions on Magnetics (2001)',
      url: 'https://doi.org/10.1109/20.951324',
    },
  ],
  english: {
    title: 'Coaxial magnetic gear',
    summary: 'Two air gaps and a stationary steel ring separate magnetic rotors turning at different speeds.',
    detail:
      'The modulator has as many steel pieces as the sum of the two pole-pair counts. With the modulator fixed, the rotors pass equal numbers of pole pairs in opposite directions. This ideal ratio excludes magnetic leakage and slip.',
    keywords: 'Atallah|magnetic gearing|flux modulation',
  },
  keywords: '非接触传动 磁极对数 磁力齿轮 调制环',
  angle: 47,
  viewDirection: [3, 4, 14],
  controls: [range('内圈极对数', 2, 5, 1, 3), range('外圈极对数', 7, 15, 1, 11)],
  build(g, [fast, slow]) {
    bench(g, -2.485, 5.989, 3.273)
    pillar(g, 0, -2.485, 0, -0.974, 0.618, 0.567)
    disc(g, dark, 0, 0, -0.502, 2.143, 0.318)
    const inner = group(g),
      outer = group(g)
    disc(inner, iron, 0, 0, -0.112, 0.912, 0.431)
    ring(outer, paint, 0, 0, -0.102, 2.273, 2.04, 0.454)
    function magnets(p, r, R, gp) {
      for (let i = 0; i < 2 * p; i++) {
        const a = (i * PI) / p
        sector(gp, i % 2 ? teal : orange, 0, 0, -0.054, R, r, a + 0.018, a + PI / p - 0.018, 0.514, 0.006)
      }
      disc(gp, ceramic, (r + R) / 2, 0, 0.222, 0.074, 0.043)
    }
    magnets(fast, 0.921, 1.228, inner)
    magnets(slow, 1.731, 2.031, outer)
    const fixed = group(g)
    for (let i = 0; i < fast + slow; i++) {
      const a = (i * TAU) / (fast + slow)
      sector(
        fixed,
        steel,
        0,
        0,
        -0.087,
        1.641,
        1.319,
        a + 0.026,
        a + (TAU / (fast + slow)) * 0.729,
        0.473,
        0.008
      )
    }
    disc(inner, teal, 0, 0, 0.122, 0.461, 0.102)
    stud(inner, 0, 0, 0.179, 0.162)
    return measured(
      t => {
        inner.rotation.z = t
        outer.rotation.z = (-t * fast) / slow
      },
      '外圈转过角度',
      () => outer.rotation.z / deg,
      '°',
      tag('高速磁环', inner, 0.978, 0.239, 0.231, -1),
      tag('低速磁环', outer, 1.765, 0.362, 0.227),
      tag('调磁铁片', fixed, -0.341, 1.461, 0.212, -1)
    )
  },
})
