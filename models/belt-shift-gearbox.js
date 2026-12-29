import {
  PI,
  round,
  tag,
  group,
  model,
  pick,
  bench,
  pin,
  pulley,
  bore,
  ring,
  box,
  orange,
  iron,
  dark,
  paint,
  steel,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'
import { band } from '../lib/bands.js'
import { gear, meshAngle } from '../lib/gears.js'

export default model({
  refs: [58, 59],
  cat: '轮系',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['变速', '减速', '离合'],
    scene: ['机床', '工业传动'],
    also: ['带传动', '齿轮'],
  },
  title: '移带式齿轮变速箱',
  type: '输入换挡 → 分级变速',
  desc: '把皮带移到不同轮上，选择与之相连的那组齿轮。选空挡时带轮空转，输出停止。',
  detail:
    '每对齿轮的齿数和相同，因而两根轴能保持平行且中心距不变。输入侧不同直径的套筒可以独立转动。把视角转到侧面，观察未选中的齿轮怎样被输出轴带动。',
  english: {
    title: 'Belt-shift gearbox',
    summary:
      'Shift the belt between pulleys to select a gear pair. In neutral the pulley spins freely and the output stops.',
    detail:
      'The tooth counts in each pair add to the same total, keeping the parallel shafts at a fixed distance. Sleeves of different diameters turn independently on the input side. Look from the side to see the output shaft turn the unselected gears.',
    aliases: { 58: 'Three-speed gearbox', 59: 'Two-speed gearbox' },
    keywords: 'lathe|spindle speed',
  },
  controls: [pick('结构', ['三速', '两速']), pick('选择挡位', ['空挡', '低速', '高速', '等速（三速箱）'], 1)],
  options: { 1: ([mode]) => (mode ? 3 : 4) },
  aliases: { 58: '三速齿轮箱', 59: '两速齿轮箱' },
  presets: { 59: [1, 2] },
  keywords: '车床 主轴变速',
  build(g, [mode, k]) {
    const h = -3.016,
      d = 2.087,
      m = (2 * d) / 36,
      y = -1.374
    bench(g, h, 8.429, 4.182)
    const gearset = mode ? [12, 24] : [12, 24, 18]
    const choice = mode && k === 3 ? 0 : k
    const a = lateral(g)
    const top = group(a, 0, 2.58, 0)
    for (const X of [-3.582, 3.582]) {
      for (const Y of [y, y + d]) {
        const low = Y === y ? h : Y - d + 0.223,
          high = Y - 0.212
        box(g, paint, X, (low + high) / 2, 0, 0.335, high - low, 0.423)
        ring(g, iron, X, Y, 0, 0.28, bore, 0.49).rotation.y = PI / 2
      }
    }
    for (const Y of [y, y + d]) pin(a, 0, Y, -3.911, 3.904)
    const drivers = gearset.map((n, i) => {
      const z = -2.786 + i * 0.953
      const pos = 1.14 + (gearset.length - 1 - i) * 0.546
      const w = gear(a, 0, y + d, z, n, m, i === choice - 1 ? orange : steel, { h: 0.171 + 0.064 * i })
      const v = gear(a, 0, y, z, 36 - n, m, iron)
      const p = pulley(a, 0, y + d, pos, 0.735, i === choice - 1 ? orange : iron, 0.432, 5, 0.171 + i * 0.064)
      ring(a, dark, 0, y + d, (z + pos) / 2, 0.158 + 0.064 * i, 0.117 + 0.064 * i, pos - z + 0.15, 0.006)
      return { n, w, v, p }
    })
    const idle = pulley(a, 0, y + d, 0.588, 0.729, dark, 0.416, 0, 0.17 + 0.064 * (gearset.length - 1), false)
    const upper = pulley(top, 0, 0, 1.441, 0.494, orange, 2.332, 0)
    pin(top, 0, 0, 0.172, 3.61)
    box(g, iron, 3.521, 1.648, 0, 0.312, 1.509, 0.314)
    ring(a, dark, 0, 2.58, 3.521, 0.217, bore, 0.322)
    band(
      a,
      [
        [0, y + d, 0.736],
        [0, 2.58, 0.494],
      ],
      0.588 + 0.546 * (choice ? gearset.length + 1 - choice : 0),
      0.281
    )
    const ratio = choice ? gearset[choice - 1] / (36 - gearset[choice - 1]) : 0
    return {
      move(t) {
        upper.rotation.z = (t * 0.736) / 0.494
        idle.rotation.z = choice ? 0 : t
        for (const { n, w, v, p } of drivers) {
          w.rotation.z = p.rotation.z = (t * ratio * (36 - n)) / n
          v.rotation.z = meshAngle(w.rotation.z, n, 36 - n, -PI / 2)
        }
      },
      labels: [tag('主动带轮', upper, 0, 0, 1.19), tag('输出齿轮', drivers[0].v, 0, 0, 0.249, -1, 1)],
      metric: choice ? '齿轮级速比 ' + round(ratio, 3) : '空挡',
    }
  },
})
