import {
  polygon,
  PI,
  cos,
  sin,
  group,
  bench,
  post,
  arm,
  pulley,
  sector,
  disc,
  box,
  ball,
  bore,
  model,
  range,
  pick,
  round,
  tag,
  steel,
  orange,
  brass,
  dark,
  iron,
  deg,
} from '../lib/solid.js'
import { cylinder, piston, mountCylinder } from '../lib/cylinder.js'
import { rack, profile } from '../lib/gears.js'
import { cord } from '../lib/bands.js'

export default model({
  refs: [334, 342],
  cat: '活塞',
  facets: {
    motion: ['摆动 → 直线', '机械运动 → 流体'],
    purpose: ['泵送', '往复驱动'],
    scene: ['泵与压缩机', '供水与灌溉'],
    also: ['连杆', '水泵'],
  },
  title: '弧头摇梁泵',
  type: '摇梁摆动 → 活塞升降',
  desc: '弧形端部随摇梁摆动，推动齿条或牵引吊链。活塞杆在整个行程中都沿竖直方向移动。',
  detail:
    '图 334 借背面滚轮保持齿条与扇齿啮合，342 采用圆弧链头。端部的节圆或绕链圆弧与摇梁支点同心，所以杆端位移正比于摆角。只展示传动部分，省略蒸汽和冷凝过程。',
  english: {
    title: 'Arch-head beam pump',
    summary:
      'A curved beam end drives a rack or pulls a chain. The piston rod moves vertically throughout the stroke.',
    detail:
      'In figure 334 a rear roller keeps the rack in mesh with a gear sector. Figure 342 uses a chain over an arc. Both curves share the beam pivot as their center, so rod travel is proportional to beam angle. The model omits the steam and condensation cycle.',
    aliases: { 334: 'Rack and beam', 342: 'Atmospheric beam pump' },
  },
  controls: [pick('端部形式', ['扇齿与齿条', '弧头与吊链']), range('摇梁摆角', 6, 17, 1, 12, '°')],
  aliases: { 334: '齿条摇梁', 342: '大气式链头摇梁泵' },
  presets: { 342: [1, 14] },
  build(g, [k, a]) {
    const R = 2.534,
      n = 56,
      m = (2 * R) / n,
      x = 0.383,
      X = x - R,
      H = 0.952,
      S = R * a * deg,
      y = H - 3.936,
      h = y - S - 0.813
    bench(g, h, 7.498, 3.262)
    post(g, x, H, h, -0.921, 0.711)
    const lever = group(g, x, H, 0)
    const bar = arm(lever, steel, 4.586, 0.341, 0.194, 0.174, { holes: [[R, 0, bore]], flat: true })
    bar.position.x = -R
    const axisX = k ? X : X - 0.194
    const p = piston(g, axisX, y, 0, 0.527, k ? 2.269 : 2.239)
    cylinder(g, axisX, y, 0, 0.527, 2 * S)
    mountCylinder(g, axisX, y, 0, h, 2 * S)
    let roll, chain
    if (k) {
      sector(lever, iron, 0, 0, 0, R - 0.053, R - 0.265, PI - 0.815, PI + 0.815, 0.363)
      chain = cord(g, brass, 0.038, 86)
      box(lever, dark, -R + 0.149, 0, 0.219, 0.189, 0.359, 0.141)
      ball(p, brass, 0, 2.303, 0, 0.119)
    } else {
      const outline = profile(n, m).filter(([x, y]) => x < 0 && Math.abs(Math.atan2(y, -x)) < 0.88)
      polygon(lever, iron, [...outline, [-0.37, 0]], 0, 0.293, [], 0)
      box(lever, dark, -1.213, 0, 0.185, 1.092, 0.23, 0.198)
      const row = rack(p, 0.194, 3.267, 0, 12, m, orange, 0.294, 0.185)
      row.rotation.z = -PI / 2
      row.position.y = 3.936
      post(g, X - 0.612, H, h, -0.701, 0.393, 0.104, 0.211)
      roll = pulley(g, X - 0.612, H, 0, 0.307, dark, 0.419, 0)
    }
    disc(bar, orange, 4.498, 0, 0, 0.205, 0.302)
    return {
      move(t) {
        const u = a * deg * sin(t)
        lever.rotation.z = u
        p.position.y = y - R * u
        if (roll) roll.rotation.z = (-u * R) / 0.307
        if (chain) {
          const len = 1.503 + R * u
          chain.setPath(v =>
            v < 0.5
              ? [X, H - (1 - 2 * v) * len, 0]
              : [x - R * cos((0.817 - u) * (2 * v - 1)), H + R * sin((0.817 - u) * (2 * v - 1)), 0]
          )
        }
      },
      labels: [tag('摇梁', bar, 3.496, 0, 0.091), tag('活塞', p, 0, 0, 0.543, -1, 1)],
      metric: '总行程 ' + round(2 * S),
    }
  },
})
