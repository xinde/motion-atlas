import {
  PI,
  TAU,
  cos,
  sin,
  group,
  box,
  sector,
  bolt,
  mesh,
  T,
  mat,
  model,
  range,
  pick,
  bench,
  tag,
  round,
  dark,
  bright,
  steel,
  black,
  orange,
  brass,
  paint,
  iron,
} from '../lib/solid.js'
import { sweep } from '../lib/helix.js'

const copper = mat(0xc36332, 0.73, 0.31)
const paper = mat(0x475666, 0.13, 0.56)
const opening = 1.27,
  end = TAU - 0.48

// A flexible annulus is clamped to the basket at the outside and to the
// moving assembly at the inside. Only the buffer changes during a cycle.
function suspension(g, m, ri, ro, z, height, folds) {
  const steps = 72,
    radial = folds * 10
  const geo = new T.BufferGeometry()
  const attr = new T.BufferAttribute(new Float32Array((steps + 1) * (radial + 1) * 3), 3)
  const index = []
  for (let i = 0; i <= steps; i++) {
    const a = opening + ((end - opening) * i) / steps
    for (let j = 0; j <= radial; j++) {
      const r = ri + ((ro - ri) * j) / radial,
        k = i * (radial + 1) + j
      attr.setXYZ(k, r * cos(a), r * sin(a), 0)
      if (i < steps && j < radial) index.push(k, k + 1, k + radial + 1, k + radial + 1, k + 1, k + radial + 2)
    }
  }
  geo.setAttribute('position', attr)
  geo.setIndex(index)
  const material = m.clone()
  material.userData.owned = true
  material.side = T.DoubleSide
  const o = mesh(g, geo, material)
  function move(d) {
    for (let j = 0; j <= radial; j++) {
      const s = j / radial
      const depth = z + height * sin(folds * PI * s) + d * (1 - s)
      for (let i = 0; i <= steps; i++) attr.setZ(i * (radial + 1) + j, depth)
    }
    attr.needsUpdate = true
    geo.computeVertexNormals()
    geo.computeBoundingBox()
    geo.computeBoundingSphere()
  }
  move(0)
  return { o, move }
}
export default model({
  refs: [],
  legacy: 16,
  modern: true,
  cat: '电磁',
  facets: { motion: ['电磁 → 直线'], purpose: ['往复驱动', '动力转换'], scene: ['音响与电子', '日用器具'] },
  title: '动圈扬声器',
  type: '电流换向 → 振膜往复',
  desc: '沿剖口看进去，橙铜色音圈在磁隙里来回移动。振膜跟着它走，外圈折环和内侧弹波一起弯曲。',
  detail:
    '音圈与振膜颈部固定。交变电流在磁场中产生轴向力，电流反向时受力也反向。折环和弹波的外缘固定在盆架上，内缘随音圈移动。为看清悬挂变形，模型放大了振幅，并用慢速正弦位移代替声学仿真。',
  english: {
    title: 'Moving-coil speaker',
    summary:
      'Watch the copper coil travel in the magnetic gap. The cone follows, flexing both its surround and inner suspension.',
    detail:
      'Alternating current reverses the axial force on the voice coil. The coil former drives the neck of the cone. The outer rim of each suspension stays on the basket while the inner rim moves. Slow sinusoidal motion exaggerates the travel to show deformation. Sound and magnetic forces are not simulated.',
    keywords: 'voice coil|loudspeaker|woofer|audio|suspension',
  },
  keywords: '音箱 喇叭 耳机 扬声器 低音 振膜 磁铁 音圈 现代生活',
  angle: 58,
  controls: [
    range('振膜振幅', 0.05, 0.22, 0.01, 0.19),
    pick('往复节拍', ['每周期一次', '每周期两次', '每周期三次'], 1),
  ],
  build(g, [amp, mode]) {
    bench(g, -2.94, 5.94, 3.47, 0, 0.156)
    box(g, paint, 0, -2.174, -0.79, 1.01, 1.55, 0.67)
    box(g, iron, 0, -2.86, -0.79, 1.67, 0.158, 1.205)
    sector(g, steel, 0, 0, -1.269, 1.471, 0, opening, end, 0.2)
    const magnet = sector(g, dark, 0, 0, -0.793, 1.365, 0.789, opening, end, 0.752)
    sector(g, steel, 0, 0, -0.307, 1.469, 0.651, opening, end, 0.22)
    sector(g, iron, 0, 0, -0.51, 0.454, 0, opening, end, 1.341)
    sector(g, paint, 0, 0, -0.018, 1.53, 1.447, opening, end, 0.476)
    const spider = suspension(g, brass, 0.557, 1.435, 0.172, 0.043, 10)
    const surround = suspension(g, black, 2.135, 2.458, 1.382, 0.133, 1)
    sector(g, iron, 0, 0, 1.29, 2.697, 2.487, opening, end, 0.233)
    sector(g, bright, 0, 0, 1.416, 2.71, 2.607, opening, end, 0.027, 0.006)
    for (let i = 0; i < 7; i++) {
      const a = opening + 0.13 + ((end - opening - 0.26) * i) / 6
      const beam = group(g)
      beam.rotation.z = a
      box(beam, dark, 2.013, 0, 0.657, 1.56, 0.258, 0.147, 0.026).rotation.y = -0.832
      box(beam, iron, 2.013, 0, 0.663, 1.52, 0.114, 0.177, 0.021).rotation.y = -0.832
      bolt(beam, 2.58, 0, 1.41, 0.064)
    }
    const moving = group(g)
    sector(moving, orange, 0, 0, -0.028, 0.55, 0.5, opening, end, 1.36, 0.004)
    for (let i = 0; i < 13; i++)
      sector(moving, copper, 0, 0, -0.566 + i * 0.048, 0.593, 0.55, opening, end, 0.043, 0.004)
    sector(moving, orange, 0, 0, 0.602, 0.688, 0.546, opening, end, 0.11)
    const cone = sweep(
      moving,
      paper,
      u => {
        const a = opening + (end - opening) * u
        return [
          [0.675, 0.585],
          [2.126, 1.349],
          [2.126, 1.415],
          [0.675, 0.652],
        ].map(([r, z]) => [r * cos(a), r * sin(a), z])
      },
      96
    )
    for (const r of [1.24, 1.32, 1.93]) {
      sector(moving, black, 0, 0, 0.654 + (r - 0.675) * 0.526, r + 0.028, r, opening, end, 0.032, 0.004)
    }
    // A shallow dust cap, cut back at the same azimuth as the cone.
    sweep(
      moving,
      black,
      u => {
        const a = opening + (end - opening) * u,
          points = []
        for (let j = 0; j <= 15; j++) {
          const r = 0.002 + (0.672 * j) / 15
          points.push([r * cos(a), r * sin(a), 0.94 - 0.301 * (j / 15) ** 2])
        }
        points.push([0.002 * cos(a), 0.002 * sin(a), 0.635])
        return points
      },
      56
    )
    return {
      move(t) {
        const d = amp * sin(t * (mode + 1))
        moving.position.z = d
        surround.move(d)
        spider.move(d)
      },
      labels: [
        tag('音圈', moving, 0.485, -0.329, -0.204),
        tag('振膜', cone, -1.172, 0.794, 1.069, -1),
        tag('永磁体', magnet, 1.056, -0.604, 0.16, 1, 1),
      ],
      metric: '峰峰行程 ' + round(2 * amp),
    }
  },
})
