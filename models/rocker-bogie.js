import {
  model,
  range,
  bench,
  group,
  box,
  paint,
  teal,
  disc,
  steel,
  iron,
  PI,
  brass,
  hypot,
  atan2,
  orange,
  deg,
  sin,
  rotate,
  cos,
  asin,
  place,
  tag,
} from '../lib/solid.js'
import { ceramic } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { roadWheel } from '../lib/assemblies/road.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 22,
  cat: '车轮悬架',
  facets: {
    motion: ['摆动 → 摆动', '空间复合运动'],
    purpose: ['平衡与补偿', '导向与支承'],
    scene: ['机器人', '公共交通'],
    also: ['连杆'],
  },
  title: '火星车摇臂转向架',
  type: '摆动 → 摆动',
  desc: '六只轮子经过错开的起伏路面，左右摇臂各自摆动，车身俯仰取两侧摆角的平均值。',
  detail:
    '单侧前轮连在长摇臂上，中、后轮共用短摇臂。先解两只后轮的接地高度，再求长摇臂的倾角。两侧支点共同决定车身侧倾。路面相对机身移动，省略差动器内部齿形和轮胎弹性。',
  tryIt: [
    '从正面看长短摇臂，再切到右侧观察左右轮高度。把错峰角调大，检查车身如何兼顾两边。',
    'Watch each pair of rockers from the front, then switch to Right view. Increase the terrain phase offset and compare wheel height on both sides.',
  ],
  reading: [
    {
      label: 'NASA · Perseverance suspension',
      url: 'https://science.nasa.gov/mission/mars-2020-perseverance/rover-components/',
    },
  ],
  english: {
    title: 'Rocker–bogie suspension',
    summary: 'Six wheels follow out-of-phase tracks. The chassis takes the mean pitch of the two rockers.',
    detail:
      'Each front wheel rides on a long rocker. The other two share a bogie. Solving both contact constraints locates the two chassis pivots and determines roll. The tracks move relative to the body. Tire flex and differential gear details are omitted.',
    keywords: 'Mars rover|rocker bogie|Perseverance',
  },
  keywords: '差动摇臂 火星探测车 六轮越障',
  angle: 82,
  viewDirection: [6, 6, 13],
  controls: [
    range('地形起伏', 0.11, 0.43, 0.02, 0.31),
    range('左右错峰角', 25, 165, 5, 115, '°'),
    range('短摇臂半跨', 0.92, 1.13, 0.01, 1.04),
  ],
  build(g, [height, shift, spread]) {
    bench(g, -2.21, 8.191, 5.609)
    const R = 0.556,
      low = -0.814,
      span = 1.478
    const body = group(g)
    box(body, paint, 0, 0.132, 0, 3.436, 0.569, 1.977, 0.165)
    box(body, ceramic, 0, 0.441, 0, 3.278, 0.097, 1.857)
    for (const k of [-1, 0, 1]) box(body, teal, 1.055 * k, 0.507, 0, 0.991, 0.058, 1.739)
    disc(body, steel, 0, 0, 0, 0.139, span * 2 + 0.177)
    const tracks = [-1, 1].map(s => {
      const track = gridSurface(g, iron, 100, 4)
      const base = group(g)
      const wheels = Array.from({ length: 3 }, () => {
        const o = group(base)
        const tire = roadWheel(o, 0, 0, 0, R, 0.585)
        if (s < 0) tire.rotation.y = PI
        disc(o, brass, 0, 0, s * 0.413, 0.109, 0.348)
        return { o, tire }
      })
      const rocker = group(base, 0, 0, s * 0.682)
      const bogie = group(base, 0, 0, s * 0.887)
      function beam(o, m, x, y) {
        const d = hypot(x, y)
        const b = box(o, m, x / 2, y / 2, 0, d + 0.036, 0.21, 0.156)
        b.rotation.z = atan2(y, x)
      }
      beam(rocker, orange, 2.176, -1.283)
      beam(rocker, orange, -1.183, -0.347)
      beam(bogie, teal, -spread, -0.936)
      beam(bogie, teal, spread, -0.936)
      disc(rocker, steel, 0, 0, -s * 0.244, 0.194, 0.625)
      disc(bogie, brass, 0, 0, -s * 0.033, 0.163, 0.142)
      for (const w of wheels.slice(0, 2)) disc(w.o, iron, 0, 0, s * 0.695, 0.132, 0.193)
      return { wheels, rocker, bogie, base, s, track }
    })
    // The guide is a normal offset of the hub path. Solve pitch with a nested
    // pair of scalar closures so neither bogie changes its wheelbase.
    function solve(row, t) {
      const k = 1.07,
        bias = t + (row.s * shift * deg) / 2
      const path = x => low + height * sin(x * k + bias)
      function state(a) {
        const [xf, yf] = rotate([2.176, -1.283], a)
        const pivot = path(xf) - yf
        const [xb, yb] = rotate([-1.183, -0.347], a)
        const center = pivot + yb
        let lo = -0.69,
          hi = 0.69
        for (let i = 0; i < 21; i++) {
          const b = (lo + hi) / 2
          const x = xb + 0.936 * sin(b),
            d = spread * cos(b)
          if (2 * spread * sin(b) > path(x + d) - path(x - d)) hi = b
          else lo = b
        }
        const b = (lo + hi) / 2
        const wheels = [-spread, spread].map(v => {
          const [x, y] = rotate([v, -0.936], b)
          return [x + xb, y + center]
        })
        const error = wheels[0][1] - path(wheels[0][0])
        return { error, a, b, wheels: [...wheels, [xf, path(xf)]], pivot, xb, center }
      }
      let lo = -0.486,
        hi = 0.486
      for (let i = 0; i < 23; i++) {
        const mid = (lo + hi) / 2
        if (state(mid).error > 0) lo = mid
        else hi = mid
      }
      const result = state((lo + hi) / 2)
      row.track.reshape((u, v, i, j) => {
        const x = (u - 0.5) * 7.681,
          d = height * k * cos(x * k + bias),
          h = (R + 0.023) / hypot(1, d)
        return [
          x + d * h,
          j === 2 || j === 3 ? -2.186 : path(x) - h,
          row.s * span + (j === 1 || j === 2 ? 0.451 : -0.451),
        ]
      })
      return result
    }
    let pitch
    return measured(
      t => {
        const poses = tracks.map(row => solve(row, t))
        const [p, q] = poses
        pitch = (p.a + q.a) / 2
        const roll = asin((p.pivot - q.pivot) / (2 * span))
        body.position.y = (p.pivot + q.pivot) / 2
        body.rotation.set(roll, 0, pitch)
        tracks.forEach(({ s, base, wheels, rocker, bogie }, i) => {
          const o = poses[i]
          base.position.z = span * s * cos(roll)
          place(rocker, [0, o.pivot], o.a)
          place(bogie, [o.xb, o.center], o.b)
          wheels.forEach(({ o: joint, tire }, j) => {
            const pt = o.wheels[j]
            place(joint, pt)
            tire.rotation.z = (-s * (pt[0] + t / 1.07)) / R
          })
        })
      },
      '车身俯仰',
      () => pitch / deg,
      '°',
      tag('主摇臂', tracks[1].rocker, 1.068, -0.665, 0.119),
      tag('副摇臂', tracks[1].bogie, 0, 0, 0.167, -1),
      tag('车身', body, 0.584, 0.584, 0)
    )
  },
})
