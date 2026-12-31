import { model, pick, range, PI, group, ring, brass, box, iron, ball, steel, coil, tag } from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { linearActuator } from '../lib/assemblies/cutaway.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 106,
  classicTopic: 12,
  cat: '阀门',
  facets: {
    motion: ['流体 → 机械运动'],
    purpose: ['配气与控流', '切换与联锁'],
    scene: ['教学演示', '管道系统'],
    also: ['气动'],
  },
  title: '先导顶开式单向阀',
  type: '流体 → 机械运动',
  desc: '先导活塞经顶杆推开钢球，让原本封闭的方向也能通流。',
  detail: '切换到正向压力时，钢球自行移开，顶杆保持缩回。只演示阀芯位置，不求压力与流量。',
  tryIt: ['对比两种方式下顶杆是否接触阀球。', 'Which mode requires the rod to touch the ball?'],
  reading: [
    {
      label: 'Artobolevsky № 3632 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=26323023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Pilot-operated check valve',
    summary: 'A pilot piston unseats the ball to allow reverse flow.',
    detail:
      'With forward pressure the ball lifts independently of the rod. Positions are prescribed without solving fluid dynamics.',
    keywords: '',
  },
  keywords: 'A3632 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [pick('开启方式', ['先导顶开', '正向压开'], 0), range('开阀行程', 0.19, 0.44, 0.01, 0.32)],
  build(g, [a, b]) {
    panel(g, 6.44, 3.45)
    const cylinder = linearActuator(g, 2.08, 0, 0.291, 2.006)
    cylinder.base.rotation.z = PI
    const body = group(g, 0, 0, 0.425)
    ring(body, brass, 0.074, 0, 0, 0.402, 0.178, 0.139, 0.004).rotation.y = PI / 2
    for (const s of [-1, 1]) box(body, iron, -0.551, s * 0.47, -0.029, 3.19, 0.132, 0.781)
    box(body, iron, -2.117, 0, -0.029, 0.161, 0.81, 0.779)
    const sphere = ball(body, steel, 0, 0, 0, 0.31),
      spring = coil(body, brass, [0, 0, 0], [1, 0, 0], 0.136, 0.026, 9)
    return measured(
      (t, u) => {
        const lift = b * u
        sphere.position.x = -0.259 - lift
        cylinder.move(a ? -0.213 : 0.016 + lift)
        spring.join([-1.988, 0, 0], [sphere.position.x - 0.319, 0, 0])
      },
      '阀球升程',
      () => -0.259 - sphere.position.x,
      '',
      tag('阀球', sphere, 0, 0, 0.345, -1),
      tag('先导活塞', cylinder.body)
    )
  },
})
