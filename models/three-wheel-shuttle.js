import {
  PI,
  TAU,
  cos,
  sin,
  sqrt,
  mod,
  max,
  group,
  bench,
  post,
  arm,
  pin,
  ring,
  disc,
  box,
  rodX,
  model,
  range,
  tag,
  steel,
  orange,
  iron,
  bright,
  brass,
  dark,
} from '../lib/solid.js'

export default model({
  refs: [128],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['自动化'] },
  title: '三拨轮往复框',
  type: '连续旋转 → 交替推移',
  desc: '三只拨轮轮流接触框架内侧的挡块，上方推向一侧，下方推回来。',
  detail:
    '拨轮每隔 120° 重复一次位置。挡块只伸入各自的工作区，其余时间让拨轮通过。模型按滚子中心的水平投影求框架位移。',
  english: {
    title: 'Three-wheel shuttle',
    summary:
      'Three rollers engage stops inside a frame in turn. The top stops drive it one way and the lower stops return it.',
    detail:
      'The roller pattern repeats every 120°. Each stop projects into its own working zone, leaving room for the rollers to pass elsewhere. The model derives frame travel from the horizontal position of the active roller center.',
  },
  controls: [range('拨轮半径', 0.83, 1.294, 0.001, 1.082), range('滚子尺寸', 0.109, 0.179, 0.005, 0.139)],

  build(g, [r, R]) {
    const h = -2.388,
      H = r + R + 0.168
    bench(g, h, 7.978, 3.035)
    post(g, 0, 0, h, -0.814, 0.289)
    const hub = group(g),
      frame = group(g),
      tip = 0.893 * r + R
    const camX = a => r * sin(a) + sqrt(max(0, R * R - max(0, tip - r * cos(a)) ** 2)) - R
    const entry = Math.acos(0.893)
    let peak = 0
    for (let j = 0; j <= 100; j++) if (camX((j * entry) / 100) > camX(peak)) peak = (j * entry) / 100
    const stroke = camX(peak)
    for (let j = 0; j < 3; j++) {
      const link = arm(hub, orange, r, -0.129, 0.154, 0.125, { bush: false })
      link.rotation.z = (j * TAU) / 3
      pin(link, r, 0, -0.125, 0.518, 0.077)
      disc(link, brass, r, 0, 0.342, R, 0.229, 36)
    }
    for (const i of [-1, 1]) {
      box(frame, iron, 0, i * H, 0.206, 4.501, 0.209, 0.269)
      box(frame, steel, i * 2.216, 0, 0.206, 0.226, 2 * H + 0.16, 0.314)
      box(frame, dark, i * (R + 0.08), (i * (H + tip)) / 2, 0.206, 0.144, H - tip, 0.361)
      rodX(frame, bright, i * 3.167, 0, 0.211, 0.112, 1.922)
      box(g, dark, i * 3.209, h / 2 - 0.11, 0.211, 0.337, -h - 0.22, 0.492)
      ring(g, iron, i * 3.209, 0, 0.211, 0.277, 0.124, 0.318).rotation.y = PI / 2
    }
    return {
      move(t) {
        hub.rotation.z = -t
        const a = mod(t, PI / 3) - PI / 6,
          dir = mod(t, TAU / 3) < PI / 3 ? 1 : -1
        frame.position.x = dir * (a > peak ? stroke : a < -entry ? -stroke : max(-stroke, camX(a)))
      },
      labels: [tag('拨轮架', hub, 0.614, 0, -0.058, -1), tag('往复框', frame, 1.338, H, 0.349)],
      metric: '往复次数 3 次 / 圈',
    }
  },
})
