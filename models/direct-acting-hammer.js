import {
  TAU,
  cos,
  mod,
  sqrt,
  clamp,
  smooth,
  xy,
  face,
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
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
  teal,
} from '../lib/solid.js'
import { flow, pipe, vapor } from '../lib/flow.js'
import { barrel, bandY } from '../lib/pumps.js'
import { connecting } from '../lib/linkage.js'
import { anvil, hammer } from '../lib/assemblies/power-hammers.js'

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

export default model({
  refs: [470, 472],
  cat: '气动',
  facets: {
    motion: ['流体 → 机械运动', '直线 → 直线'],
    purpose: ['切削与成形', '往复驱动'],
    scene: ['金属加工'],
    also: ['活塞'],
  },
  title: '直动锻锤',
  type: '活塞往复 → 抬锤打击',
  desc: '汽缸把锤头抬到上方，换向后锤头迅速落回砧面。切换气源，可观察独立压气泵与储气罐的布置。',
  detail:
    '蒸汽锤进汽抬升，泄汽后落下。压缩空气型在左边增加曲柄压气机，气体经储气罐进入工作缸。示意按相位给出升降节奏，忽略碰撞变形。',
  english: {
    title: 'Direct-acting hammer',
    summary:
      'A cylinder lifts the hammer before it drops onto the anvil. Switch to compressed air to see the pump and tank.',
    detail:
      'Steam lifts the hammer and venting lets it fall. The compressed-air version adds a crank-driven compressor on the left. Air travels through the receiver to the working cylinder. Phase sets the timing, and the model omits deformation on impact.',
    aliases: { 470: 'Steam hammer', 472: 'Pneumatic hammer' },
    keywords: 'power hammer|steam hammer|pneumatic hammer|forging',
  },
  controls: [
    pick('动力来源', ['蒸汽', '压缩空气']),
    range('锤头行程', 0.832, 1.825, 0.003, 1.471),
    range('活塞半径', 0.381, 0.645, 0.003, 0.495),
  ],
  presets: { 472: [1, 1.312, 0.486] },
  aliases: { 470: '蒸汽锤', 472: '压缩空气锤' },
  keywords: '气锤 汽锤 锻压',
  angle: 139,
  build(g, [compressed, L, r]) {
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
})
