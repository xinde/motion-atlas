import { $, icon } from './dom.js'
import { refId } from '../lib/model.js'
import { book, declaration, original, platePage } from '../lib/book.js'
import { catalog, sources, matchingRef, match, refName } from '../lib/routes.js'

export function library(dialog, select) {
  const page = $('#list'),
    saved = new Set(),
    all = $('#all')
  try {
    const keys = JSON.parse(localStorage.getItem('atlas-saved') || '[]')
    if (Array.isArray(keys)) for (const key of keys) saved.add(key)
  } catch {}
  let available = new Set(),
    refreshGallery,
    autoOffline = false,
    online = navigator.onLine
  let item,
    source,
    spec,
    filter = '',
    sortBy = 'default',
    query = '',
    lastTop = 0
  function show(title, html) {
    $('dialog h2').textContent = title
    $('#content').innerHTML = html
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  }
  function star() {
    if (!item) return
    const on = saved.has(item.key),
      b = $('#save')
    b.setAttribute('aria-pressed', on)
    b.querySelector('span').textContent = on ? '已收藏' : '收藏'
    b.title = on ? '取消收藏' : '收藏当前机构'
    b.setAttribute('aria-label', b.title)
  }
  $('#save').onclick = () => {
    if (saved.has(item.key)) saved.delete(item.key)
    else saved.add(item.key)
    try {
      localStorage.setItem('atlas-saved', JSON.stringify([...saved]))
    } catch {}
    star()
  }

  // No image URL is assigned to an off-screen card until it approaches the
  // viewport. Dialog cards are discarded when the user closes the catalogue.
  const observe = new IntersectionObserver(
    events => {
      for (const { target, isIntersecting } of events)
        if (isIntersecting && target.isConnected) {
          target.src = target.dataset.src
          observe.unobserve(target)
        }
    },
    { rootMargin: '80px' }
  )
  function clearImages(el) {
    el.querySelectorAll('img[data-src]').forEach(img => observe.unobserve(img))
  }
  function cards(el, items, term = '') {
    const frag = document.createDocumentFragment()
    clearImages(el)
    for (const m of items) {
      const b = document.createElement('button')
      b.dataset.family = m.file
      b.classList.toggle('needs-network', !online && !available.has(m.file))
      if (m === item) b.setAttribute('aria-current', 'true')
      const ref = matchingRef(m, term),
        n = ref || m.refs[0]
      const txt = ref ? m.aliases[ref] || m.title : m.title
      const code = n ? refId(n) : 'E' + m.legacy
      b.title = txt + ' · ' + (n ? m.refs.map(refId).join(' / ') : '拓展示例')
      b.innerHTML = '<small></small><img decoding="async" alt=""><span></span>'
      b.querySelector('span').textContent = txt
      b.firstChild.textContent = code
      if (!ref && m.refs.length > 1) b.firstChild.textContent += ' +' + (m.refs.length - 1)
      const img = b.querySelector('img')
      img.dataset.src = m.image
      img.onload = () => img.classList.toggle('placeholder', img.naturalWidth !== 360)
      img.onerror = () => {
        if (!img.src.endsWith('/nut.svg')) img.src = './nut.svg'
      }
      observe.observe(img)
      b.onclick = () => {
        if (dialog.open) dialog.close()
        select(m, ref)
      }
      frag.append(b)
    }
    el.replaceChildren(frag)
  }

  function openCatalog() {
    if (!online && sortBy === 'default') {
      sortBy = 'offline'
      autoOffline = true
    }
    show('全部机构', $('#browser').innerHTML)
    const search = $('#search'),
      order = $('#order'),
      filters = $('#filters')
    $('.query i').innerHTML = icon('search')
    search.value = query
    order.value = sortBy
    const cats = ['', ...new Set(catalog.map(m => m.cat))]
    const scroll = $('.gridScroll')
    function results(top = 0) {
      const list = catalog.filter(
        m =>
          (!filter || m.cat === filter) &&
          match(m, query) &&
          (sortBy !== 'saved' || saved.has(m.key)) &&
          (sortBy !== 'offline' || available.has(m.file))
      )
      if (sortBy === 'number') list.sort((a, b) => (a.refs[0] || Infinity) - (b.refs[0] || Infinity))
      $('#result').textContent =
        list.length +
        ' 个机构' +
        (!query && !filter && !['saved', 'offline'].includes(sortBy)
          ? ' · 对应 ' + sources.size + ' 幅原图'
          : '')
      cards($('.gallery'), list, query)
      $('#empty').hidden = list.length > 0
      $('#empty').textContent =
        sortBy === 'saved' && !saved.size
          ? '还没有收藏，点击模型上方的星标即可收藏。'
          : sortBy === 'offline' && !available.size
            ? '还没有可用的离线机构，请联网后打开图鉴。'
            : '无匹配机构，试试其他图号或分类。'
      for (const [i, b] of [...filters.children].entries()) b.setAttribute('aria-pressed', cats[i] === filter)
      scroll.scrollTop = top
    }
    for (const name of cats) {
      const btn = document.createElement('button')
      btn.textContent = name || '全部'
      btn.onclick = () => {
        filter = name
        results()
      }
      filters.append(btn)
    }
    search.oninput = () => {
      query = search.value
      if (/\d/.test(query)) {
        filter = ''
        if (sortBy === 'saved') order.value = sortBy = 'default'
      }
      results()
    }
    search.onkeydown = e => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault()
        $('.gallery button')?.click()
      }
    }
    order.onchange = () => {
      autoOffline = false
      sortBy = order.value
      results()
    }
    refreshGallery = () => results(scroll.scrollTop)
    results(lastTop)
    scroll.onscroll = () => {
      lastTop = scroll.scrollTop
    }
    if (!matchMedia('(max-width:975px)').matches) {
      search.focus()
      search.select()
    }
  }
  all.onclick = openCatalog
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !dialog.open && !e.target.closest('input,select') && !e.metaKey && !e.ctrlKey) {
      e.preventDefault()
      openCatalog()
      $('#search').focus()
    }
  })
  const credit =
    '<p class="source-credit">依据 ' +
    book.author +
    '《' +
    book.title +
    '》（1903 年第 20 版）独立制作，非官方项目。</p>'
  function showSources() {
    show(
      '出处与声明',
      `<div class="source-info">
      <p class="note">${declaration}</p>
      <h3>主要参考原著</h3>
      <p>${book.author} 著<br><cite>${book.title}</cite><br>${book.edition}。</p>
      <p><a href="${book.scan}#page=7" target="_blank" rel="noopener noreferrer">原著扫描本（PDF，12.8 MB） ↗</a><br><a href="${book.record}" target="_blank" rel="noopener noreferrer">查看扫描本书目信息 ↗</a></p>
      <p>在“工作原理”中点击 PDF 页码可查看原书图版，下一页为英文说明。若未自动跳页，请按标注的 PDF 页码查找。</p>
      <h3>制作说明</h3>
      <p>编制时也查阅了 507movements.com 的公开资料。本项目自行编写三维建模代码、运动方程和中文说明，缩略图由模型渲染生成。未转载该站的动画、程序或扫描图。</p>
      <p>部分原图未标明尺寸或约束，演示中补充了教学假设。阅读外部扫描本需要联网。</p>
    </div>`
    )
  }
  $('#sources').onclick = showSources
  function info(refsOnly = false) {
    if (!spec) return
    const refs = spec.refs
      .map(
        n =>
          '<div class="citation"><button data-ref="' +
          n +
          '" aria-current="' +
          (source === n) +
          '">' +
          refName(item, n) +
          ' ' +
          (item.aliases[n] || spec.title) +
          '</button><a href="' +
          original(n) +
          '" target="_blank" rel="noopener noreferrer" aria-label="查看原书图 ' +
          refId(n) +
          '，PDF 第 ' +
          platePage(n) +
          ' 页">PDF 第 ' +
          platePage(n) +
          ' 页 ↗</a></div>'
      )
      .join('')
    const body =
      '<small>' +
      spec.cat +
      ' · ' +
      spec.type +
      '</small><h3>工作原理</h3><p>' +
      spec.detail +
      '</p>' +
      (spec.use ? '<h3>常见应用</h3><p>' + spec.use + '</p>' : '')
    show(
      refsOnly ? '原图与变体' : spec.title,
      (refsOnly ? '<p class="note">点选图号，载入对应的装配、视角或相位。</p>' : body) +
        (refs
          ? (refsOnly ? '' : '<h3>原书图号</h3>') + refs + credit
          : '<h3>拓展示例</h3><p>图鉴补充的运动示例，未占用原书图号。</p>')
    )
    document.querySelectorAll('[data-ref]').forEach(
      b =>
        (b.onclick = () => {
          dialog.close()
          select(item, +b.dataset.ref)
        })
    )
  }
  $('#principle').onclick = () => info()
  $('#variants').onclick = () => info(true)
  $('#help').onclick = () =>
    show(
      '操作指南',
      '<h3>选择机构</h3><p>点“全部机构”或按 /，输入名称、原图号或运动转换，如“旋转变直线”。同一机构的视图与变体合为一项。图号旁的 + 数字表示还有其他原图可切换。</p><h3>手动驱动</h3><p>拖动进度条即可暂停并改变驱动相位。空格播放或暂停，按 ← 或 → 调整 1°，按住 Shift 每次调整 10°。双箭头可反转播放方向。</p><h3>从不同角度观察</h3><p>拖动旋转，滚轮缩放，按住右键拖动平移。双击零件可放大观察，点击取景框复位。触屏上单指旋转，双指捏合缩放或平移。立方体菜单可切换视角。转到下方观察时底座会自动隐藏。</p><h3>调节与分享</h3><p>拖动滑杆或直接输入参数数值，回车确认。重置可恢复预设。点击“复制视角”可分享当前机构、参数、相位和观察方向。</p><h3>安装与离线</h3><p>点击顶部的下载图标，将应用安装到设备，或下载全部模型和缩略图。“全部机构”的排序菜单中可以只看已缓存的模型。原著扫描本需要联网。</p><p>模型为运动原理示意，长度默认使用模型单位。部分支承、密封、接触与流体运动已简化。</p><h3>出处与声明</h3><p>主要参考 ' +
        book.author +
        '《' +
        book.title +
        '》（1903 年第 20 版）。</p><p>' +
        declaration +
        '</p><p><a href="?open=sources" target="_blank" rel="noopener noreferrer">查看完整出处与声明 ↗</a></p>'
    )
  $('#close').onclick = () => dialog.close()
  dialog.onclick = e => {
    if (e.target === dialog) dialog.close()
  }
  dialog.addEventListener('close', () => {
    if (dialog.open) return
    clearImages(dialog)
    refreshGallery = null
    $('#content').replaceChildren()
  })

  function scrollList(sign) {
    const gap = page.children[1].offsetLeft,
      count = Math.round(page.clientWidth / gap)
    page.scrollBy({
      left: gap * sign * count,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  $('#prev').onclick = () => scrollList(-1)
  $('#next').onclick = () => scrollList(1)
  const arrows = () => {
    $('#prev').disabled = page.scrollLeft <= 1
    $('#next').disabled = page.scrollLeft + page.clientWidth >= page.scrollWidth - 1
  }
  function reveal() {
    if (!item || !page.clientWidth) return
    const card = page.children[item.index]
    if (
      card.offsetLeft < page.scrollLeft - 1 ||
      card.offsetLeft + card.offsetWidth > page.scrollLeft + page.clientWidth + 1
    )
      page.scrollLeft = card.offsetLeft
    arrows()
  }
  page.onscroll = arrows
  new ResizeObserver(reveal).observe(page)
  $('#total').textContent = catalog.length
  cards(page, catalog)

  return {
    show,
    sources: showSources,
    open(mode) {
      query = ''
      filter = ''
      autoOffline = false
      sortBy = mode
      lastTop = 0
      openCatalog()
    },
    availability(families) {
      const wasOnline = online
      online = navigator.onLine
      const same = available.size === families.length && families.every(f => available.has(f))
      if (same && wasOnline === online) return
      available = new Set(families)
      if (!online || !wasOnline) {
        for (const b of document.querySelectorAll('button[data-family]'))
          b.classList.toggle('needs-network', !online && !available.has(b.dataset.family))
      }
      if (!wasOnline && online) {
        for (const img of document.querySelectorAll('img.placeholder')) {
          img.removeAttribute('src')
          observe.observe(img)
        }
      }
      if (autoOffline && online) {
        autoOffline = false
        sortBy = 'default'
        if ($('#order')) $('#order').value = sortBy
        refreshGallery?.()
      } else if (sortBy === 'offline' && $('.gallery')) refreshGallery?.()
    },
    select(target) {
      item = target
      spec = null
      star()
      page.querySelector('[aria-current=true]')?.removeAttribute('aria-current')
      const card = page.children[item.index]
      card.setAttribute('aria-current', 'true')
      reveal()
    },
    describe(entry, num) {
      spec = entry
      source = num
      $('#number').textContent = refName(item, num)
      const display = item.aliases[num] || item.title
      $('h1').textContent = display
      $('h1').classList.toggle('long', display.length > 7)
      document.title = display + ' · 机械图鉴'
      const variants = $('#variants'),
        count = item.refs.length - 1
      variants.hidden = count <= 0
      if (count > 0) {
        variants.textContent = '+' + count
        variants.title = '切换其他 ' + count + ' 幅原图'
      }
    },
  }
}
