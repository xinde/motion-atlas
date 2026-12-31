import fs from 'node:fs'
import assert from 'node:assert/strict'
import { entries, thumbnail, revision } from './common.mjs'
import { attributes, axes, vocabulary } from '../lib/facets.js'
import { topicOf, topics } from '../lib/everyday.js'
import { collections } from '../lib/collections.js'
import parts from '../locales/en/parts.json' with { type: 'json' }
import { book, declaration, original, platePage } from '../lib/book.js'
import { normalize, refId, format } from '../lib/model.js'

const refs = new Map(),
  legacy = new Set(),
  titles = new Set(),
  ids = new Set()
const englishNames = new Map()
function indexName(zh, en) {
  assert(zh && en?.trim(), 'Missing translation for ' + zh)
  assert(!englishNames.has(zh) || englishNames.get(zh) === en, 'Conflicting translations for ' + zh)
  englishNames.set(zh, en)
}
function checkFacets(m) {
  const tags = m.facets
  assert(
    tags && Object.keys(tags).every(k => ['also', 'motion', 'purpose', 'scene'].includes(k)),
    m.file + ' 筛选字段有误'
  )
  if (tags.also) assert(Array.isArray(tags.also), m.file + ' also 必须为数组')
  const values = attributes(m)
  for (const axis of axes) {
    const choices = values[axis]
    assert(Array.isArray(choices) && choices.length, m.file + ' 缺少筛选标签 ' + axis)
    assert.equal(new Set(choices).size, choices.length, m.file + ' 筛选标签重复 ' + axis)
    for (const v of choices)
      assert(Object.hasOwn(vocabulary[axis], v), m.file + ' 未知筛选标签 ' + axis + ' ' + v)
  }
}

