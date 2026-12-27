import {
  PI,
  sin,
  cos,
  atan2,
  sqrt,
  xy,
  round,
  group,
  model,
  pick,
  range,
  bench,
  post,
  arm,
  pin,
  slotted,
  box,
  rodX,
  place,
  face,
  pulley,
  tag,
  coil,
  iron,
  dark,
  orange,
  steel,
  bright,
  brass,
} from '../lib/solid.js'
import { lobed, centerline } from '../lib/pitch.js'
import { gear } from '../lib/gears.js'

const pair = model(
  [30, 33],
  '齿轮',
  '非圆齿轮传动',
  '匀速旋转 → 周期变速',
  '齿轮中心距保持不变，接触位置却会向两边移动。从动轮周期性地加速再减速。',
  '图 30 是印刷机中的方形轮，图 33 是椭圆轮。为保持定轴滚动，这里用二叶和四叶共轭节曲线近似这两种轮廓，沿节线按等弧长排齿。两轮每转一圈回到原相位，瞬时转速并不相等。',
  [
    pick('节曲线', ['圆角方形', '椭圆形']),
    range('变速幅度', 3, 13, 1, 11, '%'),
    pick('排齿密度', ['32 齿', '40 齿']),
  ],
  (g, [kind, v, f]) => {
    const k = kind ? 2 : 4,
      n = 32 + 8 * f,
      e = v / (kind ? 66 : 116),
      D = 3.337
    const curve = centerline(u => (D * 0.5 * (1 - e * e)) / (1 + e * cos(k * u)))
    const h = -2.382
    bench(g, h, 7.761)
    for (const x of [-D / 2, D / 2]) post(g, x, 0, h, -0.816, 0.311)
    const A = lobed(g, -D / 2, 0, 0, curve, n, orange)
    const B = lobed(g, D / 2, 0, 0, curve, n, iron, 0.5)
    return {
      move(t) {
        const u = t * k
        const phi = t - (2 * atan2(e * sin(u), 1 + e * cos(u))) / k
        A.rotation.z = t
        B.rotation.z = PI - PI / k - phi
      },
      labels: [tag('输入轮', A, 0, 0, 0.391, -1), tag('变速轮', B, 0, 0, 0.391)],
      metric: '每圈 ' + k + ' 次加速 · 峰值速比 ' + round((1 + e) / (1 - e)),
    }
  },
  { presets: { 33: [1, 11, 0] }, aliases: { 30: '圆角方形齿轮', 33: '椭圆齿轮' }, keywords: '矩形 变速 非圆' }
)

