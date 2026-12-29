// Change the names, notes, tags and assembly together before publishing a new design.
import { model, range, bench, tag } from '../lib/solid.js'
import { crankDisk } from '../lib/linkage.js'

export default model({
  refs: [], // Supplementary example. Do not reuse a figure from the book.
  legacy: 13, // Assigned by npm run new:model. Keep the chosen number stable.
  cat: '传动轮',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['动力传递'],
    scene: ['教学演示'],
  },
  title: '偏心销盘',
  type: '旋转运动 → 同向旋转',
  desc: '圆盘带动偏心销转动。调整半径，观察销的轨迹。',
  detail: '销心与主轴之间的距离就是曲柄半径。圆盘每转一圈，销心也绕主轴走一圈。',
  english: {
    title: 'Crank disc',
    summary: 'The disc carries an offset pin. Change the radius to see the pin trace a different circle.',
    detail:
      'The crank radius is the distance between the shaft and pin centers. The pin orbits the shaft once per turn of the disc.',
  },
  // Values follow this order in shared links. Append new controls at the end.
  controls: [range('曲柄半径', 0.65, 1.35, 0.01, 1)],
  build(root, [radius]) {
    const floor = -2
    bench(root, floor, 4.5)
    const disc = crankDisk(root, [0, 0], radius, floor, 0, 0.49, 1.65)
    return {
      // Use absolute radians to support reverse playback, scrubbing and sharing.
      move(t) {
        disc.rotation.z = t
      },
      labels: [tag('圆盘', disc, -0.9, 0, 0, -1), tag('曲柄销', disc, radius, 0, 0.56)],
    }
  },
})
