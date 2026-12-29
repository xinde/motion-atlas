import {
  PI,
  cos,
  sin,
  round,
  range,
  pick,
  model,
  group,
  bench,
  post,
  rodY,
  box,
  tag,
  steel,
  iron,
  dark,
  bright,
} from '../lib/solid.js'
import { polar, cam, support, lifterStand } from '../lib/cam.js'
import { wipers } from '../lib/assemblies/cam-lift.js'

export default model({
  refs: [85, 138, 286],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '行程调节'], scene: ['自动化', '发动机', '汽车'] },
  title: '凸轮直动顶杆',
  type: '轮廓转动 → 顶杆升降',
  desc: '顶杆的接触面从轮廓的最高点获得位移。切换轮廓，比较缓升快回、起伏运动和短摆升程。',
  detail:
    '图 85 的拨片抬起冲杆，图 138 利用曲面改变速度，图 286 用摇轴上的凸趾开启提升阀。这个剖开示例用同一导向件展示三种接触规律。回落按轮廓跟随处理。',
  english: {
    title: 'Cam and follower',
    summary:
      'The high point under the follower sets its lift. Try a slow rise and quick return, repeated lobes or a short swing.',
    detail:
      'A wiper lifts the rod in Fig. 85, a curved profile varies its speed in Fig. 138, and a toe on a rocking shaft opens a poppet valve in Fig. 286. The cutaway uses one guide for all three, with the follower tracking the profile on descent.',
    aliases: { 85: 'Twin wiper drop rod', 138: 'Variable lift cam', 286: 'Cam-operated poppet' },
  },
  controls: [
    pick('驱动轮廓', ['双拨片', '渐升曲面', '摆动凸趾']),
    range('凸起高度', 0.23, 0.743, 0.001, 0.554),
  ],
  presets: { 138: [1, 0.621], 286: [2, 0.55] },
  aliases: { 85: '双拨片落杆', 138: '变速顶杆凸轮', 286: '凸趾提升阀' },
  build(g, [k, h]) {
    const b = -2.812,
      y = -0.883
    bench(g, b, 5.389, 2.739)
    post(g, 0, y, b, -0.713, 0.324)
    const pts =
      k === 0
        ? wipers(2, 0.586, h, 0.894)
        : k === 1
          ? wipers(1, 0.623, h, 0.674)
          : polar(u => 0.6 + h * Math.max(0, cos(u)) ** 3)
    const disk = cam(g, 0, y, 0, pts)
    const slide = group(g)
    box(slide, steel, 0, 0.081, 0, 3.161, 0.162, 0.353)
    rodY(slide, bright, 0, 1.297, 0, 0.104, 2.36)
    rodY(slide, dark, 0, 2.49, 0, 0.245, 0.116)
    lifterStand(g, 0, 1.706, b)
    if (!k) {
      box(slide, dark, 1.548, -1.124, 0, 0.163, 2.166, 0.244)
      box(slide, iron, 1.588, -2.079, 0, 0.515, 0.228, 0.48)
    }
    return {
      move(t) {
        const a = k === 2 ? (PI / 2) * (1 + sin(t)) : t
        disk.rotation.z = a
        slide.position.y = y + support(pts, PI / 2 - a) + 0.008
      },
      labels: [tag('推杆', slide, 0, 0.79, 0.11, 1), tag('凸轮', disk, 0, 0, 0.429, -1, 1)],
      metric: '轮廓高度 ' + round(h, 3),
    }
  },
})
