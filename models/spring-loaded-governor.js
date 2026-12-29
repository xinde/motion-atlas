import {
  PI,
  TAU,
  cos,
  sin,
  hypot,
  group,
  ball,
  tube,
  orange,
  iron,
  dark,
  brass,
  range,
  model,
  tag,
  round,
} from '../lib/solid.js'
import { rate, spindle, collar } from '../lib/assemblies/governor-spindle.js'

export default model({
  refs: [287],
  cat: '调速',
  facets: {
    motion: ['状态变化 → 位移', '旋转 → 直线'],
    purpose: ['调速与稳速'],
    scene: ['发动机', '工业传动'],
    also: ['连杆'],
  },
  title: '弹簧飞球调速器',
  type: '弹片外弯 → 滑套上移',
  desc: '飞球装在弹片中间。弹片向外弯曲时，两头的直线距离缩短，下端滑套随之抬高。',
  detail:
    '上端固定，下端可以沿轴滑动。示例把弹片中心线近似为正弦弧，并根据弹片总长反求高度。相对转速控制演示弯曲量，未求解真实弹性载荷。',
  english: {
    title: 'Spring-loaded governor',
    summary:
      'Each flyball bows a spring strip outward. As the ends draw closer together, the lower sleeve rises.',
    detail:
      'The top end stays fixed and the bottom end slides along the shaft. The model approximates the spring’s centerline with a sine curve and uses its fixed length to find the height. Relative speed sets the bend for display. Elastic loads are omitted.',
  },
  controls: [rate, range('弹片长度', 3.51, 4.92, 0.01, 4.42)],

  build(g, [v, L]) {
    const f = spindle(g, -3.716, 2.566),
      R = L * (0.061 + 0.391 * (v - 0.69)),
      Y = 2.15
    let lo = 0,
      hi = L
    for (let j = 0; j < 28; j++) {
      const h = (lo + hi) / 2
      let s = 0
      for (let i = 0; i < 80; i++) s += hypot(h, PI * R * cos(((i + 0.5) * PI) / 80)) / 80
      if (s > L) hi = h
      else lo = h
    }
    collar(f, Y, dark)
    const slider = collar(f, Y - lo, brass)
    for (let i = 0; i < 3; i++) {
      const p = group(f)
      p.rotation.y = (TAU * i) / 3
      tube(
        p,
        iron,
        Array.from({ length: 60 }, (_, j) => [0.306 + R * sin((PI * j) / 59), Y - (lo * j) / 59, 0]),
        0.062
      )
      ball(p, orange, 0.306 + R, Y - lo / 2, 0, 0.323)
    }
    return {
      move(t) {
        f.rotation.y = t * v * 2.37
      },
      labels: [tag('弹片', f, 0.306 + R * 0.71, Y - lo / 4, 0), tag('滑套', slider, 0, 0, 0.361, -1, 1)],
      metric: '两端距离 ' + round(lo, 3),
    }
  },
})
