import {
  model,
  range,
  rodX,
  iron,
  ring,
  brass,
  PI,
  box,
  steel,
  group,
  dark,
  disc,
  bright,
  teal,
  glass,
  orange,
  smooth,
  phase,
  min,
  max,
  tag,
} from '../lib/solid.js'
import { panel, drum, rubber, rig } from '../lib/assemblies/exhibit.js'
import { ribbon } from '../lib/assemblies/flexible.js'
import { visual } from '../lib/flow.js'

export default model({
  refs: [],
  project: 167,
  modern: true,
  cat: '夹持',
  facets: {
    motion: ['曲线轨迹', '触发 → 启停'],
    purpose: ['夹紧', '离合'],
    scene: ['公共交通'],
    also: ['索传动'],
  },
  title: '架空索道脱挂抱索器',
  type: '曲线轨迹',
  desc: '进站导轨打开弹簧夹钳，小车脱离主索并进入减速轮区。',
  detail:
    '进站滚轮沿上升导轨把夹钳打开，小车在承载轨上继续前进，主索保持运行。减速轮接手后小车逐渐降速。回放展示进出站顺序，非设备操作说明。',
  english: {
    title: 'Detachable rope grip',
    summary: 'A station ramp opens the grip before slower tires take over.',
    detail:
      'The carrier stays on the station rail while the main cable continues moving. The drive tires slow it after transfer. Reversing the demonstration retraces the engagement sequence.',
  },
  keywords: '开钳位置 轮组速度',
  angle: 108,
  controls: [range('开钳位置', -1.41, 0.39, 0.03, -0.75), range('减速轮速比', 0.23, 0.68, 0.01, 0.45)],
  build(g, [enter, ratio]) {
    panel(g, 9.442, 5.167)
    rodX(g, iron, 0, 0.131, 0.179, 0.077, 8.812)
    for (const x of [-4.314, 4.314]) ring(g, brass, x, 0.131, 0.179, 0.156, 0.102, 0.221).rotation.y = PI / 2
    box(g, steel, 0, -0.694, 0.149, 8.81, 0.193, 0.23)
    const carriage = group(g)
    box(carriage, dark, 0, -0.596, 0.428, 1.364, 0.297, 0.266)
    disc(carriage, bright, 0, -0.234, 0.452, 0.168, 0.302)
    box(carriage, teal, 0, -1.421, 0.163, 1.227, 1.153, 0.269, 0.149)
    box(carriage, glass, 0, -1.264, 0.322, 0.957, 0.514, 0.063)
    box(carriage, brass, 0, -0.795, 0.346, 0.224, 0.252, 0.135)
    const jaw = group(carriage)
    box(jaw, orange, 0, 0.379, 0.182, 0.773, 0.233, 0.319)
    box(jaw, steel, 0.254, 0.782, 0.247, 0.187, 0.607, 0.257)
    disc(jaw, brass, 0.257, 1.129, 0.405, 0.138, 0.234)
    function ramp(x) {
      return 0.516 * smooth(phase(x, enter - 0.527, enter + 0.548))
    }
    const track = ribbon(g, steel, 0.142, 0.116, 0.213, 96)
    track.bend(v => {
      const x = (v - 0.5) * 8.817
      return [x, 1.339 + ramp(x)]
    })
    const tires = [1.316, 2.137, 2.958, 3.779].map(x => drum(g, rubber, x, -0.118, 0.858, 0.368, 0.307))
    const marker = visual(box(g, brass, 0, 0.134, 0.284, 0.275, 0.103, 0.058))
    for (const o of tires) {
      const x = o.position.x
      box(g, iron, x, 0.833, 0.65, 0.167, 2.106, 0.049)
      box(g, iron, x, 1.928, 0.324, 0.196, 0.154, 0.624)
    }
    return rig(
      (t, u) => {
        const v = u * 6.91,
          threshold = enter + 3.454
        const x = (carriage.position.x = -3.454 + min(v, threshold) + ratio * max(0, v - threshold))
        jaw.position.y = ramp(x + 0.257)
        marker.position.x = v - 3.454
        tires.forEach(o => (o.rotation.z = (ratio * v) / 0.364))
      },
      tag('脱挂夹钳', jaw, 0, 0.355, 0.39, -1),
      tag('开钳导轨', track, 1.757, 1.845, 0.231),
      tag('承载小车', carriage, 0, -1.365, 0.362, 1, 1)
    )
  },
})
