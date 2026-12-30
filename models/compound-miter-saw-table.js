import {
  model,
  range,
  bench,
  rodY,
  dark,
  group,
  iron,
  box,
  orange,
  paint,
  disc,
  teal,
  rodX,
  steel,
  cos,
  PI,
  sin,
  deg,
  tan,
  tag,
} from '../lib/solid.js'
import { pine, rig } from '../lib/assemblies/exhibit.js'
import { ray, laser, cyan } from '../lib/assemblies/optics.js'

export default model({
  refs: [],
  project: 100,
  modern: true,
  cat: '加工',
  facets: {
    motion: ['空间复合运动', '摆动 → 摆动'],
    purpose: ['切削与成形', '导向与支承'],
    scene: ['木工', '手动工具'],
  },
  title: '双轴斜切锯工作台',
  type: '空间复合运动',
  desc: '工作台转向与锯头倾斜独立叠加，观察切平面与工件的交线。',
  detail:
    '下回转台确定水平斜切角，锯头绕台面上方的轴再倾斜。橙线标出锯片平面与木料顶面的交线，蓝线标出前侧截痕。锯片停在工件上方，便于比较两个角度。',
  english: {
    title: 'Compound miter saw table',
    summary: 'A rotating table and a tilting head set a compound cut.',
    detail:
      'The orange line is the intersection of the blade plane with the top of the stock. The blue line continues down the front face. The blade stays above the stock to keep both angles visible.',
  },
  keywords: '斜切角 倾斜角',
  angle: 121,
  controls: [range('斜切角', -42, 42, 1, 27, '°'), range('锯头倾角', -33, 33, 1, 21, '°')],
  build(g, [miter, bevel]) {
    bench(g, -1.588, 7.697, 6.427)
    rodY(g, dark, 0, -1.049, 0, 1.706, 1.027)
    const table = group(g)
    rodY(table, iron, 0, -0.349, 0, 2.887, 0.338)
    box(table, orange, 0, -0.149, 2.281, 0.174, 0.09, 0.951)
    box(g, pine, 0, 0.143, 0, 6.653, 0.601, 1.176, 0.079)
    box(table, paint, 0, 0.283, -2.166, 0.516, 1.019, 0.531)
    const saw = group(table, 0, 0.468, 0)
    disc(saw, teal, 0, 0, -1.779, 0.244, 0.199)
    box(saw, teal, 0, 0.867, -1.671, 0.356, 1.909, 0.257)
    box(saw, iron, 0.582, 1.802, -1.687, 1.158, 0.348, 0.337)
    box(saw, dark, 1.013, 1.798, -0.844, 0.312, 0.34, 1.832)
    rodX(saw, iron, 0.651, 1.811, 0, 0.204, 1.016)
    const blade = group(saw, 0, 1.811, 0)
    rodX(blade, steel, 0, 0, 0, 1.277, 0.164)
    rodX(blade, orange, 0, 0, 0, 0.364, 0.242)
    for (let i = 0; i < 26; i++)
      box(
        blade,
        iron,
        0,
        1.271 * cos((i * PI) / 13),
        1.271 * sin((i * PI) / 13),
        0.17,
        0.163,
        0.149,
        0.015
      ).rotation.x = (i * PI) / 13 + 0.32
    const top = ray(g, laser, 0.026),
      front = ray(g, cyan, 0.023)
    return rig(
      (t, u) => {
        const a = (table.rotation.y = miter * deg * u),
          b = (saw.rotation.z = bevel * deg * u)
        blade.rotation.x = 2 * t
        const cut = (y, z) => [z * tan(a) + ((0.468 - y) * tan(b)) / cos(a), y, z]
        top.join(cut(0.455, -0.592), cut(0.455, 0.592))
        front.join(cut(0.455, 0.598), cut(-0.148, 0.598))
      },
      tag('倾转锯头', blade, 0, 0.654, 0.426),
      tag('水平转台', table, 0, -0.212, 2.327, 1, 1),
      tag('顶面交线', top, 0, 0.197, 0, -1)
    )
  },
})
