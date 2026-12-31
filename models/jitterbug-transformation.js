import {
  model,
  range,
  bench,
  group,
  sqrt,
  ball,
  brass,
  xy,
  TAU,
  polygon,
  teal,
  orange,
  deg,
  cos,
  sin,
  T,
  tag,
} from '../lib/solid.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 9,
  cat: '折展结构',
  facets: {
    motion: ['空间复合运动', '摆动 → 摆动'],
    purpose: ['折叠与展开', '导向与支承'],
    scene: ['教学演示', '建筑与家具'],
  },
  title: '立方八面体收拢',
  type: '空间复合运动',
  desc: '八块刚性三角面绕各自的法线反向转动，原本方形的窗口沿一条对角线收窄，整体逐渐接近正八面体。',
  detail:
    '每个铰点由两片三角形共用。交替旋转使各片的中心向内移动，三条边长始终相等。为了给铰点留出厚度，运动在窗口完全闭合之前停止。',
  tryIt: [
    '从正面盯住一个方窗，拖到接近收拢的位置。再斜着看，确认每块三角面没有缩小。',
    'Watch one square opening from the front. Fold almost shut, then orbit to see that each triangular face retains its size.',
  ],
  reading: [{ label: 'RISD · Wire Octa Jitterbug', url: 'https://digitalcommons.risd.edu/loeb_models/61/' }],
  english: {
    title: 'Jitterbug transformation',
    summary:
      'Eight rigid triangular faces turn in alternating directions as the open squares narrow along one diagonal toward an octahedron.',
    detail:
      'Every joint is shared by two triangles. As they turn about their normals the face centers move inward, preserving all three edges. The stroke stops short of full closure to allow room for the joints.',
    keywords: 'Fuller|cuboctahedron|jitterbug',
  },
  keywords: '富勒 抖动变换 截半立方体 折叠多面体',
  angle: 86,
  viewDirection: [6, 7, 12],
  controls: [range('面片转角', 21, 54, 1, 51, '°'), range('三角面尺度', 1.09, 1.57, 0.02, 1.37)],
  build(g, [limit, radius]) {
    bench(g, -1.91, 5.237, 5.237)
    const assembly = group(g),
      rho = radius * sqrt(2 / 3)
    const vertices = new Map(),
      panels = []
    function joint(plane, s, t) {
      const id = plane + ',' + s + ',' + t
      if (!vertices.has(id)) vertices.set(id, { plane, s, t, o: ball(assembly, brass, 0, 0, 0, 0.072) })
      return vertices.get(id).o
    }
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        for (const z of [-1, 1]) {
          const corner = [joint(0, x, y), joint(1, y, z), joint(2, z, x)]
          const pts = [0, 1, 2].map(i => xy(0, 0, rho - 0.105, (i * TAU) / 3))
          const face = polygon(
            assembly,
            x * y * z > 0 ? teal : orange,
            pts,
            0,
            0.053,
            [[0, 0, 0.236 * radius]],
            0.009
          )
          panels.push({ corner, face })
        }
    let aperture
    return measured(
      (t, u) => {
        // Coordinates cycle over xy, yz and zx. The identity
        // A² + B² − AB = radius² keeps the shared edge length constant.
        const a = limit * deg * u,
          A = radius * (cos(a) - sin(a) / sqrt(3)),
          B = radius * (cos(a) + sin(a) / sqrt(3))
        aperture = 2 * A
        assembly.position.y = -1.82 + B
        for (const { plane, s, t: k, o } of vertices.values()) {
          const p = [0, 0, 0]
          p[plane] = s * A
          p[(plane + 1) % 3] = k * B
          o.position.fromArray(p)
        }
        for (const { face, corner } of panels) {
          const [p, q, r] = corner.map(o => o.position)
          face.position
            .copy(p)
            .add(q)
            .add(r)
            .multiplyScalar(1 / 3)
          const x = p.clone().sub(face.position).normalize(),
            y = q.clone().sub(r).normalize()
          face.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, x.clone().cross(y)))
        }
      },
      '窗口短对角线',
      () => aperture,
      '',
      tag('共用铰点', panels[7].corner[1], 0, 0.062, 0),
      tag('刚性三角面', panels[3].face, 0.411, 0, 0, -1),
      tag('顶面开口', assembly, 0, radius, 0.318)
    )
  },
})
