import assert from 'node:assert/strict'

export async function checkLayout(page, width, height) {
  await page.setViewportSize({ width, height })
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))))
  const fields = await page.evaluate(() => {
    const rect = q => document.querySelector(q).getBoundingClientRect()
    const hit = (a, b) =>
      a.right > b.left + 1 && a.left < b.right - 1 && a.bottom > b.top + 1 && a.top < b.bottom - 1
    const problems = []
    if (document.documentElement.scrollWidth > innerWidth + 1) problems.push('页面横向溢出')
    if (rect('#full').right > innerWidth + 1) problems.push('全屏按钮越界')
    if (rect('#next').right > innerWidth + 1) problems.push('目录按钮越界')
    if (hit(rect('h1'), rect('.actions'))) problems.push('标题与按钮重叠')
    if (hit(rect('.player'), rect('#parameters'))) problems.push('控制器遮挡参数')
    if (hit(rect('.player'), rect('.tools'))) problems.push('控制器遮挡工具')
    const canvas = document.querySelector('#canvas')
    const scale = Math.min(2, devicePixelRatio)
    if (rect('#canvas').height < 90) problems.push('画布过小')
    if (
      canvas.width !== Math.floor(canvas.clientWidth * scale) ||
      canvas.height !== Math.floor(canvas.clientHeight * scale)
    )
      problems.push('画布缓冲区与展示尺寸不一致')
    const tags = [...document.querySelectorAll('.tag:not([hidden]) b')].map(t => t.getBoundingClientRect())
    const blockers = ['.tools', '#parameters', '.actions', 'h1', '#description', '.player'].map(rect)
    tags.forEach((r, i) => {
      if ([...blockers, ...tags.slice(0, i)].some(b => b.width && hit(b, r))) problems.push('标注被遮挡')
    })
    return problems
  })
  assert.deepEqual(
    fields,
    [],
    width + '×' + height + ' ' + (await page.locator('h1').textContent()) + ' ' + fields.join(',')
  )
}
