import { t, local, title as nameOf, motion, en } from '../lib/i18n.js'
import { $, icon } from './dom.js'
import { collections } from '../lib/collections.js'
import { refId } from '../lib/model.js'
import { book, declaration, original, platePage } from '../lib/book.js'
import { axes, fits, selection } from '../lib/facets.js'
import { filterControls, facetName } from './filters.js'
import { catalog, sources, classicRange, queryId, matchingRef, match, refName } from '../lib/routes.js'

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
    collection = null,
    topic = null,
    filterState = { selected: selection(), axis: null },
    sortBy = 'default',
    query = '',
    lastTop = 0,
    redrawDialog
  function show(title, html, redraw) {
    if (dialog.open) clearImages(dialog)
    redrawDialog = redraw
    $('dialog h2').textContent = t(title)
    $('#content').innerHTML = html
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
  }
  function star() {
    if (!item) return
    const on = saved.has(item.key),
      b = $('#save')
    b.setAttribute('aria-pressed', on)
    b.querySelector('span').textContent = t(on ? '已收藏' : '收藏')
    b.title = t(on ? '取消收藏' : '收藏当前机构')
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
      b.dataset.model = m.key
      b.classList.toggle('needs-network', !online && !available.has(m.key))
      if (m === item) b.setAttribute('aria-current', 'true')
      const ref = matchingRef(m, term),
        n = ref || m.refs[0]
      const txt = nameOf(ref ? m.aliases[ref] || m.title : m.title)
      const code = n ? refId(n) : m.project || m.curiosity || m.classic ? m.key.toUpperCase() : 'E' + m.legacy
      b.title =
        txt +
        ' · ' +
        (n
          ? m.refs.map(refId).join(' / ')
          : m.classic
            ? t('经典续篇')
            : m.curiosity
              ? t('奇巧机构')
              : t('拓展示例'))
      b.innerHTML = '<small></small><img decoding="async" alt=""><span></span>'
      b.querySelector('span').textContent = txt
      b.firstChild.textContent = code
      if (!ref && m.refs.length > 1) b.firstChild.textContent += ' +' + (m.refs.length - 1)
      const img = b.querySelector('img')
      img.dataset.src = m.image
      // Old previews have different dimensions. Only a failed request or
      // decode should switch to the fallback; its own load must not clear it.
      img.onload = () => {
        if (img.getAttribute('src') === img.dataset.src) img.classList.remove('placeholder')
      }
      img.onerror = () => {
        if (img.getAttribute('src') !== img.dataset.src) return
        img.classList.add('placeholder')
        img.src = './nut.svg'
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

  const compactQuery = matchMedia('(max-width: 450px)')
  function updatePlaceholder() {
    const search = $('#search')
    if (search)
      search.placeholder = compactQuery.matches ? local('搜索机构', 'Search') : t('搜索名称、图号或用途')
  }
  compactQuery.addEventListener('change', updatePlaceholder)
  function openCatalog() {
    if (!online && sortBy === 'default') {
      sortBy = 'offline'
      autoOffline = true
    }
    show('全部机构', $('#browser').innerHTML, openCatalog)
    const search = $('#search'),
      order = $('#order'),
      filters = filterControls(filterState, () => results())
    const picker = $('#topic')
    picker.setAttribute('aria-label', local('专题', 'Topic'))
    picker.onchange = () => {
      topic = picker.value === '' ? null : Number(picker.value)
      results()
    }
    const buttons = Object.keys(collections).map(id => {
      const button = $('#' + id)
      button.querySelector('b').textContent = catalog.filter(m => m.collection === id).length
      button.onclick = () => {
        collection = collection === id ? null : id
        topic = null
        results()
      }
      return button
    })
    function syncCollection() {
      for (const button of buttons) button.setAttribute('aria-pressed', collection === button.id)
      picker.hidden = !collection
      if (!collection) return
      if (picker.dataset.collection !== collection) {
        picker.dataset.collection = collection
        picker.replaceChildren(new Option(local('全部专题', 'All topics'), ''))
        const members = new Set(catalog.filter(o => o.collection === collection).map(o => o.topic))
        for (const [id, labels] of Object.entries(collections[collection].topics)) {
          if (members.has(Number(id))) picker.append(new Option(local(...labels), id))
        }
      }
      picker.value = topic === null ? '' : String(topic)
    }
    $('.query i').innerHTML = icon('search')
    updatePlaceholder()
    search.value = query
    order.value = sortBy
    dialog.oncancel = e => {
      if (filterState.axis) {
        e.preventDefault()
        filters.collapse()
      }
    }
    const scroll = $('.gridScroll')
    function results(top = 0) {
      syncCollection()
      const candidates = catalog.filter(
        m =>
          (!collection || (m.collection === collection && (topic === null || m.topic === topic))) &&
          match(m, query) &&
          (sortBy !== 'saved' || saved.has(m.key)) &&
          (sortBy !== 'offline' || available.has(m.key))
      )
      const list = candidates.filter(m => fits(m, filterState.selected))
      filters.update(candidates, list.length)
      if (sortBy === 'number') list.sort((a, b) => (a.refs[0] || Infinity) - (b.refs[0] || Infinity))
      $('#result').textContent =
        list.length +
        local(' 个机构', list.length === 1 ? ' mechanism' : ' mechanisms') +
        (list.length === catalog.length
          ? local(' · 对应 ' + sources.size + ' 幅原图', ' · ' + sources.size + ' figures')
          : '')
      cards($('.gallery'), list, query)
      $('#empty').hidden = list.length > 0
      $('#empty').textContent = t(
        sortBy === 'saved' && !saved.size
          ? '还没有收藏，点击模型上方的星标即可收藏。'
          : sortBy === 'offline' && !available.size
            ? '还没有可用的离线机构，请联网后打开图鉴。'
            : '无匹配机构，试试其他图号或分类。'
      )
      lastTop = top
      scroll.scrollTop = top
    }
    search.oninput = () => {
      query = search.value
      // A direct figure lookup remains a shortcut across the entire atlas.
      // Numbers inside a keyword should never clear the current filters.
      const direct =
        sources.get(queryId(query)) ||
        (/^#?(m|e|p|q|c|a|ext\.?)0*\d+$/i.test(query.trim()) && catalog.find(m => match(m, query)))
      if (classicRange(query)) {
        topic = null
        if (collection !== 'classics') collection = null
      }
      if (direct) {
        if (direct.collection !== collection) collection = null
        if (!collection || topic !== direct.topic) topic = null
        if (!fits(direct, filterState.selected)) for (const axis of axes) filterState.selected[axis].clear()
        if (sortBy === 'saved' && !saved.has(direct.key)) order.value = sortBy = 'default'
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
    if (!filterState.axis && !matchMedia('(max-width:975px)').matches) {
      search.focus()
      search.select()
    }
  }
  all.onclick = openCatalog
  $('#openClassics').onclick = () => open('classics')
  $('#openCuriosities').onclick = () => open('curiosities')
  $('#openModern').onclick = () => open('modern')
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !dialog.open && !e.target.closest('input,select') && !e.metaKey && !e.ctrlKey) {
      e.preventDefault()
      openCatalog()
      $('#search').focus()
    }
  })
  const credit = () =>
    en()
      ? '<p class="source-credit">Independently modeled from ' +
        book.author +
        '’s <cite>' +
        book.title +
        '</cite>, 20th edition (1903).</p>'
      : '<p class="source-credit">依据 ' +
        book.author +
        '《' +
        book.title +
        '》（1903 年第 20 版）独立制作。</p>'
  function showSources() {
    show(
      '资料来源',
      en()
        ? `<div class="source-info">
      <h3>Primary source</h3><p>${book.author}<br><cite>${book.title}</cite><br>20th edition, Brown &amp; Seward, New York, 1903.</p>
      <p><a href="${book.scan}#page=7" target="_blank" rel="noopener noreferrer">Scanned book (PDF, 12.8 MB) ↗</a><br><a href="${book.record}" target="_blank" rel="noopener noreferrer">Bibliographic record ↗</a></p>
      <p>Use the PDF page number under “How it works” to find the original plate. The text follows on the next page. If the link opens at the beginning, enter the page number in your reader.</p>
      <h3>Classical mechanisms</h3>
      <p>Explore I. I. Artobolevsky’s <em>Mechanisms in Modern Engineering Design</em> and other classic studies. C numbers belong to this atlas. See each experiment for the original references. <a href="?open=classics" target="_blank" rel="noopener noreferrer">Browse Classics ↗</a></p>
      <h3>Mechanical curiosities</h3>
      <p>Each model has a short experiment and links to papers, patents or working demonstrations under “How it works”. <a href="?open=curiosities" target="_blank" rel="noopener noreferrer">Browse the collection ↗</a></p>
      <h3>Additional reference</h3>
      <p>We also consulted public material on 507movements.com early in development. The two projects are independent.</p>
      <h3>About these models</h3>
      <p>We created the 3D models, motion simulations and bilingual explanations independently for this atlas. The previews are renders of the models.</p>
      <p>Where dimensions or constraints are missing, the models use illustrative assumptions. Reading the external scan requires a connection.</p>
      </div>`
        : `<div class="source-info">
      <h3>主要参考原著</h3>
      <p>${book.author} 著<br><cite>${book.title}</cite><br>${book.edition}。</p>
      <p><a href="${book.scan}#page=7" target="_blank" rel="noopener noreferrer">原著扫描本（PDF，12.8 MB） ↗</a><br><a href="${book.record}" target="_blank" rel="noopener noreferrer">查看扫描本书目信息 ↗</a></p>
      <p>在“工作原理”中点击 PDF 页码可查看原书图版，下一页为英文说明。若未自动跳页，请按标注的 PDF 页码查找。</p>
      <h3>经典机构续篇</h3>
      <p>主要参考阿尔托博列夫斯基《现代机械装置中的机构》等文献。C 是本站编号，原资料编号和链接见各模型的工作原理。<a href="?open=classics" target="_blank" rel="noopener noreferrer">浏览经典续篇 ↗</a></p>
      <h3>奇巧机构</h3>
      <p>打开模型的“工作原理”，可以看到观察实验和论文、专利或原型资料。<a href="?open=curiosities" target="_blank" rel="noopener noreferrer">浏览奇巧机构 ↗</a></p>
      <h3>其他参考</h3>
      <p>项目早期也查阅过 507movements.com 的公开资料。两个项目彼此独立。</p>
      <h3>制作说明</h3>
      <p>${declaration}</p>
      <p>部分原图未标明尺寸或约束，演示中补充了教学假设。阅读外部扫描本需要联网。</p>
    </div>`,
      showSources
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
          nameOf(item.aliases[n] || spec.title) +
          '</button><a href="' +
          original(n) +
          '" target="_blank" rel="noopener noreferrer" aria-label="' +
          local(
            '查看原书图 ' + refId(n) + '，PDF 第 ' + platePage(n) + ' 页',
            'View figure ' + refId(n) + ' on PDF page ' + platePage(n)
          ) +
          '">' +
          local('PDF 第 ' + platePage(n) + ' 页', 'PDF p. ' + platePage(n)) +
          ' ↗</a></div>'
      )
      .join('')
    const body =
      '<small>' +
      t(spec.cat) +
      ' · ' +
      motion(spec.type) +
      '</small><h3>' +
      t('工作原理') +
      '</h3><p>' +
      local(spec.detail, spec.english.detail) +
      '</p>' +
      (spec.tryIt
        ? '<div class="experiment"><h3>' +
          local('动手试试', 'Try this') +
          '</h3><p>' +
          local(...spec.tryIt) +
          '</p></div>'
        : '') +
      '<h3>' +
      t('功能用途') +
      '</h3><p>' +
      item.facets.purpose.map(value => facetName('purpose', value)).join(' · ') +
      '</p>' +
      '<h3>' +
      t('应用场景') +
      '</h3><p>' +
      (spec.use ? t(spec.use) : item.facets.scene.map(value => facetName('scene', value)).join(' · ')) +
      '</p>'
    show(
      refsOnly ? '原图与变体' : spec.title,
      (refsOnly ? '<p class="note">' + t('点选图号，载入对应的装配、视角或相位。') + '</p>' : body) +
        (refs
          ? (refsOnly ? '' : '<h3>' + t('原书图号') + '</h3>') + refs + credit()
          : item.curiosity || item.classic
            ? '<h3>' +
              local('原理资料', 'Further reading') +
              '</h3><div id="readingLinks"></div><p class="source-credit">' +
              local(
                '独立制作的原理模型。查阅外部资料需要联网。',
                'Independently modeled for this atlas. External sources require a connection.'
              ) +
              '</p>'
            : item.modern
              ? '<h3>' +
                t('现代生活实例') +
                '</h3><p>' +
                t('现代产品的机构原理演示，尺寸和间隙为观察运动而设。') +
                '</p>'
              : '<h3>' + t('拓展示例') + '</h3><p>' + t('图鉴补充的运动示例，未占用原书图号。') + '</p>'),
      () => info(refsOnly)
    )
    if (item.curiosity || item.classic)
      for (const { label, url } of spec.reading) {
        const a = document.createElement('a')
        a.textContent = label + ' ↗'
        a.href = url
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        $('#readingLinks').append(a)
      }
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
  function showHelp() {
    show(
      '操作指南',
      en()
        ? `<h3>Find a mechanism</h3><p>Open All mechanisms or press / to search by name, motion or figure number. Try “slider-crank” or “092”. Search C037–C108 for the second set of Classics or A2201–A2299 for screw mechanisms. Open Classics to switch fixed links in C001 or search A708 for Hart’s linkage. Choose Curiosities for unusual designs and hands-on experiments, or Everyday for familiar products. Try Q001, P051 or E13. The + count next to a figure opens its other configurations.</p>
      <h3>Combine filters</h3><p>Choose a mechanism type, motion conversion, function or application. Selecting multiple options within a group includes any of them. Different groups narrow the results together. Counts include your search and the other groups. Applications are examples of where the principle can be used.</p>
      <h3>Control the motion</h3><p>Drag the slider to pause and scrub. Press Space to play or pause, use ← or → to step 1°, or hold Shift for 10° steps. The double arrows reverse playback.</p>
      <h3>Look closer</h3><p>Drag to rotate, scroll to zoom and right-drag to pan. On touchscreens, use one finger to rotate and two fingers to zoom or pan. Double-click a part to focus on it. Use the cube to choose a view and the frame to reset it. The base hides when seen from below.</p>
      <h3>Adjust and share</h3><p>Drag a slider or type a number and press Enter. Reset restores the preset. Copy view shares the settings, phase and camera position.</p>
      <h3>Language and offline use</h3><p>Use the globe to choose System, English or Simplified Chinese. System follows the browser language and defaults to English for other languages. Open the download menu to install the app or save the collection. Both languages are included. The scanned book requires an internet connection.</p>
      <p>Lengths use model units unless stated. Supports, seals, contact surfaces and fluid motion have been simplified.</p>
      <h3>About the atlas</h3><p>This independent educational project draws on ${book.author}’s <cite>${book.title}</cite> (20th edition, 1903).</p><p><a href="?open=sources" target="_blank" rel="noopener noreferrer">View sources ↗</a></p>`
        : '<h3>选择机构</h3><p>点“全部机构”或按 /，输入名称、原图号或运动转换，如“旋转变直线”。输入 C037–C108 查看续篇第二批，输入 A2201–A2299 按资料编号查找螺旋机构。点“经典续篇”体验 C001 换架实验，或搜索 A708 查找哈特机构。点“奇巧机构”探索反直觉的设计和观察实验，点“现代生活”按专题浏览产品。也可输入 Q001、P051 或 E13 直达。同一机构的视图与变体合为一项。图号旁的 + 数字表示还有其他原图可切换。</p><h3>组合筛选</h3><p>按机构类型、运动转换、功能用途或应用场景筛选。同组多选时满足任一项即可，不同组的条件需同时满足。选项旁的数字已计入搜索词和其他组的条件。应用场景举例说明机构原理的典型用途。</p><h3>手动驱动</h3><p>拖动进度条即可暂停并改变驱动相位。空格播放或暂停，按 ← 或 → 调整 1°，按住 Shift 每次调整 10°。双箭头可反转播放方向。</p><h3>从不同角度观察</h3><p>拖动旋转，滚轮缩放，按住右键拖动平移。双击零件可放大观察，点击取景框复位。触屏上单指旋转，双指捏合缩放或平移。立方体菜单可切换视角。转到下方观察时底座会自动隐藏。</p><h3>调节与分享</h3><p>拖动滑杆或直接输入参数数值，回车确认。重置可恢复预设。点击“复制视角”可分享当前机构、参数、相位和观察方向。</p><h3>语言与离线</h3><p>点击顶部地球图标切换语言。默认跟随系统，中文环境使用简体中文，其他语言环境使用英语。离线时也能切换语言。</p><p>点击顶部的下载图标，将应用安装到设备，或下载全部模型和缩略图。“全部机构”的排序菜单中可以只看已缓存的模型。原著扫描本需要联网。</p><p>模型为运动原理示意，长度默认使用模型单位。部分支承、密封、接触与流体运动已简化。</p><h3>关于图鉴</h3><p>机械图鉴是独立制作的教学项目，主要参考 ' +
            book.author +
            '《' +
            book.title +
            '》（1903 年第 20 版）。</p><p><a href="?open=sources" target="_blank" rel="noopener noreferrer">查看资料来源 ↗</a></p>',
      showHelp
    )
  }
  $('#help').onclick = showHelp
  $('#close').onclick = () => dialog.close()
  dialog.onclick = e => {
    if (e.target === dialog) dialog.close()
  }
  dialog.addEventListener('close', () => {
    if (dialog.open) return
    clearImages(dialog)
    redrawDialog = null
    refreshGallery = null
    filterState.axis = null
    dialog.oncancel = null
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

  function open(mode, initialTopic = null, initialQuery = null) {
    query = initialQuery?.slice(0, 80) || ''
    collection = Object.hasOwn(collections, mode) ? mode : null
    topic =
      collection && /^\d+$/.test(initialTopic) && Object.hasOwn(collections[collection].topics, initialTopic)
        ? Number(initialTopic)
        : null
    filterState = { selected: selection(), axis: null }
    autoOffline = false
    sortBy = collection ? 'default' : mode
    lastTop = 0
    openCatalog()
  }
  return {
    show,
    sources: showSources,
    translate() {
      const pos = page.scrollLeft
      cards(page, catalog)
      page.scrollLeft = pos
      if (item) {
        page.children[item.index].setAttribute('aria-current', 'true')
        star()
        this.describe(spec, source)
      }
      // System language and cross-tab preferences can change while a modal is open.
      if (dialog.open && redrawDialog) {
        const top = dialog.scrollTop
        const focused = document.activeElement
        const selection = focused.id === 'search' ? [focused.selectionStart, focused.selectionEnd] : null
        const confirming = $('#confirmClear')?.hidden === false
        redrawDialog()
        if (confirming) $('#clearLocal')?.click()
        if (focused.id) document.getElementById(focused.id)?.focus({ preventScroll: true })
        if (selection) $('#search')?.setSelectionRange(...selection)
        dialog.scrollTop = top
      }
    },
    open,
    availability(keys) {
      const wasOnline = online
      online = navigator.onLine
      const same = available.size === keys.length && keys.every(key => available.has(key))
      if (same && wasOnline === online) return
      available = new Set(keys)
      if (!online || !wasOnline) {
        for (const b of document.querySelectorAll('button[data-model]'))
          b.classList.toggle('needs-network', !online && !available.has(b.dataset.model))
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
      const display = nameOf(item.aliases[num] || item.title)
      $('h1').textContent = display
      $('h1').classList.toggle('long', display.length > (en() ? 19 : 7))
      document.title = display + ' · ' + t('机械图鉴')
      const variants = $('#variants'),
        count = item.refs.length - 1
      variants.hidden = count <= 0
      if (count > 0) {
        variants.textContent = '+' + count
        variants.title = local(
          '切换其他 ' + count + ' 幅原图',
          'Show ' + count + ' more ' + (count === 1 ? 'figure' : 'figures')
        )
      }
    },
  }
}
