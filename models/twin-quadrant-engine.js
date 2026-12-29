import {
  PI,
  xy,
  crossing,
  face,
  model,
  range,
  post,
  bench,
  pin,
  pulley,
  tag,
  brass,
  steel,
  iron,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'
import { fanCase, flap } from '../lib/assemblies/valve-chambers.js'

export default model({
  refs: [423],
  cat: '活塞',
  facets: {
    motion: ['摆动 → 旋转', '流体 → 机械运动'],
    purpose: ['动力转换', '运动合成'],
    scene: ['发动机'],
    also: ['连杆'],
  },
  title: '双扇缸共曲柄机',
  type: '两组摆动 → 旋转',
  desc: '两只扇形活塞各有自己的支点，连杆却都接在同一个曲柄销上。两边的极限位置出现在不同角度。',
  detail:
    '两活塞一上一下，各自在扇形腔内摆动。模型用两组闭环连杆求出活塞转角，连杆和曲柄销在轴向分层装配。原图中跨接两腔的进排气管路从略。',
  english: {
    title: 'Twin quadrant engine',
    summary:
      'Two sector pistons pivot separately but share one crankpin. Each reaches the end of its swing at a different angle.',
    detail:
      'One piston swings in an upper sector and the other in a lower one. Two closed linkages determine their angles. The connecting rods occupy separate positions along the crankpin. The model omits the shared inlet and exhaust piping.',
  },
  controls: [range('曲柄半径', 0.339, 0.621, 0.003, 0.489), range('摆臂长度', 1.413, 1.77, 0.003, 1.68)],

  build(g, [r, R]) {
    const D = 2.179,
      h = -2.533,
      L = 1.789
    bench(g, h, 7.563, 3.56)
    post(g, 0, 0, h, -1.232, 0.788)
    const crank = pulley(g, 0, 0, 0.598, r + 0.188, iron, 0.279, 0)
    pin(crank, r, 0, 0.123, 0.987)
    const rods = [0, 1].map(i => {
      const P = [D * (2 * i - 1), 0],
        z = 1.011 + 0.355 * i
      post(g, ...P, h, -0.994, 0.378)
      const c = fanCase(g, ...P, R + 0.336, 0.211, 1.827)
      c.rotation.z = i * PI
      const paddle = flap(g, ...P, R + 0.336)
      pin(paddle, R, 0, 0.235, z + 0.121)
      return { P, paddle, rod: connecting(g, i ? brass : steel, L, z) }
    })
    return {
      move(t) {
        crank.rotation.z = t
        const Q = xy(0, 0, r, t)
        for (const { P, paddle, rod } of rods) {
          const A = crossing(P, Q, R, L)
          face(paddle, P, A)
          face(rod, A, Q)
        }
      },
      labels: [tag('活塞', rods[0].paddle, R * 0.675, 0, 0.265, -1), tag('共用曲柄销', crank, r, 0, 1.65)],
    }
  },
})
