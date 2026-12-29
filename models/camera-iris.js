import {
  TAU,
  PI,
  cos,
  deg,
  xy,
  rotate,
  T,
  model,
  range,
  tag,
  bench,
  ring,
  bolt,
  box,
  disc,
  plate,
  hole,
  slotPath,
  group,
  iron,
  dark,
  black,
  steel,
  orange,
  brass,
  bright,
  paint,
  round,
} from '../lib/solid.js'

// Each leaf turns about a fixed journal. In the drive ring frame the outer
// pin traces the slot below. Stagger the thin leaves axially like a real iris.
const R = 2.1,
  start = 54 * deg,
  edge = 0.18,
  drive = -0.245
const turn = (opening, s) => PI / 2 + start + opening * deg * s
function pinAt(opening, s) {
  const [x, y] = rotate([-0.395, -0.08], turn(opening, s))
  return [R + x, y]
}
export function irisPose(opening, t) {
  const s = (1 - cos(t)) / 2
  return {
    s,
    blade: turn(opening, s),
    ring: drive * s,
    diameter: 2 * (R * cos(start + opening * deg * s) - edge),
  }
}

export default model({
  refs: [],
  legacy: 13,
  modern: true,
  cat: '光学',
  facets: { motion: ['旋转 → 摆动'], purpose: ['通光调节'], scene: ['摄影与影像', '仪器仪表'], also: ['凸轮'] },
  title: '镜头虹膜光圈',
  type: '拨环旋转 → 孔径变化',
  desc: '转动橙色拨环，槽内的黄铜销牵动整圈叶片。切到正面，看看光孔怎样从大变小。',
  detail:
    '每片叶片都有一个固定支点和一个随动销。拨环的弧槽推动随动销，所有叶片一起偏转，内缘围成多边形。增加叶片数，孔形会更接近圆。模型错层放置叶片，省略了镜筒和镜片。',
  english: {
    title: 'Camera iris',
    summary:
      'The orange ring guides all the brass pins. Switch to the front view and watch the aperture close.',
    detail:
      'Each leaf turns about a fixed pivot. Its other pin rides in a slot in the control ring. Together the straight edges form a polygon that looks more circular with more leaves. The leaves are staggered in depth. Lens glass and barrel are omitted.',
    keywords: 'diaphragm|iris blades|camera lens|photography|aperture',
  },
  keywords: '相机 摄影 快门 镜头 叶片 收光 光阑 光圈 现代生活',
  angle: 83,
  controls: [range('光圈叶片数', 6, 8, 1, 8, ' 片'), range('叶片摆角', 12, 24, 1, 23, '°')],
  build(g, [count, swing]) {
    bench(g, -2.95, 6.13, 2.48)
    const fixed = group(g, 0, 0, -0.46)
    ring(fixed, paint, 0, 0, 0, 2.72, 1.09, 0.3)
    ring(fixed, black, 0, 0, 0.166, 2.69, 1.09, 0.038, 0.006)
    ring(fixed, bright, 0, 0, 0.58, 2.742, 2.662, 0.98, 0.012)
    ring(fixed, dark, 0, 0, 0.43, 2.772, 2.731, 0.42, 0.006)
    ring(fixed, steel, 0, 0, -0.163, 2.68, 2.54, 0.045)
    for (const x of [-1, 1]) {
      box(g, iron, x * 0.77, -2.77, -0.43, 0.56, 0.36, 0.96)
      box(g, paint, x * 0.77, -2.89, -0.38, 1, 0.12, 1.32)
      bolt(g, x * 0.77, -2.83, 0.1, 0.074, true)
    }
    const rim = group(g, 0, 0, 0.36)
    const rotor = new T.Shape()
    rotor.absarc(0, 0, 2.615, 0, TAU)
    hole(rotor, 0, 0, 2.24)
    const leaves = []
    const profile = new T.Shape()
    profile.moveTo(-0.39, 0.055)
    profile.lineTo(0, edge)
    profile.lineTo(2.51, edge)
    profile.quadraticCurveTo(2.64, 0.17, 2.64, 0.03)
    profile.lineTo(2.64, -0.42)
    profile.quadraticCurveTo(2.62, -0.696, 2.4, -0.696)
    profile.lineTo(1.42, -0.696)
    profile.quadraticCurveTo(0.96, -0.696, 0.32, -0.27)
    profile.lineTo(-0.39, -0.215)
    profile.absarc(-0.39, -0.08, 0.135, -PI / 2, PI / 2, true)
    profile.closePath()
    hole(profile, 0, 0, 0.084)
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count
      const [x, y] = xy(0, 0, R, a)
      const z = -0.23 + i * 0.049
      const leaf = group(g, x, y, z)
      plate(leaf, i === 0 ? brass : i % 2 ? iron : steel, profile, 0, 0, 0, 0.042, 0.003)
      disc(g, bright, x, y, (z - 0.28) / 2, 0.071, z + 0.28 + 0.058, 24)
      disc(g, paint, x, y, z + 0.035, 0.101, 0.022, 20)
      disc(leaf, brass, -0.395, -0.08, (0.493 - z) / 2, 0.065, 0.493 - z, 24)
      disc(leaf, bright, -0.395, -0.08, 0.51 - z, 0.082, 0.035, 24)
      leaves.push(leaf)
      const slot = Array.from({ length: 17 }, (_, k) => rotate(pinAt(swing, k / 16), a - (drive * k) / 16))
      rotor.holes.push(slotPath(slot, 0.083))
      const [u, v] = xy(0, 0, 2.414, a - 0.305)
      disc(rim, dark, u, v, 0.105, 0.052, 0.029, 24)
    }
    plate(rim, orange, rotor, 0, 0, 0, 0.183, 0.009)
    for (let i = 0; i < 48; i++) {
      const a = (TAU * i) / 48
      const [x, y] = xy(0, 0, 2.702, a)
      box(fixed, i % 6 ? iron : brass, x, y, 1.075, 0.061, i % 6 ? 0.018 : 0.036, 0.016, 0.004).rotation.z = a
    }
    return {
      move(t) {
        const pose = irisPose(swing, t)
        rim.rotation.z = pose.ring
        leaves.forEach((leaf, i) => {
          leaf.rotation.z = pose.blade + (TAU * i) / count
        })
      },
      labels: [
        tag('拨环', rim, -2.37, 0.47, 0.102, -1),
        tag('光圈叶片', leaves[0], 1.48, -0.2, 0.025),
        tag('随动销', leaves[2], -0.395, -0.08, 0.52 - leaves[2].position.z, -1),
      ],
      metric: '最小孔径 ' + round(irisPose(swing, PI).diameter),
    }
  },
})