const follower = model(
  35,
  '齿轮',
  '浮动小齿轮',
  '非圆轮旋转 → 滑移啮合',
  '弹簧使小齿轮靠向非圆大轮。随着大轮半径改变，小齿轮轴沿槽左右移动。',
  '小齿轮的轴线必须在轮廓法线上。这里从接触法线反求小齿轮中心的位置，再沿节曲线累计滚过的距离。减小扁率，浮动行程会缩短。',
  [range('轮廓扁率', 4, 18, 1, 14, '%'), range('小轮齿数', 12, 18, 1, 14, ' 齿')],
  (g, [v, n]) => {
    const e = v / 100,
      D = 1.748,
      N = 34,
      curve = centerline(u => (D * (1 - e * e)) / (1 + e * cos(2 * u)))
    const m = curve.L / N / PI,
      r = (m * n) / 2,
      x = -1.292,
      h = -2.34,
      K = x + D + r
    bench(g, h, 8.149, 3.24)
    post(g, x, 0, h, -1.117, 0.586)
    const big = lobed(g, x, 0, 0, curve, N, orange)
    const small = gear(g, K, 0, 0, n, m, steel, { add: 0.72, width: 0.19, window: 4 })
    const rail = slotted(g, iron, K - x + 0.66, 0.462, 0.212, 0.135, K - x - 0.468, K - x + 0.48, 0.13)
    place(rail, [x, 0])
    const spindle = pin(g, K, 0, -0.414, 0.892)
    box(g, dark, 3.738, h / 2, -0.421, 0.319, -h + 0.289, 0.566)
    rodX(g, bright, 3.218, 0, 0.754, 0.064, 1.138)
    const spring = coil(g, brass, [K, 0, 0.754], [3.781, 0, 0.754], 0.103, 0.014, 9)
    box(g, dark, 3.734, 0, 0.192, 0.267, 0.296, 1.294)
    return {
      move(t) {
        big.rotation.z = t
        let a = -t - 0.771,
          b = -t + 0.771
        for (let i = 0; i < 24; i++) {
          const u = (a + b) * 0.5,
            p = curve.at(u)
          if (p.x * sin(t) + p.y * cos(t) + r * sin(t + p.normal) > 0) b = u
          else a = u
        }
        const q = curve.at(a),
          X = x + q.x * cos(t) - q.y * sin(t) + r * cos(t + q.normal)
        small.rotation.z = t + q.normal + PI - PI / n + curve.length(a) / r
        small.position.x = spindle.position.x = X
        spring.join([X + 0.16, 0, 0.754], [3.557, 0, 0.754])
      },
      labels: [tag('长槽', rail, 1.286, 0, 0.078, -1), tag('浮动轴', spindle, 0, 0, 0.975)],
      metric: '轴向行程 ' + round(2 * D * e),
    }
  }
)

const watt = model(
  39,
  '轮系',
  '瓦特太阳行星机构',
  '连杆往复 → 飞轮旋转',
  '行星轮与连杆刚性连接，绕太阳轮公转。两只轮齿数相等时，连杆往复一次，飞轮转两圈。',
  '在行星轮上找一个标记。它只随连杆摆动，不像自由行星轮那样连续自转。连杆一个周期回到原始姿态，公转贡献的两圈运动便全部传给中心轴。',
  [range('曲柄半径', 1.16, 1.63, 0.01, 1.39), range('连杆长度', 3.08, 4.21, 0.01, 3.36)],
  (g, [D, L]) => {
    const n = 16,
      m = D / n,
      h = -2.771,
      x = -1.96
    bench(g, h, 9.683, 4.018)
    post(g, x, 0, h, -1.264, 0.56)
    const fly = pulley(g, x, 0, -0.718, 1.778, iron, 0.325)
    const sun = gear(g, x, 0, 0, n, m, steel),
      planet = gear(g, 0, 0, 0, n, m, orange)
    const crank = place(arm(g, iron, D, 0.389, 0.184, 0.141), [x, 0])
    pin(crank, D, 0, -0.678, 0.616)
    const connecting = arm(g, steel, L, 0.843, 0.201, 0.16)
    const a = group(g)
    box(a, orange, 0, 0, 1.446, 0.635, 0.497, 0.591)
    pin(a, 0, 0, 0.724, 1.154, 0.104, -1)
    box(g, dark, L + x, -0.44, 1.464, D * 2 + 1.128, 0.32, 0.704)
    for (const s of [-1, 1]) box(g, iron, L + x + s * D, (h - 0.55) / 2, 1.464, 0.29, -h - 0.55, 0.59)
    return {
      move(t) {
        const p = xy(x, 0, D, t),
          s = p[0] + sqrt(L * L - p[1] ** 2)
        face(connecting, p, [s, 0])
        a.position.x = s
        crank.rotation.z = t
        place(planet, p, connecting.rotation.z + PI / n)
        fly.rotation.z = sun.rotation.z = 2 * t - connecting.rotation.z
      },
      labels: [tag('太阳轮', sun, 0, 0, 0.282, -1), tag('行星轮', planet, 0, 0, 0.252)],
      metric: '每个周期输出 2 圈',
    }
  }
)
export default [pair, follower, watt]
