import {
  PI,
  TAU,
  cos,
  sin,
  min,
  xy,
  mod,
  model,
  range,
  round,
  group,
  bench,
  post,
  pin,
  pulley,
  box,
  rodX,
  rodY,
  tag,
  orange,
  iron,
  bright,
  brass,
  paint,
  dark,
  steel,
  belt,
  rope,
  guide,
} from '../lib/solid.js'
import { tangent, routing, cord } from '../lib/bands.js'

function winding(g, parts, r = 0.047) {
  const t = cord(g, belt, r, parts.length * 54, 10, true)
  t.setPath(u => {
    const i = min(parts.length - 1, Math.floor(u * parts.length))
    return parts[i](parts.length * u - i)
  })
}
function line(p, q) {
  return u => p.map((x, i) => x + (q[i] - x) * u)
}
function bow(x, y, r, a, b, z = 0) {
  return u => [...xy(x, y, r, a + (b - a) * u), z]
}
function turnwheel(g, x, y, z, r, ax) {
  const hub = group(g, x, y, z)
  if (ax === 'x') hub.rotation.y = PI / 2
  if (ax === 'y') hub.rotation.x = -PI / 2
  pin(hub, 0, 0, -0.654, 0.337)
  return pulley(hub, 0, 0, 0, r, iron, 0.498, 6)
}

const turn = model(
  3,
  '带传动',
  '双导轮直角传动',
  '平行绕带 → 直角换向',
  '两只导向轮分别引导皮带的去程和回程，使一根横轴驱动与它垂直的另一根轴。',
  '切到俯视，留意两段绳带如何从同一个带轮的两侧分开，再绕过互相错开的导轮。导轮改变路径，理想转速比仍由主动轮和从动轮的有效半径确定。',
  [range('主动轮半径', 0.68, 1.08, 0.01, 0.88), range('输出轮半径', 0.6, 0.96, 0.01, 0.75)],
  (g, [a, b]) => {
    const Y = 1.029,
      y = -1.356,
      x = -1.716,
      X = 1.835,
      h = -2.573,
      R = a + 0.058,
      r = b + 0.058,
      k = 0.371,
      u = x + k
    bench(g, h, 6.783, 4.246)
    post(g, X, Y, h, -0.886, 0.393)
    const top = pulley(g, X, Y, 0, a, orange, 0.571)
    const rear = turnwheel(g, x, y, 0, b, 'x')
    box(g, dark, x - 0.661, (h + y) / 2, 0, 0.293, y - h, 0.449)
    const rollers = [1, -1].map(i => {
      const v = Y + i * R - k
      const mount = group(g, u, v, i * r)
      pin(mount, 0, 0, -1.694 - i * r, 0.212)
      return pulley(mount, 0, 0, 0, k - 0.058, brass, 0.289, 0)
    })
    box(g, dark, u, (Y + R - k + h) / 2, -1.686, 0.377, Y + R - k - h + 0.414, 0.296)
    winding(g, [
      bow(X, Y, R, -PI / 2, PI / 2),
      line([X, Y + R, 0], [u, Y + R, r]),
      bow(u, Y + R - k, k, PI / 2, PI, r),
      line([x, Y + R - k, r], [x, y, r]),
      f => [x, y - r * sin(PI * f), r * cos(PI * f)],
      line([x, y, -r], [x, Y - R - k, -r]),
      bow(u, Y - R - k, k, PI, PI / 2, -r),
      line([u, Y - R, -r], [X, Y - R, 0]),
    ])
    return {
      move(t) {
        top.rotation.z = t
        rear.rotation.z = (t * R) / r
        rollers[0].rotation.z = (t * R) / k
        rollers[1].rotation.z = (-t * R) / k
      },
      labels: [tag('导向轮', rollers[0], 0, 0, 0.27, -1), tag('输出轴', rear, 0, 0, 0.38, 1, 1)],
      metric: '输出转速比 ' + round(R / r, 3),
    }
  }
)

