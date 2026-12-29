import {
  cos,
  sin,
  round,
  bench,
  post,
  pin,
  bore,
  pulley,
  ring,
  iron,
  dark,
  orange,
  brass,
  belt,
  tag,
  model,
  range,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'
import { cord, routing } from '../lib/bands.js'

export default model({
  refs: [243],
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递', '换向'], scene: ['机床'] },
  title: '一带双立轴',
  type: '水平轴 → 两根竖轴',
  desc: '同一根绳带绕过两边的立轴带轮，再经两只导轮下沉，包住中间的水平轴轮。',
  detail:
    '俯视可以看到绕在立轴轮上的两段半圆，正面能看到导轮把后侧绳股压向主轮。带长固定且不打滑时，两根等径立轴同向同速。',
  english: {
    title: 'Twin spindle belt drive',
    summary:
      'A cord wraps around pulleys on two vertical shafts. Two guides take it down around the horizontal shaft pulley.',
    detail:
      'Look down to see the semicircular wraps around the pulleys on the vertical shafts. From the front, watch the guides deflect the rear strand toward the main wheel. With constant belt length and no slip, equal vertical pulleys turn together at the same speed.',
  },
  controls: [range('主轮半径', 0.651, 1.074, 0.003, 0.864), range('立轴轮半径', 0.497, 0.866, 0.003, 0.749)],

  build(g, [r, R]) {
    const x = 2.681,
      X = 1.554,
      b = -2.177,
      Y = 0.834,
      y = -0.332,
      z = -R - 0.046,
      d = 0.29
    bench(g, b, 7.965, 3.959)
    const sides = [-1, 1].map(i => {
      const a = gearbox(g, i * x, Y)
      pin(a, 0, 0, b - Y, 1.145)
      ring(a, iron, 0, 0, -2.296, 0.246, bore, 1.413)
      ring(a, dark, 0, 0, -0.936, 0.178, bore, 1.227)
      const wheel = pulley(a, 0, 0, 0, R, iron, 0.485, 5)
      post(g, i * X, Y - d - 0.046, b, -1.559, z + 0.332)
      const idler = pulley(g, i * X, Y - d - 0.046, z, d, brass, 0.272, 0)
      return { wheel, idler }
    })
    post(g, 0, y, b, -1.559, 0.373)
    const main = pulley(g, 0, y, z, r, orange, 0.436)
    const track = routing(
      [
        [-x, Y, 0],
        [-X, Y - d - 0.046, -d - 0.046],
        [0, y, r + 0.046],
        [X, Y - d - 0.046, -d - 0.046],
        [x, Y, 0],
      ],
      false
    )
    const len = Math.PI * -z,
      w = cord(g, belt, 0.036, 462, 10, true)
    w.setPath(f => {
      let s = (track.L + len * 2 + 2 * x) * f
      if (s <= track.L) return [...track.point(s), z]
      s -= track.L
      if (s <= len) return [x - z * sin(s / -z), Y, z * cos(s / -z)]
      s -= len
      if (s <= 2 * x) return [x - s, Y, -z]
      s -= 2 * x
      return [-x + z * sin(s / -z), Y, -z * cos(s / -z)]
    })
    return {
      move(t) {
        main.rotation.z = t
        for (const { wheel, idler } of sides) {
          wheel.rotation.z = (-t * (r + 0.046)) / (R + 0.046)
          idler.rotation.z = (-t * (r + 0.046)) / (d + 0.046)
        }
      },
      labels: [tag('水平轴', main, 0, 0, 0.319, -1), tag('立轴轮', sides[1].wheel, 0.42, 0, 0.264)],
      metric: '两路速比 ' + round((r + 0.046) / (R + 0.046), 3),
    }
  },
})
