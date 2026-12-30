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

// Let the real IntersectionObserver assign preview URLs. Off-screen cards
// must stay lazy, including in a fully cached offline collection.
export async function checkGalleryPreviews(page) {
  const gallery = page.locator('.gallery')
  const total = await gallery.locator('img').count()
  assert(total > 0)
  let visited = 0
  while (visited < total) {
    const next = gallery.locator('img').nth(visited)
    await next.evaluate(img => img.scrollIntoView({ block: 'start', behavior: 'instant' }))
    await page.waitForFunction(i => document.querySelectorAll('.gallery img')[i]?.hasAttribute('src'), visited)
    visited = await gallery.evaluate(el => {
      const images = Array.from(el.querySelectorAll('img'))
      const i = images.findIndex(img => !img.hasAttribute('src'))
      return i < 0 ? images.length : i
    })
  }
  const failures = await gallery.evaluate(async el => {
    const images = Array.from(el.querySelectorAll('img'))
    await Promise.all(images.map(img => img.decode().catch(() => {})))
    return images
      .filter(
        img =>
          !img.naturalWidth ||
          img.classList.contains('placeholder') ||
          img.getAttribute('src') !== img.dataset.src
      )
      .map(img => img.dataset.src)
  })
  assert.deepEqual(failures, [])
  await page.locator('.gridScroll').evaluate(el => (el.scrollTop = 0))
}
