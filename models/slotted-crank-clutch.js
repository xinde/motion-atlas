import {
  PI,
  range,
  pick,
  model,
  group,
  arm,
  pin,
  bore,
  box,
  disc,
  post,
  bench,
  tag,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'

export default model({
  refs: [176, 177],
  cat: '离合',
  facets: {
    motion: ['旋转 → 旋转', '触发 → 启停'],
    purpose: ['离合', '动力传递'],
    scene: ['工业传动', '机床'],
    also: ['连杆'],
  },
  title: '转槽式曲柄离合',
  type: '转动导槽 → 传动与脱开',
  desc: '把开口槽转过九十度。销进入径向槽时带着曲柄走，槽沿切向时销从开口通过。',
  detail:
    '从正面看，两根曲柄同轴。模型把原图中的槽环画成两条平行槽边，避免遮住销的轨迹。切换到脱开后，输出臂停下，输入曲柄仍可整周旋转。',
  english: {
    title: 'Slotted crank clutch',
    summary:
      'Turn the slot a quarter turn. A radial slot catches the pin to drive the crank. A tangential slot lets it pass.',
    detail:
      'Look from the front to see that both cranks share an axis. Two parallel edges represent the slotted ring in the drawing, keeping the path of the pin visible. Disengage the clutch and the output arm stops while the input crank continues to turn.',
    aliases: { 176: 'Crank clutch engaged', 177: 'Crank clutch released' },
  },
  controls: [pick('槽口方向', ['径向接合', '切向脱开']), range('销轴半径', 1.54, 2.2, 0.01, 1.82)],
  presets: { 177: [1, 1.82] },
  aliases: { 176: '曲柄离合接通', 177: '曲柄离合脱开' },
  angle: 63,
  build(g, [k, r]) {
    const h = -r - 0.806
    bench(g, h, 6.245, 3.467)
    post(g, 0, 0, h, -0.969, 1.021)
    const drive = arm(g, orange, r, -0.41, 0.217, 0.164)
    pin(drive, r, 0, -0.112, 0.708, 0.091)
    const out = arm(g, iron, r, 0.728, 0.239, 0.212, { holes: [[0, 0, bore]], flat: true })
    const head = group(out, r, 0, -0.734)
    head.rotation.z = k ? PI / 2 : 0
    disc(head, dark, 0, 0, 0.533, 0.519, 0.149)
    for (const i of [-1, 1]) box(head, steel, 0, i * 0.379, 0.139, 0.86, 0.204, 0.658, 0.044)
    return {
      move(t) {
        drive.rotation.z = t
        out.rotation.z = k ? PI / 2 : t
      },
      labels: [tag('输入臂', drive, 0.923, 0, 0.102, -1), tag('槽环', head, 0, 0.38, 0.479)],
      metric: k ? '输出静止' : '同相同速',
    }
  },
})
