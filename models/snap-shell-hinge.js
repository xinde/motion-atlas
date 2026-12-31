import {
  model,
  range,
  bench,
  sector,
  iron,
  PI,
  sin,
  cos,
  T,
  group,
  smooth,
  phase,
  deg,
  tag,
} from '../lib/solid.js'
import { pillar, ceramic } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 30,
  cat: '弹性结构',
  facets: {
    motion: ['柔性变形', '摆动 → 摆动'],
    purpose: ['折叠与展开', '切换与联锁'],
    scene: ['教学演示', '机器人'],
    also: ['折展结构'],
  },
  title: '曲折痕双稳态壳铰链',
  type: '柔性变形',
  desc: '薄壳沿弯曲边缘固定。改变姿态时，变形会集中在一个狭窄的带状区域。',
  detail:
    '曲折痕壳体可以在不同形态之间跳转。此处选取两个镜像的锥面状态，保持每根母线弧长，沿面推进一条弯曲带。橙色代表局部弯曲集中。过渡路径由模型给定，不预测真实稳定态数或失稳载荷。',
  tryIt: [
    '侧看薄壳，把进度停在翻转中间。把错相调为零，再调大，比较橙色带是整齐前移还是从一侧先翻。',
    'Pause halfway through the flip in side view. Compare a zero offset with a large one. Does the band move all at once or sweep in from one side?',
  ],
  reading: [
    { label: 'Liu, Tachi and Paulino · PNAS (2026)', url: 'https://doi.org/10.1073/pnas.2530458123' },
    {
      label: 'Princeton Engineering · Shells that snap',
      url: 'https://engineering.princeton.edu/news/2026/08/06/new-system-makes-building-robots-snap',
    },
  ],
  english: {
    title: 'Bistable curved-shell hinge',
    summary: 'A shell fixed along a curved edge concentrates bending in a narrow moving band as it flips.',
    detail:
      'Two mirrored conical states illustrate curved-crease snapping. Each generator retains its arc length. Orange indicates concentrated bending. The prescribed transition does not predict the stability count or the critical load.',
    keywords: 'snap through|pseudocrease|curved crease',
  },
  keywords: '曲线折纸 弯折薄壳 突跳 伪折痕 翻盖',
  angle: 87,
  viewDirection: [8, 7, 13],
  controls: [
    range('折痕曲率半径', 1.98, 3.42, 0.04, 2.62),
    range('稳定倾角', 28, 55, 1, 47, '°'),
    range('翻转错相', 0, 0.28, 0.01, 0.17),
  ],
  build(g, [radius, angle, lag]) {
    const L = 2.125,
      half = 1.932 / radius,
      base = -0.329,
      center = -radius - 0.58
    bench(g, -2.296, 7.281, 5.486)
    sector(
      g,
      iron,
      0,
      base,
      center,
      radius - 0.024,
      radius - 0.381,
      PI / 2 - half - 0.035,
      PI / 2 + half + 0.035,
      0.213
    ).rotation.x = PI / 2
    for (const s of [-1, 1]) {
      const a = s * half * 0.821,
        r = radius - 0.211
      pillar(g, r * sin(a), -2.296, base - 0.121, center + r * cos(a), 0.198, 0.232)
    }
    const N = 60,
      M = 50
    const wall = gridSurface(g, ceramic, N, M)
    wall.material.vertexColors = true
    const colors = new T.BufferAttribute(new Float32Array((N + 1) * (M + 1) * 3), 3)
    wall.geometry.setAttribute('color', colors)
    const cool = new T.Color(0x208f9c),
      warm = new T.Color(0xff6814),
      tint = new T.Color()
    const points = Array.from({ length: N + 1 }, () => [])
    const positions = Array.from({ length: 3 }, () => group(g))
    return measured(
      (t, u) => {
        for (let i = 0; i <= N; i++) {
          const v = i / N,
            a = (v * 2 - 1) * half
          const front = 1.147 - 1.294 * smooth(phase(u, 0.297 + (v - 0.5) * lag, 0.703 + (v - 0.5) * lag))
          let r = radius,
            y = base
          for (let j = 0; j <= M; j++) {
            const s = (j - 0.5) / M
            if (j) {
              const bend = angle * deg * (1 - 2 * smooth(phase(s, front - 0.129, front + 0.129)))
              r += (L * cos(bend)) / M
              y += (L * sin(bend)) / M
            }
            points[i][j] = [r * sin(a), y, center + r * cos(a)]
            tint.copy(cool).lerp(warm, Math.exp(-(((j / M - front) / 0.097) ** 2)))
            colors.setXYZ(i * (M + 1) + j, tint.r, tint.g, tint.b)
          }
        }
        colors.needsUpdate = true
        wall.reshape((v, w, i, j) => points[i][j])
        positions[0].position.set(...points[N / 2][M])
        positions[1].position.set(...points[9][0])
        positions[2].position.set(...points[51][M / 2])
      },
      '自由边相对高度',
      () => positions[0].position.y - base,
      '',
      tag('自由边', positions[0], 0, 0, 0),
      tag('固定弧边', positions[1], 0, 0, 0, -1),
      tag('柔性薄壳', positions[2], 0, 0, 0)
    )
  },
})
