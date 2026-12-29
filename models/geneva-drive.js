import {
  T,
  PI,
  TAU,
  sin,
  cos,
  atan2,
  asin,
  acos,
  round,
  clamp,
  group,
  model,
  range,
  pick,
  bench,
  post,
  sector,
  plate,
  hole,
  disc,
  ring,
  pin,
  tag,
  orange,
  iron,
  dark,
  brass,
  bore,
} from '../lib/solid.js'

function star(g, x, y, z, d, n, rho, width, stop = false, m = iron) {
  const a = PI / n,
    r = d * sin(a),
    R = d * cos(a) - 0.015,
    step = 2 * a,
    root = d - r - 0.017
  const delta = asin(width / R)
  const flank = acos((d * d + R * R - rho * rho) / (2 * d * R))
  const phi = acos((d * d + rho * rho - R * R) / (2 * d * rho))
  const part = group(g, x, y, z),
    s = new T.Shape()
  s.moveTo(R * cos(delta), R * sin(delta))
  for (let i = 0; i < n; i++) {
    const u = i * step,
      c = u + a
    if (stop && i === n - 1) {
      s.absarc(0, 0, R, u + delta, u + step - delta)
      disc(part, orange, (R - 0.18) * cos(c), (R - 0.18) * sin(c), 0.192, 0.072, 0.026)
    } else {
      s.absarc(0, 0, R, u + delta, c - flank)
      s.absarc(d * cos(c), d * sin(c), rho, c + PI + phi, c + PI - phi, true)
      s.absarc(0, 0, R, c + flank, u + step - delta)
    }
    const j = u + step
    s.absarc(root * cos(j), root * sin(j), width, j - PI / 2, j - PI * 1.5, true)
    s.lineTo(R * cos(j + delta), R * sin(j + delta))
    const rr = Math.min(root * sin(a) * 0.57, (d - rho) * 0.185)
    if (rr > 0.105) hole(s, 0.635 * (d - rho) * cos(c), 0.635 * (d - rho) * sin(c), rr)
  }
  hole(s, 0, 0, bore + 0.009)
  plate(part, m, s, 0, 0, 0, 0.36, 0.009)
  ring(part, dark, 0, 0, 0.208, 0.319, bore, 0.056, 0.009)
  return part
}

export function indexAngle(t, n) {
  const a = PI / n,
    half = PI / 2 - a,
    rev = Math.floor((t + PI) / TAU)
  const u = clamp(t - TAU * rev, -half, half)
  return PI + atan2(-sin(a) * sin(u), 1 - sin(a) * cos(u)) - rev * 2 * a
}

export default model({
  refs: [68, 212, 215, 69, 241],
  cat: '间歇',
  facets: {
    motion: ['旋转 → 间歇'],
    purpose: ['分度', '锁定与释放'],
    scene: ['自动化', '机床', '钟表', '仪器仪表'],
  },
  title: '槽轮机构',
  type: '连续旋转 → 间歇旋转',
  desc: '拨销进入径向槽，带动槽轮转过一格。销离开后，锁止弧挡住槽轮，防止它继续转动。',
  detail:
    '图 68、69 和 241 都由一个驱动齿拨过一格。为便于比较，统一采用圆头拨销与径槽，省略原图的齿廓差异。拨销刚进槽和即将出槽时，速度方向沿着槽，槽轮转速为零。图 212 和 215 用于限制上弦圈数，切到限位模式可以看到未切出的那段锁止弧和回程。',
  english: {
    title: 'Geneva mechanism',
    summary:
      'The drive pin enters a radial slot and advances the wheel one step. A locking arc holds it between steps.',
    detail:
      'In Figs. 68, 69 and 241 a single tooth advances the wheel. All three use a round pin and radial slots here to simplify comparison. At entry and exit the pin moves along the slot, so the wheel is momentarily at rest. Figs. 212 and 215 limit winding turns. Select the stop setting to see the uncut arc and the return motion.',
    aliases: {
      68: 'Single-pin Geneva drive',
      69: 'Single-tooth indexer',
      212: 'Geneva stop',
      215: 'Limited-travel Geneva',
      241: 'Single-tooth driver',
    },
    keywords: 'Maltese cross|Geneva drive|intermittent indexing',
  },
  controls: [
    range('径向槽数', 4, 16, 1, 6, ' 槽'),
    range('轴心距', 2.38, 2.98, 0.01, 2.63),
    pick('运转方式', ['连续分度', '上弦限位']),
  ],
  legacy: 3,
  angle: 332,
  aliases: {
    68: '单齿分度槽轮',
    212: '日内瓦止动器',
    215: '缺弧限位槽轮',
    69: '单齿间歇轮',
    241: '单齿拨轮',
  },
  presets: { 212: [5, 2.63, 1], 215: [8, 2.63, 1], 69: [16, 2.63, 0], 241: [12, 2.63, 0] },
  keywords: '马耳他十字 日内瓦 间歇分割 Geneva',
  build(g, [n, d, stop]) {
    const a = PI / n,
      r = d * sin(a),
      R = d * cos(a),
      L = r + 0.185,
      x = -(d + R - L) / 2,
      X = x + d,
      h = -Math.max(R, L) - 0.222
    const rho = 0.687 * r,
      w = Math.min(0.123, r * 0.196),
      beta = PI / 2 - a
    bench(g, h, L + d + R + 0.742, 3.02)
    post(g, x, 0, h, -1.025, -0.162)
    post(g, X, 0, h, -1.025, 0.465)
    const drive = group(g, x, 0, -0.409)
    ring(drive, orange, 0, 0, 0, L, bore, 0.316, 0.018)
    ring(drive, brass, 0, 0, 0.166, L - 0.062, L - 0.104, 0.021, 0.005)
    const gap = beta + acos((d * d + rho * rho - R * R) / (2 * d * rho)) + 0.029
    sector(drive, orange, 0, 0, 0.485, rho - 0.029, Math.min(0.179, 0.359 * r), gap, TAU - gap, 0.678, 0.006)
    pin(drive, r, 0, 0.163, 0.819, w - 0.014)
    const wheel = star(g, X, 0, 0.165, d, n, rho, w, stop)
    return {
      move(t) {
        const u = stop ? -beta + 0.015 + ((n - 1) * TAU + 2 * beta - 0.03) * (0.5 - 0.5 * cos(t)) : t
        drive.rotation.z = u
        wheel.rotation.z = indexAngle(u, n)
      },
      labels: [tag('拨销', drive, r, 0, 0.898, -1), tag('槽轮', wheel, 0, 0, 0.365)],
      metric: '每次分度 ' + round(360 / n, 2) + '°',
    }
  },
})
