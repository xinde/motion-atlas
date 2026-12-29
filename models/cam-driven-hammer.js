import { range, pick, model } from '../lib/solid.js'
import { liftPair } from '../lib/assemblies/cam-lift.js'

export default model({
  refs: [72, 353],
  cat: '凸轮',
  facets: {
    motion: ['旋转 → 摆动', '旋转 → 间歇'],
    purpose: ['切削与成形', '往复驱动'],
    scene: ['金属加工'],
    also: ['连杆'],
  },
  title: '凸轮杠杆锤',
  type: '连续旋转 → 间歇锤击',
  desc: '凸轮先抬起锤杆，再让锤头落回砧面。增加凸起数，一圈中的锤击次数也增加。',
  detail:
    '锤杆的固定轴位于右端。图 72 中凸轮在锤杆中段施力，左端行程放大。图 353 中支点移到锤头和凸轮之间，使用相反一侧的铰接。这里按接触轮廓定位，省略冲击和反弹。',
  english: {
    title: 'Cam-driven hammer',
    summary:
      'The cam lifts the hammer beam and lets the head drop onto the anvil. More lobes give more blows per turn.',
    detail:
      'With the pivot at the right end in Fig. 72, the cam lifts the middle of the beam and the left end moves farther. Fig. 353 puts the pivot between the hammer and cam, so they act on opposite arms. The model follows the contact profile and omits impact and rebound.',
    aliases: { 72: 'End-pivot hammer', 353: 'Center-pivot hammer' },
  },
  controls: [
    range('凸起数', 1, 4, 1, 4, ' 个'),
    range('凸起高度', 0.251, 0.629, 0.001, 0.51),
    pick('支点布置', ['端支点', '中支点']),
  ],
  aliases: { 72: '端支点杠杆锤', 353: '中支点杠杆锤' },
  presets: { 353: [4, 0.52, 1] },
  build(g, [n, h, k]) {
    const result = liftPair(g, n, h, k === 1)
    result.labels[0][0] = '锤头'
    result.metric = '每圈 ' + n + ' 次落锤'
    return result
  },
})
