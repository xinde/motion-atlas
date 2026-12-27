import {
  PI,
  TAU,
  sin,
  cos,
  mod,
  sqrt,
  min,
  clamp,
  smooth,
  xy,
  face,
  deg,
  model,
  range,
  pick,
  group,
  post,
  bench,
  box,
  rodY,
  ring,
  pin,
  pulley,
  bore,
  disc,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
  glass,
  teal,
} from '../lib/solid.js'
import { flow, pool, pipe, vapor } from '../lib/flow.js'
import { barrel, bandY } from '../lib/pumps.js'
import { vanes } from '../lib/runner.js'
import { bevel, lateral, gearbox, bevelAngle } from '../lib/bevel.js'
import { connecting } from '../lib/linkage.js'
import { screw } from '../lib/helix.js'

const thermal = model(
  469,
  '气动',
  '双水槽温差装置',
  '螺旋输气 → 气泡推动水轮',
  '左边螺杆把空气赶进管道，气泡从右边的叶轮下方升起。两边通过锥齿轮连接，构成原书提出的循环。',
  '这是历史构想的运动示意。即使气泡在热水中会膨胀，也不能据此断定装置能够自行维持运转。模型由播放轴驱动，没有模拟能量收支或水温维持过程。',
  [range('螺旋圈数', 3, 6, 1, 4, ' 圈'), range('水轮叶片', 9, 18, 1, 14, ' 片')],
  (g, [n, k]) => {
    const h = -2.316,
      Y = 1.509
    bench(g, h, 8.458, 3.489)
    for (const i of [-1, 1]) pool(g, i * 2.009, -0.136, 0, 3.66, 2.94, 2.08)
    const base = group(g, 0, Y, 0)
    base.rotation.z = 0.75 * PI
    const input = gearbox(base),
      other = lateral(input, -1)
    const shaft = bevel(input, 18, 18, 0.055, steel)
    const output = bevel(other, 18, 18, 0.055, orange)
    for (const [i, a] of [
      [-1, input],
      [1, other],
    ]) {
      pin(a, 0, 0, 0.229, 3.613)
      ring(a, dark, 0, 0, 1.119, 0.316, bore, 0.271)
      const X = 1.119 / sqrt(2)
      box(g, paint, i * X, (h + Y - X) / 2, -0.985, 0.243, Y - X - h, 0.221)
      disc(g, iron, i * X, Y - X, -0.647, 0.091, 0.763)
    }
    const worm = screw(input, orange, 0, 0, 2.415, 0.177, 0.517, 2.126 / n, 2.127, {
      h: bore,
      width: 0.083,
      top: 0.041,
    })
    ring(input, glass, 0, 0, 2.415, 0.563, 0.526, 2.169)
    const rotor = group(other, 0, 0, 2.841)
    ring(rotor, brass, 0, 0, 0, 0.429, bore, 0.647)
    ring(rotor, steel, 0, 0, -0.288, 1.093, bore, 0.143)
    vanes(rotor, 0.422, 1.066, k, 0.262, 0, 0.441, orange, 0.071)
    const path = [
      [-2.497, -1.132, 0.29],
      [-2.84, -1.212, 0.714],
      [-3.423, -0.84, 0.791],
      [-3.431, 1.923, 0.81],
      [-3.153, 2.783, 0.811],
      [-1.713, 2.863, 0.811],
      [2.499, 2.863, 0.811],
      [3.446, 2.684, 0.811],
      [3.684, 0.153, 0.811],
      [3.594, -1.605, 0.811],
      [2.299, -1.77, 0.696],
      [2.163, -1.38, 0.668],
    ]
    pipe(g, path, 0.119)
    const air = flow(g, path, { count: 40, m: vapor, r: 0.057 })
    const stream = flow(
      g,
      [
        [2.163, -1.38, 0.668],
        [2.124, -0.883, 0.774],
        [2.063, 0.028, 0.899],
      ],
      { count: 8, m: vapor }
    )
    return {
      move(t) {
        shaft.rotation.z = worm.rotation.z = t
        output.rotation.z = rotor.rotation.z = bevelAngle(t, 18, 18, -1)
        air(t)
        stream(t * 2)
      },
      labels: [tag('输气螺杆', worm, 0.273, 0.168, 0, -1), tag('气泡轮', rotor, 0.749, 0, 0.218)],
    }
  }
)

