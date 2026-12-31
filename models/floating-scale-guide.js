import { model, range, xy, sin, crossing, between } from '../lib/solid.js'
import { sum, difference, diagram } from '../lib/assemblies/diagram.js'

export default model({
  refs: [],
  classic: 46,
  classicTopic: 6,
  cat: '连杆',
  facets: { motion: ['曲线轨迹', '摆动 → 摆动'], purpose: ['导向与支承'], scene: ['教学演示', '机床'] },
  title: '斜置平行四边形描杆',
  type: '曲线轨迹',
  desc: '同一斜梁的内外两点分别带动延长端和小平行框。',
  detail: '活动侧杆上的分点限制小框的方向。两描针显示延长取点与内插取点的差别。',
  tryIt: ['改变分点比例，找出不随参数变化的那条轨迹。', 'Which trace stays put when the division changes?'],
  reading: [
    {
      label: 'Artobolevsky № 692 · UPC',
      url: 'https://upcommons.upc.edu/server/api/core/bitstreams/003e335b-a9b2-4e05-a9dc-d0b75beff2c1/content#page=133',
    },
  ],
  english: {
    title: 'Oblique pantograph guide',
    summary: 'An inclined beam drives an extension and an inset parallelogram.',
    detail:
      'A joint on the side rocker constrains the small frame. Compare interpolation with an outboard extension.',
    keywords: '',
  },
  keywords: 'A692 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('伸出比', 0.34, 0.72, 0.01, 0.5), range('分点比例', 0.33, 0.62, 0.01, 0.46)],
  build(g, [a, b]) {
    function solve(t) {
      const A = [0, 0],
        D = [2.65, 0],
        B = xy(0, 0, 2, 1.38 + 0.32 * sin(t)),
        C = crossing(B, D, 2.16, 1.9),
        G = between(B, C, -a),
        F = between(B, C, b),
        E = between(D, C, 0.42),
        H = sum(F, difference(E, C))
      return { A, B, C, D, E, F, G, H }
    }
    return diagram(
      g,
      solve,
      [
        ['AB', 0],
        ['GCBF', 2],
        ['DCE', 1],
        ['FH', 3],
        ['HE', 4],
      ],
      {
        fixed: 'AD',
        trace: 'GH',
        labels: [
          ['G', '外端描针', -1],
          ['H', '内端描针'],
        ],
        readout: ['描点高度', p => p.G[1]],
      }
    )
  },
})
