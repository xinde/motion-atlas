import {
  model,
  range,
  group,
  coil,
  brass,
  box,
  orange,
  ring,
  PI,
  iron,
  steel,
  rodX,
  bright,
  teal,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { linearActuator } from '../lib/assemblies/cutaway.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 104,
  classicTopic: 12,
  cat: '夹持',
  facets: { motion: ['流体 → 机械运动'], purpose: ['夹紧'], scene: ['教学演示', '机床'], also: ['流体传动'] },
  title: '串件芯轴液压钳',
  type: '流体 → 机械运动',
  desc: '活塞推动活动钳口，沿同一根芯轴同时夹紧多件套筒。',
  detail: '通过活塞示意压力行程，弹簧压缩随行程变化。调节件数时保持总装夹长度。',
  tryIt: ['把视角转到端面观察芯轴穿过工件。', 'Look along the arbor through the workpieces.'],
  reading: [
    {
      label: 'Artobolevsky № 3740 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/imagesViewer_content.jsp?id=26431023&skipSearchBar=1',
    },
  ],
  english: {
    title: 'Hydraulic arbor vise',
    summary: 'A piston clamps a stack of sleeves on one arbor.',
    detail:
      'The prescribed stroke compresses the spring. Total stack length stays fixed when the part count changes.',
    keywords: '',
  },
  keywords: 'A3740 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('套筒数量', 2, 5, 1, 3), range('打开行程', 0.41, 0.98, 0.01, 0.79)],
  build(g, [a, b]) {
    panel(g, 7.28, 3.85)
    const actuator = linearActuator(g, -2.54, -0.48, 0.29, 2.082),
      jaw = group(g),
      y = 0.661
    const spring = coil(g, brass, [0, 0, 0], [1, 0, 0], 0.173, 0.032, 8)
    box(jaw, orange, 0, -0.114, 0.425, 0.293, 1.031, 0.468)
    ring(jaw, orange, 0, y, 0.425, 0.312, 0.116, 0.296, 0.006).rotation.y = PI / 2
    box(g, iron, 2.21, -0.18, 0.346, 0.317, 1.18, 0.688)
    ring(g, steel, 2.21, y, 0.425, 0.313, 0.116, 0.319, 0.006).rotation.y = PI / 2
    rodX(g, bright, 0.68, y, 0.425, 0.101, 3.52)
    for (let i = 0; i < a; i++)
      ring(
        g,
        i % 2 ? brass : teal,
        0.407 + ((i + 0.5) * 1.636) / a,
        y,
        0.425,
        0.359,
        0.117,
        1.636 / a - 0.008,
        0.004
      ).rotation.y = PI / 2
    box(g, steel, 0.585, -0.737, 0.312, 3.42, 0.194, 0.621)
    return measured(
      (t, u) => {
        const dx = (1 - u) * b
        actuator.move(0.548 - dx)
        jaw.position.x = 0.247 - dx
        // The coil mesh stretches axially, including the wire at its ends.
        const allowance = ((2.035 - jaw.position.x - 0.162) * 0.032) / 1.064
        spring.join([jaw.position.x + 0.162 + allowance, -0.398, 0.425], [2.035 - allowance, -0.398, 0.425])
      },
      '剩余开度',
      () => 0.247 - jaw.position.x,
      '',
      tag('液压活塞', actuator.body, 0, 0.1, 0.12, -1),
      tag('活动钳口', jaw, 0, 0.19, 0.673)
    )
  },
})
