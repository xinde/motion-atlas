import {
  model,
  range,
  sin,
  xy,
  angle,
  steel,
  teal,
  brass,
  group,
  T,
  TAU,
  hole,
  plate,
  orange,
  pin,
  box,
  iron,
  disc,
  bright,
  place,
} from '../lib/solid.js'
import { diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 29,
  classicTopic: 5,
  cat: '量具',
  facets: {
    motion: ['直线 → 直线', '旋转 → 直线'],
    purpose: ['计数与测量', '运动合成'],
    scene: ['教学演示', '仪器仪表'],
    also: ['凸轮', '连杆'],
  },
  title: '凸轮变臂乘法器',
  type: '直线 → 直线',
  desc: '偏心凸轮升降中间支点，槽杆把输入位移乘上随相位变化的比例。',
  detail:
    '上下导轨之间的距离不变，中间支点把槽杆分成两段。输出与输入方向相反，长度比等于上下力臂之比。假设从动件持续贴合。',
  tryIt: [
    '保持相位，改变输入偏移，看输出与输入的比值是否改变。',
    'Hold phase and change the input offset. Check whether the output ratio changes.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 3204 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25580023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Cam and variable-lever multiplier',
    summary: 'An eccentric moves the fulcrum and scales the input by a phase-dependent factor.',
    detail:
      'Fixed guide separation makes the lever-arm ratio determine the opposite output. Preload keeps the flat follower against the eccentric.',
    keywords: 'analog multiplication',
  },
  keywords: '函数乘法 A3204 阿尔托博列夫斯基 Artobolevsky',
  angle: 48,
  controls: [range('输入偏移', 0.43, 1.27, 0.01, 0.96), range('凸轮偏心距', 0.17, 0.39, 0.01, 0.31)],
  build(g, [x, r]) {
    function solve(t) {
      const h = 1.66 + r * sin(t),
        P = [x, 0],
        Q = [x * (1 - 3.32 / h), 3.32]
      return {
        P,
        Q,
        F: [0, h],
        U: [-2.29, 3.32],
        V: [-0.18, 3.32],
        X: [0.28, 0],
        Y: [1.58, 0],
        A: [0, 1.18],
        B: [0, 2.15],
        R: xy(...P, 5.19, angle(P, Q)),
      }
    }
    return diagram(
      g,
      solve,
      [
        ['UV', 0, steel, 'Q'],
        ['XY', 2, steel, 'P'],
        ['AB', 2, teal, 'F'],
        ['PR', 3, brass, 'FQ', 'P'],
      ],
      {
        trace: 'Q',
        labels: [
          ['Q', '乘积输出', -1],
          ['F', '可动支点'],
          ['P', '输入滑销'],
        ],
        readout: ['杠杆倍率', p => -p.Q[0] / x],
        hardware(root) {
          const wheel = group(root, 0, 0.86, 0),
            shape = new T.Shape()
          shape.absarc(r, 0, 0.636, 0, TAU)
          hole(shape, 0, 0, 0.08)
          plate(wheel, orange, shape, 0, 0, 0.129, 0.18, 0)
          pin(root, 0, 0.86, 0, 0.255, 0.066, 0)
          const slide = group(root)
          box(slide, iron, 0, -0.078, 0.131, 1.18, 0.155, 0.19)
          disc(slide, bright, 0, 0, 0.347, 0.058, 0.251)
          disc(root, iron, 1.58, 0.119, 0.25, 0.027, 0.5)
          disc(root, iron, 0, 2.26, 0.25, 0.028, 0.5)
          return (t, p) => {
            wheel.rotation.z = t
            place(slide, p.F)
          }
        },
      }
    )
  },
})
