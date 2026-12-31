import {
  model,
  range,
  bench,
  V,
  cos,
  TAU,
  T,
  group,
  teal,
  PI,
  sin,
  max,
  orange,
  brass,
  ball,
  min,
  floor,
  acos,
  abs,
  deg,
  tag,
} from '../lib/solid.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { cord } from '../lib/bands.js'
import { visual } from '../lib/flow.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 10,
  cat: '空间运动',
  facets: {
    motion: ['曲线轨迹', '旋转 → 旋转'],
    purpose: ['轨迹绘制', '导向与支承'],
    scene: ['教学演示', '机器人'],
    also: ['传动轮'],
  },
  title: '轨迹编码滚动体',
  type: '曲线轨迹',
  desc: '让实体沿波形线滚动时，它要走完两个波长才回到最初的姿态。改动路线，外形也会随之重算。',
  detail:
    '先沿目标路径积分无滑动滚动，求出每个波长恰好转过半圈的等效球半径。把沿途地面切平面变换到物体坐标，截出滚动表面。这里只演示几何滚动约束，未模拟重力或稳定性。',
  tryIt: [
    '切到俯视图，从头拖到中间，再拖到末端。比较亮色标记的朝向，然后改变波幅，看滚动体的轮廓怎样改变。',
    'From above, compare the marker at the start, midpoint and end. Change the wave amplitude and watch the solid be reshaped.',
  ],
  reading: [{ label: 'Sobolev et al. · Nature (2023)', url: 'https://doi.org/10.1038/s41586-023-06306-y' }],
  english: {
    title: 'Path-programmed roller',
    summary:
      'This solid rolls along a wavy path and returns to its original orientation after two wavelengths.',
    detail:
      'No-slip rotation along the path determines a sphere radius giving a half-turn per wavelength. Intersecting the ground tangent half-spaces in body coordinates shapes the roller. It is a geometric reconstruction, without gravity or stability analysis.',
    keywords: 'trajectoid|programmed rolling',
  },
  keywords: '轨迹体 曲线滚动 逆向设计 滚迹体',
  angle: 61,
  viewDirection: [3, 9, 12],
  controls: [range('路线波幅', 0.23, 0.54, 0.01, 0.46), range('外廓倍率', 1.12, 1.47, 0.01, 1.37)],
  build(g, [amp, limit]) {
    bench(g, 0, 10.101, 4.859)
    const N = 120,
      period = 3.25,
      down = V(0, -1, 0)
    const point = i => V(period * (i / N - 1), 0, amp * cos((TAU * i) / N))
    const axes = Array.from({ length: N }, (_, i) => {
      const d = point(i + 1).sub(point(i))
      return { axis: V(d.z, 0, -d.x).normalize(), ds: d.length() }
    })
    function advance(q, r, i) {
      const { axis, ds } = axes[i % N]
      return q.premultiply(new T.Quaternion().setFromAxisAngle(axis, ds / r)).normalize()
    }
    // The scalar component of a half-turn quaternion is zero.
    let lo = 0.712,
      hi = 1.204
    for (let k = 0; k < 34; k++) {
      const radius = (lo + hi) / 2,
        q = new T.Quaternion()
      for (let i = 0; i < N; i++) advance(q, radius, i)
      if (q.w > 0) hi = radius
      else lo = radius
    }
    const R = (lo + hi) / 2
    const frames = [new T.Quaternion()]
    for (let i = 0; i < 2 * N; i++) frames.push(advance(frames[i].clone(), R, i))
    const normals = frames.map(q => down.clone().applyQuaternion(q.clone().invert()))
    const roller = group(g)
    const shell = gridSurface(roller, teal, 52, 92)
    function surface(u, v, offset = 0) {
      const a = PI * u,
        b = TAU * v
      const direction = V(sin(a) * cos(b), cos(a), sin(a) * sin(b))
      let support = 1 / limit
      for (const n of normals) support = max(support, n.dot(direction))
      return direction.multiplyScalar(R / support + offset).toArray()
    }
    shell.reshape((u, v) => surface(u, v))
    const stripe = cord(roller, orange, 0.014, 2 * N, 7, true)
    stripe.setPath(u =>
      normals[Math.round(u * 2 * N)]
        .clone()
        .multiplyScalar(R + 0.002)
        .toArray()
    )
    const marker = group(roller, ...surface(0.28, 0.213))
    const paintMark = visual(gridSurface(roller, brass, 9, 28))
    paintMark.reshape((u, v) =>
      surface(0.28 + 0.071 * u * cos(TAU * v), 0.213 + 0.041 * u * sin(TAU * v), 0.009)
    )
    const trace = visual(cord(g, brass, 0.021, 2 * N, 6))
    trace.setPath(u =>
      point(u * 2 * N)
        .setY(0.022)
        .toArray()
    )
    const contact = visual(ball(g, orange, 0, 0, 0, 0.048))
    return measured(
      (t, u) => {
        const d = 2 * N * u,
          i = min(2 * N - 1, floor(d)),
          v = d - i
        roller.position.copy(point(i)).lerp(point(i + 1), v).y = R + 0.028
        roller.quaternion.slerpQuaternions(frames[i], frames[i + 1], v)
        contact.position.copy(roller.position).y = 0.033
      },
      '距初姿转角',
      () => (2 * acos(min(1, abs(roller.quaternion.w)))) / deg,
      '°',
      tag('成形滚动体', shell, 0, 0.699, 0.347),
      tag('姿态标记', marker, 0, 0, 0.016, -1),
      tag('目标路径', trace, -2.191, 0.075, -0.138, -1, 1)
    )
  },
})