function anvil(g, x, h, top) {
  const H = top - h
  box(g, iron, x, h + H * 0.246, 0, 1.458, H * 0.494, 1.276)
  box(g, paint, x, h + H * 0.662, 0, 1.073, H * 0.491, 0.987)
  box(g, steel, x, top - 0.089, 0, 1.316, 0.177, 0.947)
}
function hammer(g, x, r, L) {
  const p = group(g, x)
  rodY(p, brass, 0, 0, 0, r - 0.016, 0.369)
  rodY(p, steel, 0, 0, 0, r - 0.009, 0.117)
  rodY(p, bright, 0, -L / 2, 0, 0.127, L)
  rodY(p, dark, 0, -L + 0.233, 0, 0.239, 0.29)
  box(p, orange, 0, -L, 0, 0.872, 0.513, 0.852)
  box(p, dark, 0, -L - 0.304, 0, 0.818, 0.11, 0.788, 0.019)
  return p
}
function compressor(g, x, h) {
  const Y = 1.373,
    r = 0.366,
    L = 1.566
  post(g, x, Y, h, -1.319, -0.341)
  const crank = pulley(g, x, Y, -0.683, 0.633, orange, 0.318, 0)
  pin(crank, r, 0, 0.147, 1.295)
  const p = group(g, x)
  const y = Y - L - 1.259
  barrel(g, x, y, 0, 0.273, 1.239)
  box(g, dark, x, (h + y - 0.591) / 2, 0, 0.587, y - 0.591 - h, 0.614)
  rodY(p, steel, 0, -1.259, 0, 0.258, 0.218)
  rodY(p, bright, 0, -0.698, 0, 0.082, 1.113)
  ring(p, dark, 0, 0, 0, 0.181, bore, 0.165)
  const rod = connecting(g, brass, L, 0)
  // The fork and eye sit on separate axial planes.
  rod.position.z = 0.428
  pin(p, 0, 0, -0.133, 0.581)
  const pipeway = [
    [x + 0.272, y - 0.509, 0],
    [x + 0.658, y - 0.509, 0],
    [x + 0.891, y - 0.483, 0],
    [x + 0.92, y + 0.296, 0],
  ]
  pipe(g, pipeway, 0.113)
  const air = flow(g, pipeway, { m: vapor, count: 7 })
  return t => {
    crank.rotation.z = t
    const A = xy(x, Y, r, t),
      B = [x, A[1] - sqrt(L * L - (r * cos(t)) ** 2)]
    p.position.y = B[1]
    face(rod, A, B)
    air(t * 3, cos(t) < 0)
  }
}
const steamHammer = model(
  [470, 472],
  '气动',
  '直动锻锤',
  '活塞往复 → 抬锤打击',
  '汽缸把锤头抬到上方，换向后锤头迅速落回砧面。切换气源，可观察独立压气泵与储气罐的布置。',
  '蒸汽锤进汽抬升，泄汽后落下。压缩空气型在左边增加曲柄压气机，气体经储气罐进入工作缸。示意按相位给出升降节奏，忽略碰撞变形。',
  [
    pick('动力来源', ['蒸汽', '压缩空气']),
    range('锤头行程', 0.832, 1.825, 0.003, 1.471),
    range('活塞半径', 0.381, 0.645, 0.003, 0.495),
  ],
  (g, [compressed, L, r]) => {
    const x = compressed ? 1.542 : 0,
      Y = 0.941,
      H = 2.639,
      top = Y - L / 2 - H - 0.373,
      h = top - 0.713
    bench(g, h, compressed ? 7.896 : 4.582, 3.656)
    anvil(g, x, h, top)
    barrel(g, x, Y, 0, r, L + 0.661)
    bandY(g, dark, x, Y - 0.358 - L / 2, 0, r + 0.168, 0.151, 0.134)
    rodY(g, dark, x, Y + 0.376 + L / 2, 0, r + 0.153, 0.141)
    for (const i of [-1, 1]) {
      box(g, paint, x + i * 1.023, (Y + 1.369 + h) / 2, -0.668, 0.358, Y + 1.369 - h, 0.473)
      box(g, iron, x + (i * (r + 1.136)) / 2, Y, -0.413, 1.072 - r, 0.271, 0.648)
    }
    const striker = hammer(g, x, r, H)
    let drive
    if (compressed) {
      drive = compressor(g, -2.642, h)
      rodY(g, iron, -1.343, h + 0.606, 0, 0.56, 1.212)
      rodY(g, teal, -1.343, h + 1.855, 0, 0.449, 1.994)
      for (const i of [-1, 1]) bandY(g, brass, -1.343, h + 1.855 + i * 0.756, 0, 0.476, 0.412, 0.122)
      pipe(
        g,
        [
          [-1.343, h + 2.834, 0],
          [-1.342, 1.062, 0],
          [-1.185, 1.611, 0],
          [x - r, 1.611, 0],
        ],
        0.108,
        steel
      )
    }
    return {
      move(t) {
        const u = mod(t) / TAU,
          f = smooth(clamp(u / 0.569, 0, 1)) - clamp((u - 0.68) / 0.298, 0, 1) ** 2
        striker.position.y = Y - L / 2 + L * f
        drive?.(2 * t)
      },
      labels: [tag('活塞', striker, 0, 0.155, r, -1), tag('锤头', striker, 0, -H, 0.427)],
    }
  },
  {
    presets: { 472: [1, 1.312, 0.486] },
    aliases: { 470: '蒸汽锤', 472: '压缩空气锤' },
    keywords: '气锤 汽锤 锻压',
    angle: 139,
  }
)

const moving = model(
  471,
  '气动',
  '活动缸空气锤',
  '曲柄回转 → 迟滞锤击',
  '曲柄先带动缸体，缸内空气像弹簧一样传力。活塞随缸运动，却又能相对缸体继续下行。',
  '比较外缸和锤头到达最低点的时刻。模型以曲柄连杆闭环计算缸体位置，叠加可调相位差模拟空气弹性产生的相对运动，未求解压力方程。',
  [range('曲柄半径', 0.319, 0.625, 0.003, 0.484), range('相对滞后', 14, 46, 1, 27, '°')],
  (g, [r, v]) => {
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
  }
)
export default [thermal, steamHammer, moving]
