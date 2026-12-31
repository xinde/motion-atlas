import {
  model,
  range,
  bench,
  group,
  steel,
  orange,
  disc,
  brass,
  teal,
  iron,
  bright,
  sin,
  TAU,
  tag,
} from '../lib/solid.js'
import { screwAxis, fixedThread } from '../lib/assemblies/thread-drive.js'
import { screw } from '../lib/helix.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 93,
  classicTopic: 10,
  cat: '螺旋',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['教学演示', '工业传动'] },
  title: '串接双螺杆换速',
  type: '旋转 → 旋转',
  desc: '两根螺杆一同平移，转速由两只固定螺母的导程决定。',
  detail: '中部止推联接允许两杆彼此相对转动。相同的轴向移动量需要不同的旋转角。',
  tryIt: ['把导程调成一样，比较两端手柄。', 'Set equal leads and compare the handles.'],
  reading: [
    {
      label: 'Artobolevsky № 2205 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25324023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Lead-ratio screw coupling',
    summary: 'Two screws translate together at different rotational speeds.',
    detail:
      'A thrust joint allows relative rotation while imposing equal axial travel. The leads determine the speed ratio.',
    keywords: '',
  },
  keywords: 'A2205 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('左旋进导程', 0.31, 0.5, 0.01, 0.37), range('右旋进导程', 0.33, 0.59, 0.01, 0.47)],
  build(g, [a, b]) {
    bench(g, -1.31, 8.49, 2.91)
    const axis = screwAxis(g, 0, 0, 0),
      stage = group(axis)
    const wheels = [a, b].map((p, i) => {
      const d = i ? 1 : -1,
        z = d * 1.67
      fixedThread(axis, z, 0.218, 0.306, p)
      const o = screw(stage, i ? steel : orange, 0, 0, z, 0.218, 0.306, p, 2.91)
      disc(o, brass, 0, 0, -d * 1.551, 0.259, 0.184)
      disc(o, i ? teal : orange, 0, 0, d * 1.585, 0.546, 0.244)
      disc(o, iron, 0.402, 0, d * 1.819, 0.077, 0.237)
      return o
    })
    disc(wheels[0], bright, 0, 0, 1.67, 0.147, 0.052)
    return measured(
      t => {
        stage.position.z = 0.556 * sin(t)
        wheels[0].rotation.z = (TAU * stage.position.z) / a
        wheels[1].rotation.z = (TAU * stage.position.z) / b
      },
      '角速度比',
      () => a / b,
      '',
      tag('输入丝杆', wheels[0], 0.32, 0, -1.02, -1),
      tag('输出丝杆', wheels[1], 0.32, 0, 1.02)
    )
  },
})
