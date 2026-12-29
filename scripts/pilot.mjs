import assert from 'node:assert/strict'
import { Group } from 'three'
import { entries, settings } from './common.mjs'
import template from '../templates/mechanism.js'
import { attributes, axes, fits, selection, vocabulary } from '../lib/facets.js'
import { configFor, modelLink, resolve, sources } from '../lib/routes.js'

// Exercise different mechanisms and combinations without importing test
// examples into the live catalog. Each row must match all four dimensions.
const samples = [
  [92, '连杆', '旋转 → 直线', '往复驱动', '发动机'],
  [24, '齿轮', '旋转 → 旋转', '换向', '机床'],
  [68, '间歇', '旋转 → 间歇', '分度', '自动化'],
  [85, '凸轮', '旋转 → 直线', '往复驱动', '发动机'],
  [12, '滑轮', '直线 → 直线', '增力', '起重搬运'],
  [31, '螺旋', '旋转 → 旋转', '减速', '工业传动'],
  [288, '擒纵', '往复 → 步进', '计时', '钟表'],
  [356, '空间运动', '空间复合运动', '平衡与补偿', '仪器仪表'],
  [430, '水轮', '流体 → 机械运动', '动力转换', '风能与水能'],
  [503, '轮系', '旋转 → 旋转', '运动合成', '汽车'],
]
function exercise(spec) {
  const tags = attributes(spec)
  for (const axis of axes) {
    assert(tags[axis].length)
    for (const tag of tags[axis]) assert(vocabulary[axis][tag], tag)
  }
  for (const values of settings(spec, 1)) {
    const root = new Group()
    const rig = spec.build(root, values)
    assert(rig.labels.length && root.children.length)
    const snapshot = t => {
      rig.move(t)
      root.updateMatrixWorld(true)
      const matrices = []
      root.traverse(o => {
        if (o.isMesh) matrices.push(...o.matrixWorld.elements)
      })
      assert(matrices.length && matrices.every(Number.isFinite))
      return matrices
    }
    const start = snapshot(0.32)
    assert.notDeepEqual(snapshot(1.9), start)
    snapshot(-3.7)
    assert.deepEqual(snapshot(0.32), start)
    root.traverse(o => o.geometry?.dispose())
  }
}
for (const [n, ...tags] of samples) {
  const item = sources.get(n),
    spec = entries[item.index]
  const selected = selection()
  axes.forEach((axis, i) => selected[axis].add(tags[i]))
  assert(fits(item, selected), spec.file)
  const ref = resolve(modelLink(spec, n, configFor(spec, n)))
  assert.equal(ref.item, item)
  assert.equal(ref.num, n)
  exercise(spec)
}
exercise(template)
console.log('Verified', samples.length, 'reference mechanisms and the starter template.')
