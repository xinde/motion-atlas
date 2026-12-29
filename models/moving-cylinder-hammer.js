import {
  TAU,
  sin,
  cos,
  sqrt,
  min,
  xy,
  face,
  deg,
  model,
  range,
  group,
  post,
  bench,
  box,
  rodY,
  pin,
  pulley,
  tag,
  brass,
  dark,
  iron,
} from '../lib/solid.js'
import { barrel, bandY } from '../lib/pumps.js'
import { connecting } from '../lib/linkage.js'
import { anvil, hammer } from '../lib/assemblies/power-hammers.js'

export default model({
  refs: [471],
  cat: '气动',
  facets: {
    motion: ['旋转 → 直线', '流体 → 机械运动'],
    purpose: ['切削与成形', '往复驱动'],
    scene: ['金属加工'],
    also: ['连杆', '活塞'],
  },
  title: '活动缸空气锤',
  type: '曲柄回转 → 迟滞锤击',
  desc: '曲柄先带动缸体，缸内空气像弹簧一样传力。活塞随缸运动，却又能相对缸体继续下行。',
  detail:
    '比较外缸和锤头到达最低点的时刻。模型以曲柄连杆闭环计算缸体位置，叠加可调相位差模拟空气弹性产生的相对运动，未求解压力方程。',
  english: {
    title: 'Moving-cylinder hammer',
    summary:
      'The crank moves the cylinder first. Air acts like a spring, letting the piston keep moving down inside it.',
    detail:
      'Compare when the cylinder and hammer reach their lowest positions. A closed crank linkage sets the cylinder height. An adjustable phase lag approximates the relative motion due to air compression, without solving for pressure.',
  },
  controls: [range('曲柄半径', 0.319, 0.625, 0.003, 0.484), range('相对滞后', 14, 46, 1, 27, '°')],

  build(g, [r, v]) {
    const y = 2.737,
      L = 1.837,
      H = 1.997,
      k = 1.346
    const cy = t => y + r * sin(t) - sqrt(L * L - (r * cos(t)) ** 2) - k
    const py = t => cy(t) + r * (sin(t - v * deg) - sin(t)) * 0.729
    const top = min(...Array.from({ length: 512 }, (_, j) => py((j * TAU) / 512))) - H - 0.371
    const h = top - 0.681
    bench(g, h, 4.659, 4.099)
    post(g, 0, y, h, -1.436, -0.392)
    anvil(g, 0, h, top)
    const crank = pulley(g, 0, y, -0.661, r + 0.225, dark, 0.327, 0)
    pin(crank, r, 0, 0.141, 0.848)
    const moving = group(g)
    barrel(moving, 0, 0, 0, 0.484, 1.569)
    bandY(moving, dark, 0, -0.823, 0, 0.594, 0.143, 0.136)
    rodY(moving, iron, 0, 0.828, 0, 0.587, 0.136)
    for (const i of [-1, 1]) box(moving, dark, 0, 1.147, i * 0.276, 0.277, 0.611, 0.151)
    pin(moving, 0, k, -0.374, 0.373)
    const rod = connecting(g, brass, L, 0)
    const striker = hammer(g, 0, 0.484, H)
    return {
      move(t) {
        crank.rotation.z = t
        moving.position.y = cy(t)
        face(rod, [0, cy(t) + k], xy(0, y, r, t))
        striker.position.y = py(t)
      },
      labels: [tag('活动缸', moving, -0.441, 0.383, 0.36, -1), tag('活塞', striker, 0, 0, 0.472)],
    }
  },
})