const coplanar = model(
  4,
  '带传动',
  '共面垂轴交叉带',
  '交叉绕带 → 垂轴旋转',
  '上方的两段带交叉后绕过两侧导轮，在下方立轴上包绕一圈。',
  '两个主轴的中心线延长后在同一平面内相交。侧视能看到交叉处的错层，以及下方小轮上的轴向错位。两条导向支路把带子引向立轴的切线。',
  [range('上轮半径', 0.48, 0.94, 0.01, 0.7), range('下轮半径', 0.35, 0.58, 0.01, 0.45)],
  (g, [a, b]) => {
    const x = 2.236,
      h = -2.168,
      r = 0.367,
      y = -1.388,
      Y = 1.25,
      R = a + 0.057,
      B = b + 0.057,
      w = 0.232
    bench(g, h, 6.572, 3.683)
    post(g, 0, Y, h, -1.208, 0.367)
    const top = pulley(g, 0, Y, 0, a, orange, 0.53)
    const low = turnwheel(g, 0, y, 0, b, 'y')
    rodY(g, iron, 0, h + 0.231, 0, 0.152, 0.463)
    const wheels = [-1, 1].map(i => {
      post(g, x * i, y + (i * w) / 2 + r, h, -0.798, B + 0.239)
      return pulley(g, x * i, y + (i * w) / 2 + r, B, r - 0.057, brass, 0.349, 0)
    })
    const circles = [
      [-x, y - w / 2 + r, r],
      [x, y + w / 2 + r, r],
      [0, Y, -R],
    ]
    const A = tangent(circles[1], circles[2]),
      C = tangent(circles[2], circles[0])
    const a1 = A[2],
      a2 = C[2]
    const u = mod(a1 + PI),
      v = u - mod(a1 - a2)
    const run = (p, q, s) => f => {
      const b = line(p, q)(f)
      b[2] += 0.131 * s * sin(f * PI) ** 2
      return b
    }
    winding(g, [
      f => [B * sin(TAU * f), y - w / 2 + w * f, B * cos(TAU * f)],
      line([0, y + w / 2, B], [x, y + w / 2, B]),
      bow(x, y + w / 2 + r, r, -PI / 2, -PI / 2 + mod(a1 + PI / 2), B),
      run([...A[0], B], [...A[1], 0], 1),
      bow(0, Y, R, u, v),
      run([...C[0], 0], [...C[1], B], -1),
      bow(-x, y - w / 2 + r, r, a2, a2 + mod(-PI / 2 - a2), B),
      line([-x, y - w / 2, B], [0, y - w / 2, B]),
    ])
    return {
      move(t) {
        top.rotation.z = -t
        low.rotation.z = (t * R) / B
        wheels.forEach(v => (v.rotation.z = (t * R) / r))
      },
      labels: [tag('导轮', wheels[0], 0, 0, 0.29, -1), tag('立轴轮', low, 0, 0, 0.368)],
      metric: '输出转速比 ' + round(R / B, 3),
    }
  }
)

const twist = model(
  11,
  '带传动',
  '扭转带传动',
  '旋转运动 → 直角换向',
  '带轮轴线相互垂直，两段带在拉直的过程中分别扭转，省去了中间导轮。',
  '切换正面和侧面，可以看清两只轮的轴向关系。长跨距有利于减小带子进入带轮时的偏斜。这里用圆截面绳带显示空间路径。',
  [range('轴间高度', 2.63, 3.89, 0.01, 3.19), range('上轮半径', 0.49, 0.95, 0.01, 0.71)],
  (g, [d, a]) => {
    const y = -d / 2,
      Y = d / 2,
      h = y - 1.306,
      r = 1.045,
      R = a + 0.057
    bench(g, h, 4.49, 3.75)
    post(g, 0, y, h, -1.308, 0.34)
    const input = pulley(g, 0, y, 0, r - 0.057, orange, 0.522)
    const output = turnwheel(g, 0, Y, 0, a, 'x')
    box(g, dark, -1.58, (Y + h) / 2, 0, 0.329, Y - h + 0.396, 0.433)
    rodX(g, bright, -1.037, Y, 0, 0.103, 1.101)
    // Oblique tangents: both departure vectors must be perpendicular
    // to the two radii in their respective wheel planes.
    let u = 0,
      v = 0
    for (let i = 0; i < 16; i++) {
      u = Math.asin(r / (d - R * sin(v)))
      v = Math.asin(R / (d - r * sin(u)))
    }
    const lower = bow(0, y, r, PI - u, TAU + u),
      upper = f => {
        const phi = (PI + 2 * v) * f - v
        return [0, Y + R * sin(phi), -R * cos(phi)]
      }
    winding(g, [lower, line(lower(1), upper(0)), upper, line(upper(1), lower(0))])
    return {
      move(t) {
        input.rotation.z = t
        output.rotation.z = (t * r) / R
      },
      labels: [tag('扭转带', g, -0.5, 0, R / 2, -1), tag('横轴', output, 0, 0, 0.4)],
      metric: '输出转速比 ' + round(r / R, 3),
    }
  }
)

