import {
  model,
  range,
  bench,
  rodY,
  iron,
  box,
  paint,
  disc,
  steel,
  group,
  orange,
  TAU,
  ring,
  dark,
  PI,
  rodX,
  polygon,
  teal,
  deg,
  tag,
} from '../lib/solid.js'
import { stud, ceramic, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 149,
  modern: true,
  cat: '风轮',
  facets: {
    motion: ['摆动 → 摆动', '旋转 → 旋转'],
    purpose: ['动力转换', '调速与稳速'],
    scene: ['风能与水能'],
  },
  title: '风机叶根变桨',
  type: '摆动 → 摆动',
  desc: '叶片绕自身纵轴改变迎角，轮毂仍绕主轴转动。',
  detail:
    '轮毂绕水平主轴旋转，每片叶根另有一只沿展向的轴承。各叶片同步改变扭转角，前缘色带可帮助分辨顺桨和迎风姿态。这里不计算气动力。',
  english: {
    title: 'Blade pitch bearing',
    summary: 'Each wind turbine blade pitches about its span as the hub spins.',
    detail:
      'A bearing at each blade root allows independent pitch about a radial axis. Leading-edge colors expose the change in orientation. Aerodynamic loads are omitted.',
  },
  keywords: '桨距 轮毂转速',
  angle: 42,
  controls: [range('叶根桨距角', -7, 62, 1, 27, '°'), range('轮毂转速', 0.4, 1.65, 0.05, 0.95)],
  build(g, [pitch, speed]) {
    bench(g, -3.689, 5.73, 4.727)
    rodY(g, iron, 0, -1.68, -0.985, 0.262, 4.016)
    box(g, paint, 0, 0.597, -0.811, 1.119, 0.673, 1.687, 0.117)
    disc(g, steel, 0, 0.585, 0.269, 0.246, 0.423)
    const hub = group(g, 0, 0.585, 0.85)
    disc(hub, orange, 0, 0, 0, 0.621, 0.722)
    stud(hub, 0, 0, 0.397, 0.221)
    const blades = []
    for (let i = 0; i < 3; i++) {
      const base = group(hub)
      base.rotation.z = (TAU * i) / 3
      ring(base, dark, 0.764, 0, 0, 0.291, 0.187, 0.247).rotation.y = PI / 2
      const pitchAxis = group(base)
      rodX(pitchAxis, iron, 0.907, 0, 0, 0.157, 0.556)
      polygon(
        pitchAxis,
        ceramic,
        [
          [1.122, -0.189],
          [1.483, -0.424],
          [3.493, -0.078],
          [3.559, 0.052],
          [1.532, 0.193],
          [1.168, 0.164],
        ],
        0,
        0.121,
        [],
        0.016
      )
      polygon(
        pitchAxis,
        teal,
        [
          [1.162, 0.116],
          [1.542, 0.134],
          [3.531, 0.017],
          [3.537, 0.066],
          [1.536, 0.194],
          [1.182, 0.163],
        ],
        0.072,
        0.028,
        [],
        0.008
      )
      blades.push(pitchAxis)
    }
    return rig(
      (t, u) => {
        hub.rotation.z = t * speed
        for (const o of blades) o.rotation.x = (pitch * u - 7) * deg
      },
      tag('变桨轴承', blades[0], 0.771, 0.128, 0.221),
      tag('叶片前缘', blades[1], 2.319, 0.128, 0.076, -1),
      tag('轮毂', hub, 0, 0, 0.458)
    )
  },
})