const items = entries.map(m => {
  checkFacets(m)
  const { english } = m
  indexName(m.title, english?.title)
  assert(english.summary?.trim() && english.detail?.trim(), m.file + ' 缺少英文说明')
  assert.deepEqual(
    Object.keys(english.aliases || {}),
    Object.keys(m.aliases || {}),
    m.file + ' 英文别名与图号不匹配'
  )
  for (const [n, name] of Object.entries(m.aliases || {})) indexName(name, english.aliases[n])
  assert(!ids.has(m.key) && !titles.has(m.title), '重复机构 ' + m.title)
  ids.add(m.key)
  titles.add(m.title)
  if (m.modern) assert((m.legacy || m.project) && !m.refs.length, 'Modern examples cannot use book numbers')
  if (m.project)
    assert(m.modern && !m.legacy && Number.isInteger(m.project) && m.project > 0, 'Invalid project ID')
  if (m.curiosity || m.classic) {
    const id = m.curiosity ?? m.classic
    assert(
      Number.isInteger(id) &&
        !(m.classic && m.curiosity) &&
        id > 0 &&
        !m.project &&
        !m.legacy &&
        !m.modern &&
        !m.refs.length,
      'Invalid collection ID'
    )
    const series = m.classic ? collections.classics : collections.curiosities
    assert(series.topics[series.group(m)], 'Missing topic for ' + m.file)
    assert(m.reading?.length > 0 && m.tryIt?.length === 2, 'Missing reading or experiment ' + m.key)
    for (const { label, url } of m.reading) {
      assert(label && new URL(url).protocol === 'https:', m.key + ' invalid reference')
    }
  }
  if (m.legacy) {
    assert(!legacy.has(m.legacy), '旧链接冲突 ' + m.legacy)
    legacy.add(m.legacy)
  }
  assert(m.refs.length || m.legacy || m.project || m.curiosity || m.classic, m.title + ' 编号缺失')
  for (const n of m.refs) {
    assert(Number.isInteger(n) && n >= 1 && n <= 507, m.title + ' 编号错误')
    assert(!refs.has(n), n + ' 号重复归类于 ' + refs.get(n) + ' 和 ' + m.title)
    refs.set(n, m.title)
  }
  assert(m.controls.length > 0 && typeof m.build === 'function', m.title + ' 没有可调参数')
  for (const [i, c] of m.controls.entries()) {
    assert(
      c.min < c.max && c.step > 0 && Number.isFinite(c.value) && m.defaults[i] === c.value,
      m.title + ' 参数范围有误 ' + c.name
    )
    assert(
      Math.abs(Math.round((c.max - c.min) / c.step) - (c.max - c.min) / c.step) < 1e-5,
      m.title + ' 步长不符 ' + c.name
    )
  }
  const poses = new Map()
  for (const n of m.refs) {
    const p = normalize(m, m.presets?.[n])
    const pose = [...p, m.angles?.[n] ?? m.angle, m.views?.[n] || '立体'].join(',')
    assert(!poses.has(pose), m.title + ' ' + n + ' 与 ' + poses.get(pose) + ' 的预设、视角与相位均相同')
    poses.set(pose, n)
    if (m.refs.length > 1) assert(m.aliases?.[n], m.title + ' 缺少变体名称 ' + n)
  }
  for (const meta of [m.aliases, m.presets, m.views, m.angles]) {
    for (const n of Object.keys(meta || {})) assert(m.refs.includes(+n), m.title + ' 引用了未归属的原图 ' + n)
  }
  for (const [n, p] of Object.entries(m.presets || {})) {
    const v = normalize(m, p)
    assert(
      p.length === m.controls.length && p.every((x, i) => v[i] === x),
      '预设与参数不符 ' + m.title + ' ' + n
    )
  }
  // A new model has no preview until its first thumbnail render.
  const path = 'public/' + thumbnail(m)
  return [
    m.key,
    m.file,
    m.title,
    m.cat,
    m.refs,
    m.legacy || 0,
    m.keywords || '',
    m.aliases || {},
    m.type,
    english.keywords || '',
    m.facets,
    fs.existsSync(path) ? revision(fs.readFileSync(path)) : '',
    ...(m.classic
      ? ['classics', m.classic, m.classicTopic]
      : m.curiosity
        ? ['curiosities', m.curiosity]
        : m.modern
          ? ['modern', ...(m.project ? [m.project] : [])]
          : []),
  ]
})
const missing = Array.from({ length: 507 }, (_, i) => i + 1).filter(n => !refs.has(n))
console.log(entries.length + ' 个机构 / ' + refs.size + ' 个图号 / ' + legacy.size + ' 个 #m 入口')
if (missing.length) {
  console.log('缺少 ' + missing.length + ' 个图号，前 20 个为 ' + missing.slice(0, 20))
  if (!process.argv.includes('--partial')) process.exit(1)
}
function emit(path, content) {
  if (process.argv.includes('--check')) {
    assert(fs.readFileSync(path, 'utf8') === content, path + ' 已过期，请运行 npm run catalog')
  } else if (!fs.existsSync(path) || fs.readFileSync(path, 'utf8') !== content) fs.writeFileSync(path, content)
}
// Intern the repeated bilingual filter keys once. Only the generated
// catalogue is compacted. Source modules and the runtime row API stay readable.
const tags = [...new Set(axes.flatMap(axis => Object.keys(vocabulary[axis])))]
function pack(row) {
  const { motion, purpose, scene, also } = row[10]
  const codes = [motion, purpose, scene]
  if (also) codes.push(also)
  return [...row.slice(0, 10), codes.map(values => values.map(name => tags.indexOf(name))), ...row.slice(11)]
}
emit(
  'catalog.js',
  '// Generated by scripts/catalog.mjs. Do not edit manually.\n' +
    'const tags = ' +
    JSON.stringify(tags) +
    '\nconst unpack = ids => ids.map(i => tags[i])\nexport default [\n' +
    items.map(row => JSON.stringify(pack(row))).join(',\n') +
    '\n].map(row => {\n  const [motion, purpose, scene, also] = row[10].map(unpack)\n  row[10] = also ? { motion, purpose, scene, also } : { motion, purpose, scene }\n  return row\n})\nexport const englishNames = ' +
    JSON.stringify(Object.fromEntries(englishNames), null, 2) +
    '\n'
)
if (!missing.length) {
  const site = 'https://xinde.github.io/motion-atlas/'
  const n = entries.filter(m => m.refs.length).length,
    extra = entries.filter(m => !m.refs.length)
  const title = (m, i) => m.aliases?.[i] || m.title
  const lines = [
    '<!-- Generated by scripts/catalog.mjs -->',
    '# 机械图鉴索引',
    '',
    '主要参考文献为 ' +
      book.author +
      ' 的 [*' +
      book.title +
      '*](' +
      book.record +
      ')，' +
      book.edition +
      '。以下链接指向该版扫描本，图版的下一页是原文说明。',
    '',
    declaration,
    '',
    '原书 507 个图号合并为 ' +
      n +
      ' 项机构，另有 ' +
      extra.length +
      ' 个拓展示例。共用同一建模函数的图号可以分别打开，各自保留参数、视角或驱动相位。点击名称进入三维模型，点击图号查看原书插图。',
    '',
    '每个机构独立成一个按需加载的模块。同一机构的多个图号共用源码。以下给出默认演示状态，长度采用模型单位。',
    '',
  ]
  for (let j = 0; j < 507; j += 50) {
    lines.push(
      '## ' + refId(j + 1) + ' – ' + refId(Math.min(j + 50, 507)),
      '',
      '| 原书图号及 PDF 页码 | 三维演示 | 分组 | 初始参数 | 模块 |',
      '| --- | --- | --- | --- | --- |'
    )
    for (let i = j + 1; i <= Math.min(j + 50, 507); i++) {
      const m = entries.find(m => m.refs.includes(i)),
        p = normalize(m, m.presets?.[i])
      const params = m.controls.flatMap((c, k) =>
        m.disabled?.[k]?.(p) ? [] : [c.name + ' ' + format(c, p[k])]
      )
      if (m.views?.[i]) params.push(m.views[i] + '视角')
      if (m.angles?.[i]) params.push('相位 ' + m.angles[i] + '°')
      lines.push(
        '| [' +
          refId(i) +
          ' · 第 ' +
          platePage(i) +
          ' 页' +
          '](' +
          original(i) +
          ') | [' +
          title(m, i) +
          '](' +
          site +
          '#b' +
          i +
          ') | ' +
          m.cat +
          ' | ' +
          params.join('、') +
          ' | [' +
          m.file +
          '](models/' +
          m.file +
          '.js) |'
      )
    }
    lines.push('')
  }
  lines.push(
    '## 现代生活',
    '',
    '[打开现代生活合集](' + site + '?open=modern) · [按生活场景浏览](MODERN.md)',
    '',
    ...extra
      .filter(m => m.modern)
      .map(
        m =>
          '- [' +
          (m.project ? m.key.toUpperCase() : 'E' + m.legacy) +
          ' ' +
          m.title +
          '](' +
          site +
          '#' +
          m.key +
          ') · ' +
          m.type +
          ' · [' +
          m.file +
          '](models/' +
          m.file +
          '.js)'
      ),
    '',
    '## 经典机构续篇',
    '',
    '[打开经典续篇](' + site + '?open=classics) · [实验与资料出处](CLASSICS.md)',
    '',
    ...extra
      .filter(m => m.classic)
      .map(
        m =>
          '- [' +
          m.key.toUpperCase() +
          ' ' +
          m.title +
          '](' +
          site +
          '#' +
          m.key +
          ') · ' +
          m.type +
          ' · [' +
          m.file +
          '](models/' +
          m.file +
          '.js)'
      ),
    '',
    '## 奇巧机构',
    '',
    '[打开奇巧机构](' + site + '?open=curiosities) · [观察方法与资料出处](CURIOSITIES.md)',
    '',
    ...extra
      .filter(m => m.curiosity)
      .map(
        m =>
          '- [' +
          m.key.toUpperCase() +
          ' ' +
          m.title +
          '](' +
          site +
          '#' +
          m.key +
          ') · ' +
          m.type +
          ' · [' +
          m.file +
          '](models/' +
          m.file +
          '.js)'
      ),
    '',
    '## 早期拓展示例',
    '',
    ...extra
      .filter(m => !m.modern && !m.curiosity && !m.classic)
      .map(m => '- [' + m.title + '](' + site + '#' + m.key + ') · [' + m.file + '](models/' + m.file + '.js)'),
    ''
  )
  emit('CATALOG.md', lines.join('\n'))
  // The opening guide and bibliography are hand-written. The P-series
  // tables are derived from the very same modules used by the viewer.
  const marker = '<!-- Generated topic links -->'
  const introduction = fs.readFileSync('MODERN.md', 'utf8').split(marker)
  assert.equal(introduction.length, 2, 'Expected one topic index marker in MODERN.md')
  const index = [introduction[0] + marker, '', '| 专题 · Topic | 编号 · Codes |', '| --- | --- |']
  const groups = new Map()
  for (const m of extra.filter(m => m.project)) {
    const id = topicOf(m)
    assert(topics[id], 'Missing topic for ' + m.key)
    if (!groups.has(id)) groups.set(id, [])
    groups.get(id).push(m)
  }
  for (const [id, models] of groups) {
    const range = [models[0], models.at(-1)].map(m => m.key.toUpperCase()).join(' – ')
    index.push('| [' + topics[id].join(' · ') + '](#group-' + id + ') | ' + range + ' |')
  }
  for (const [id, models] of groups) {
    index.push(
      '',
      '<a id="group-' + id + '"></a>',
      '',
      '### [' + topics[id].join(' · ') + '](' + site + '?open=modern&topic=' + id + ')',
      '',
      '| 互动模型 · Model | 观察重点 · What to watch | 参数 · Controls |',
      '| --- | --- | --- |'
    )
    for (const m of models) {
      const controls = m.controls.map(c => c.name)
      const link = '[' + m.key.toUpperCase() + ' ' + m.title + '](' + site + '#' + m.key + ')'
      const row = [
        link + '<br>' + m.english.title,
        m.desc + '<br>' + m.english.summary,
        controls.join('、') + '<br>' + controls.map(s => parts[s] || s).join(' · '),
      ]
      index.push('| ' + row.map(text => text.replaceAll('|', '&#124;')).join(' | ') + ' |')
    }
  }
  emit('MODERN.md', index.join('\n') + '\n')
  for (const series of ['classics', 'curiosities']) {
    const classics = series === 'classics'
    const guide = [
      '<!-- Generated by scripts/catalog.mjs -->',
      classics ? '# 经典机构续篇 · Classical mechanisms' : '# 奇巧机构 · Mechanical curiosities',
      '',
      '[打开合集 · Open collection](' + site + '?open=' + series + ') · [全部机构 · Full index](CATALOG.md)',
      '',
      '点击模型后，可以拖动相位、调整参数、旋转视角。工作原理中附有观察建议与外部资料。每个模型均为独立制作的教学演示，几何约束、规定运动和物理近似在说明中区分。',
      '',
      'Open any model to scrub its motion, change parameters and orbit the assembly. Each independent teaching model includes an experiment and links to the underlying idea. Its notes describe the simplifications.',
      '',
    ]
    if (classics)
      guide.push(
        'C 为本站编号。搜索 A 加数字可按阿尔托博列夫斯基《现代机械装置中的机构》的条目编号查找。演示使用重新计算的尺寸、示意行程与简化零件。资料链接用于核对原理。',
        '',
        'C codes identify atlas models. Search A followed by an entry number from I. I. Artobolevsky’s *Mechanisms in Modern Engineering Design*. These independent studies use recalculated dimensions, selected working strokes and simplified parts.',
        ''
      )
    for (const [id, labels] of Object.entries(collections[series].topics)) {
      guide.push(
        '## [' + labels.join(' · ') + '](' + site + '?open=' + series + '&topic=' + id + ')',
        '',
        '| 模型 · Model | 动手试试 · Try this | 资料 · Further reading |',
        '| --- | --- | --- |'
      )
      for (const m of extra.filter(
        m => (classics ? m.classic : m.curiosity) && collections[series].group(m) === Number(id)
      )) {
        const link =
          '[' + m.key.toUpperCase() + ' ' + m.title + '](' + site + '#' + m.key + ')<br>' + m.english.title
        const readings = m.reading.map(r => '[' + r.label + '](' + r.url + ')').join('<br>')
        guide.push('| ' + [link, m.tryIt.join('<br>'), readings].join(' | ') + ' |')
      }
      guide.push('')
    }
    if (classics) {
      const byNumber = new Map()
      for (const m of extra.filter(m => m.classic)) {
        for (const code of m.keywords.match(/A\d+/g) || []) {
          const num = Number(code.slice(1))
          assert(!byNumber.has(num) || byNumber.get(num) === m, 'Duplicate Artobolevsky source ' + code)
          byNumber.set(num, m)
        }
      }
      guide.push(
        '## 原资料编号索引 · Source number index',
        '',
        '[浏览 C037–C108 · Open the second set](' + site + '?open=classics&q=C037-C108)',
        '',
        '| 资料编号 · Entry | 模型 · Model |',
        '| --- | --- |'
      )
      for (const [num, m] of [...byNumber].sort(([a], [b]) => a - b)) {
        const ref = m.reading.find(r => r.label.includes('№ ' + num + ' '))
        assert(ref, 'Missing source link A' + num)
        guide.push(
          '| [A' +
            num +
            '](' +
            ref.url +
            ') | [' +
            m.key.toUpperCase() +
            ' ' +
            m.title +
            ' · ' +
            m.english.title +
            '](' +
            site +
            '#' +
            m.key +
            ') |'
        )
      }
      guide.push('')
    }
    emit(classics ? 'CLASSICS.md' : 'CURIOSITIES.md', guide.join('\n'))
  }
}