// A counterweight keeps the cord length constant. The moving sheave height
// is solved by bisection instead of prescribing an unrelated sinusoid.
const counter = model(
  23,
  '带传动',
  '配重张紧机构',
  '带轮升降 → 自动张紧',
  '右侧带轮改变高度时，配重牵引上面的带轮移动，收去多余的带长。',
  '侧面的配重与张紧轮反向升降。尝试增大升降幅度，比较张紧轮与配重移动的距离。本例由固定带长反求张紧轮位置，忽略弹性。',
  [range('升降幅度', 0.15, 0.63, 0.01, 0.38), range('主轮半径', 0.62, 0.94, 0.01, 0.83)],
  (g, [amp, R]) => {
    const h = -2.658,
      x = -2.32,
      X = 1.193,
      y = 0.133,
      r = 0.576,
      k = 0.36
    bench(g, h, 7.563, 3.853)
    post(g, x, y, h, -0.853, 0.34)
    const main = pulley(g, x, y, 0, R, orange, 0.488)
    const slides = [0, X].map((u, i) => {
      box(g, dark, u, -0.105, -1.27, 0.2, 5.114, 0.202)
      const p = group(g, u, 0, 0)
      guide(p, 0, 0, -1.27, 0.462, 0.226, 0.226, 'y', iron, 0.08)
      pin(p, 0, 0, -1.079, 0.743)
      return { p, w: pulley(p, 0, 0, 0, i ? r : k, steel, 0.471, 4) }
    })
    const cable = cord(g, belt, 0.04, 196, 8, true)
    const ropes = cord(g, rope, 0.035, 94)
    box(g, paint, 1.426, 2.51, -1.273, 3.13, 0.2, 0.31)
    const rollers = [0.28, 2.746].map(u => {
      pin(g, u, 2.509, -1.168, 0.792)
      return pulley(g, u, 2.509, 0.588, 0.235, brass, 0.25, 0)
    })
    const load = group(g, 3.025, 0, 0.588)
    box(load, iron, 0, -0.376, 0, 0.524, 0.746, 0.54)
    box(load, orange, 0, -0.378, 0, 0.531, 0.165, 0.549)
    const circles = (u, v) => [
      [x, y, R],
      [X, v, r],
      [0, u, k],
    ]
    const len = (u, v) => routing(circles(u, v).map(([x, y, r]) => [x, y, r + 0.049])).L
    const target = len(1.04, -1.064)
    return {
      move(t) {
        const v = -1.064 + amp * sin(t)
        let a = 0.108,
          b = 2.011
        for (let i = 0; i < 18; i++) {
          const u = (a + b) / 2
          if (len(u, v) > target) b = u
          else a = u
        }
        slides[0].p.position.y = a
        slides[1].p.position.y = v
        main.rotation.z = t
        slides[1].w.rotation.z = (t * R) / r
        slides[0].w.rotation.z = (t * R) / k
        load.position.y = 0.951 - a
        cable.wrap(circles(a, v))
        rollers.forEach(o => (o.rotation.z = a / 0.279))
        ropes.wrap(
          [
            [0, a + 0.14, 0],
            [0.28, 2.509, -0.235],
            [2.746, 2.509, -0.235],
            [3.025, 0.956 - a, 0],
          ],
          0.588
        )
      },
      labels: [tag('张紧轮', slides[0].p, 0, 0, 0.773, -1), tag('配重', load, 0, -0.34, 0.281)],
      metric: '带长 ' + round(target),
    }
  }
)
export default [turn, coplanar, twist, counter]
