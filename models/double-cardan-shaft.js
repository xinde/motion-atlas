import {
  model,
  pick,
  range,
  bench,
  V,
  cos,
  deg,
  sin,
  T,
  group,
  steel,
  orange,
  teal,
  arm,
  PI,
  box,
  rodX,
  brass,
  rodY,
  ring,
  iron,
  mod,
  atan2,
  tag,
} from '../lib/solid.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 36,
  classicTopic: 1,
  cat: '联轴器',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['动力传递', '平衡与补偿'],
    scene: ['教学演示', '汽车'],
    also: ['空间运动'],
  },
  title: '双万向节相位补偿',
  type: '旋转 → 旋转',
  desc: '在中间轴两端布置等折角万向节，让后一级抵消前一级的转速波动。',
  detail: '两个十字轴分别满足耳轴正交条件。对正中间叉时两端等速，错装后输出相对理想匀速转动出现周期相位误差。',
  tryIt: [
    '对准中间叉观察相位差，再故意错开并增大折角。',
    'Align the center yokes, then misalign them and increase the operating angle. Watch phase error.',
  ],
  reading: [{ label: 'Double Cardan drive', url: 'https://shura.shu.ac.uk/20220/1/10700865.pdf#page=53' }],
  english: {
    title: 'Double Cardan phasing',
    summary: 'Two equal-angle universal joints can cancel each other’s speed variation.',
    detail:
      'Each cross has orthogonal trunnions. Aligned center yokes give uniform output. Misphasing produces a periodic error relative to uniform rotation.',
    keywords: 'hooke joint',
  },
  keywords: '万向联轴器',
  angle: 59,
  controls: [pick('中间叉相位', ['对正', '错开四分之一圈'], 0), range('折角', 8, 31, 1, 24, '°')],
  build(g, [phase, a]) {
    bench(g, -1.73, 7.81, 2.92)
    const X = V(1, 0, 0),
      axis = V(cos(a * deg), sin(a * deg), 0),
      matrix = new T.Matrix4()
    function basis(o, u, v) {
      o.quaternion.setFromRotationMatrix(matrix.makeBasis(u, v, V().crossVectors(u, v)))
    }
    function joint(s) {
      const body = group(g, s * 1.39, 0, 0)
      const forks = [0, 1].map(i => {
        const m = i ? steel : s < 0 ? orange : teal,
          fork = group(body)
        for (const j of [-1, 1]) {
          const cheek = arm(fork, m, 0.757, 0, 0.134, 0.124, { holes: [[0, 0, 0.071]], flat: true })
          cheek.rotation.x = -PI / 2
          cheek.position.y = 0.49 * j
        }
        box(fork, m, 0.742, 0, 0, 0.17, 1.069, 0.21)
        rodX(fork, m, i ? 1.102 : 1.458, 0, 0, 0.112, i ? 0.576 : 1.286)
        return fork
      })
      const cross = group(body)
      box(cross, brass, 0, 0, 0, 0.232, 0.232, 0.232)
      for (const sign of [-1, 1]) {
        rodX(cross, brass, sign * 0.345, 0, 0, 0.061, 0.473)
        rodY(cross, brass, 0, sign * 0.345, 0, 0.061, 0.473)
      }
      const support = group(body, s * 1.63 * axis.x, s * 1.63 * axis.y, 0)
      const bearing = ring(support, iron, 0, 0, 0, 0.254, 0.126, 0.39, 0.01)
      bearing.quaternion.setFromUnitVectors(V(0, 0, 1), axis)
      const H = 1.73 + support.position.y - 0.237
      box(support, iron, 0, -0.237 - H / 2, 0, 0.22, H, 0.3)
      return {
        fork: forks[0],
        pose(u, v) {
          basis(forks[0], axis.clone().multiplyScalar(s), u)
          basis(forks[1], X.clone().multiplyScalar(-s), v)
          basis(cross, u, v)
        },
      }
    }
    const left = joint(-1),
      right = joint(1),
      Y = V(-axis.y, axis.x, 0)
    let error
    return measured(
      t => {
        const a1 = Y.clone().multiplyScalar(cos(t))
        a1.z = sin(t)
        const a2 = V().crossVectors(X, a1).normalize(),
          b2 = a2.clone().applyAxisAngle(X, (phase * PI) / 2),
          b1 = V().crossVectors(b2, axis).normalize()
        left.pose(a1, a2)
        right.pose(b1, b2)
        error = (mod(atan2(b1.z, b1.dot(Y)) - t - (phase * PI) / 2 + PI) - PI) / deg
      },
      '相位误差',
      () => error,
      '°',
      tag('输入叉', left.fork, 0.41, 0.49, 0, -1),
      tag('输出叉', right.fork, 0.41, -0.49, 0)
    )
  },
})
