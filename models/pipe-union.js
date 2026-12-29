import {
  TAU,
  cos,
  group,
  bench,
  ring,
  model,
  range,
  round,
  tag,
  iron,
  steel,
  dark,
  orange,
} from '../lib/solid.js'
import { screw, nut } from '../lib/helix.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [248],
  cat: '联轴器',
  facets: { motion: ['旋转 → 直线'], purpose: ['连接与紧固'], scene: ['管道系统'], also: ['螺旋'] },
  title: '管路活接头',
  type: '旋紧螺母 → 轴向压合',
  desc: '两根管子保持不转，旋动外面的螺母，就能让凸缘向另一根管子靠紧。',
  detail:
    '从侧面观察螺母的台肩和上管凸缘。螺母沿外螺纹下降，台肩向下压住凸缘。调节螺距可比较相同旋转圈数下的轴向移动量。',
  english: {
    title: 'Pipe union',
    summary:
      'Turn the union nut to press one pipe flange against the other pipe while both pipes remain stationary.',
    detail:
      'Look from the side at the shoulder inside the nut and the flange on the upper pipe. As the nut travels down the external thread, the shoulder presses on the flange. Change the pitch to compare axial travel for the same number of turns.',
  },
  controls: [range('螺距', 0.193, 0.351, 0.002, 0.279), range('旋入圈数', 1, 3, 1, 2, ' 圈')],
  angle: 141,
  build(g, [p, n]) {
    bench(g, -2.639, 4.491, 3.317)
    const ax = gearbox(g)
    ring(ax, dark, 0, 0, -2.374, 1.162, 0.413, 0.509)
    ring(ax, steel, 0, 0, -1.746, 0.529, 0.413, 1.559)
    screw(ax, steel, 0, 0, -0.44, 0.62, 0.761, p, 1.946, { h: 0.413 })
    const sleeve = nut(ax, orange, 0, 0, 0, 0.62, 0.761, p, 1.747, {
      outer: 1.179,
      sides: 8,
      phase: (TAU * 0.44) / p,
    })
    ring(sleeve, orange, 0, 0, 0.941, 0.981, 0.556, 0.152, 0.019)
    const pipe = group(ax)
    ring(pipe, steel, 0, 0, 0.706, 0.612, 0.418, 0.302)
    ring(pipe, iron, 0, 0, 1.792, 0.519, 0.419, 2.368)
    return {
      move(t) {
        const q = (1 + cos(t)) * n * 0.5
        sleeve.position.z = pipe.position.z = q * p
        sleeve.rotation.z = q * TAU
      },
      labels: [tag('上管', pipe, 0.48, 0, 2.17), tag('活接螺母', sleeve, 0.549, -0.857, 0, -1)],
      metric: '压合行程 ' + round(p * n, 3),
    }
  },
})
