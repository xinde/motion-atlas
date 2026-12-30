import {
  model,
  range,
  group,
  box,
  dark,
  teal,
  iron,
  disc,
  steel,
  orange,
  brass,
  coil,
  bright,
  smooth,
  phase,
  tag,
} from '../lib/solid.js'
import { panel, stud, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 96,
  modern: true,
  cat: '弹性结构',
  facets: {
    motion: ['触发 → 启停', '摆动 → 摆动'],
    purpose: ['计数与测量', '锁定与释放'],
    scene: ['手动工具'],
    also: ['夹持'],
  },
  title: '咔嗒式扭矩扳手',
  type: '触发 → 启停',
  desc: '弹簧压住的翻块越过临界位置，扳手头短暂折转。',
  detail:
    '载荷逐渐增加，弹簧支承的小翻块先保持扳头。输入超过预设触发点后，翻块转过棱边，扳头相对手柄折转。参数采用相对量，展示脱扣手感的来源。',
  english: {
    title: 'Break-over torque wrench',
    summary: 'A spring-loaded block lets the wrench head break over at a threshold.',
    detail:
      'The block supports the head until the applied moment passes the preset level. The head then tips through a small angle relative to the handle. Inputs are relative, without tool calibration.',
  },
  keywords: '预压量 力臂',
  angle: 123,
  controls: [range('弹簧预压', 0.14, 0.52, 0.01, 0.34), range('力臂长度', 2.43, 3.81, 0.03, 3.12)],
  build(g, [preload, length]) {
    panel(g, 8.683, 3.61)
    const handle = group(g, -1.412, 0.044, 0)
    box(handle, dark, length / 2, 0, 0.116, length, 0.911, 0.197)
    box(handle, teal, length + 0.47, 0, 0.164, 1.243, 1.054, 0.285, 0.076)
    const head = group(handle)
    box(head, iron, -0.629, 0, 0.354, 2.449, 0.27, 0.207)
    disc(head, steel, -1.847, 0, 0.362, 0.54, 0.244)
    disc(head, dark, -1.847, 0, 0.502, 0.324, 0.062, 6)
    stud(head, 0, 0, 0.459, 0.134)
    const toggle = box(handle, orange, 0.836, 0, 0.354, 0.344, 0.452, 0.209)
    const shoe = box(handle, steel, 1.154, 0, 0.344, 0.176, 0.623, 0.204)
    box(handle, brass, length - preload, 0, 0.341, 0.188, 0.692, 0.214)
    const spring = coil(handle, bright, [1.32, 0, 0.367], [length - preload - 0.147, 0, 0.367], 0.103, 0.012, 7)
    const threshold = 0.57 + preload * 0.775 - 0.108 * (length - 2.43)
    const gauge = box(handle, orange, length - preload, 0.437, 0.208, 0.094, 0.184, 0.082)
    return rig(
      (t, u) => {
        const release = smooth(phase(u, threshold - 0.029, threshold + 0.029))
        handle.rotation.z = 0.234 * u
        head.rotation.z = -0.181 * release
        toggle.rotation.z = -0.873 * release
        toggle.position.y = -0.054 * release
        toggle.position.x = 0.806 + 0.117 * release
        shoe.position.x = toggle.position.x + 0.403 + 0.037 * release
        spring.join([shoe.position.x + 0.126, 0, 0.367], [length - preload - 0.144, 0, 0.367])
      },
      tag('翻块', toggle, 0, 0, 0.119),
      tag('扳手头', head, -1.683, 0.313, 0.519, -1),
      tag('预紧挡块', gauge, 0, 0, 0.123)
    )
  },
})
