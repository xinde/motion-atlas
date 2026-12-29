import { model, range, pick } from '../lib/solid.js'
import { anchorFrame } from '../lib/assemblies/anchor-frame.js'

export default model({
  refs: [288, 289, 303, 238],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '锚式擒纵机构',
  type: '钟摆往复 → 逐齿释放',
  desc: '摆杆带动锚形叉左右摆动，两个爪尖交替放行轮齿。慢放时注意轮子在两次步进之间是否回退。',
  detail:
    '后退式锁止时会轻微回摆，静止式则停在原位置。调到低速，比较轮面标记在停歇段的变化。爪面采用简化圆销表示，未模拟冲击和供能。',
  english: {
    title: 'Anchor escapement',
    summary:
      'The pendulum rocks an anchor whose two pallets release the teeth in turn. Watch for recoil between steps.',
    detail:
      'In a recoil escapement the wheel moves back slightly during locking. In a deadbeat escapement it stays still. Slow the motion and follow the mark on the wheel during each pause. Round pins represent the pallet faces. Impact and energy transfer are omitted.',
    aliases: {
      238: 'Short anchor',
      288: 'Recoil escapement',
      289: 'Deadbeat escapement',
      303: 'Triangular anchor',
    },
  },
  controls: [
    pick('擒纵形式', ['后退式', '静止式', '三角叉', '短叉']),
    range('轮齿数', 12, 26, 2, 18, ' 齿'),
    range('摆杆长度', 3.866, 5.12, 0.006, 4.4),
  ],
  aliases: { 288: '后退式擒纵', 289: '静止式擒纵', 303: '三角锚式擒纵', 238: '短叉擒纵' },
  presets: { 289: [1, 18, 4.4], 303: [2, 22, 4.796], 238: [3, 12, 4.058] },
  build(g, [k, n, L]) {
    return anchorFrame(g, n, L, k)
  },
})
