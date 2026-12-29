import { model, range, pick } from '../lib/solid.js'
import { anchorFrame } from '../lib/assemblies/anchor-frame.js'

export default model({
  refs: [292, 297, 304],
  cat: '擒纵',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['计时', '锁定与释放'],
    scene: ['钟表'],
    also: ['钟表'],
  },
  title: '销钉轮擒纵',
  type: '双爪交替 → 分步放行',
  desc: '用一圈凸起的圆销代替轮齿。两只爪交替扣住销钉，使钟轮按摆动的节奏前进。',
  detail:
    '正面看入锁和出锁，侧面看两个爪是否位于轮子的同一侧。图 292 采用前后错开的销列，297 采用灯笼轮，304 采用可更换的独立圆销。',
  english: {
    title: 'Pin wheel escapement',
    summary:
      'Projecting pins replace teeth on the escape wheel. Two pallets catch them in turn to keep time with the swing.',
    detail:
      'Watch the lock and release from the front. Turn to the side to see which face of the wheel each pallet reaches. Figure 292 uses staggered rows of pins, 297 a lantern wheel and 304 individual replaceable pins.',
    aliases: { 292: 'Double pin escapement', 297: 'Lantern escapement', 304: 'Pin escapement' },
  },
  controls: [pick('销列结构', ['前后错层', '灯笼轮', '独立销']), range('分度数', 10, 20, 2, 14, ' 格')],
  aliases: { 292: '双面销擒纵', 297: '灯笼轮擒纵', 304: '销钉擒纵' },
  presets: { 297: [1, 10], 304: [2, 16] },
  build(g, [k, n]) {
    return anchorFrame(g, n, 4.55, k + 4)
  },
})
