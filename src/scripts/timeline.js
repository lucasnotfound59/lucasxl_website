const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

function translate([en, zh]) {
  return document.documentElement.lang === 'zh-CN' ? zh : en
}

// Keep the sheen at the same scale in the wide timeline and in the project dialog.
document.addEventListener(
  'pointermove',
  (event) => {
    if (reducedMotion.matches || event.pointerType === 'touch') return
    const el = event.target.closest('[data-featured]')
    if (!el) return
    const box = el.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    el.style.setProperty('--glint', (94 - 90 * x).toFixed(2) + '%')
    el.style.setProperty('--spectrum', (85 - 70 * x).toFixed(2) + '%')
    el.style.setProperty('--angle', (108 + 22 * y).toFixed(1) + 'deg')
  },
  { passive: true },
)

function monthIndex(key) {
  const [year, month] = key.split('-').map(Number)
  return year * 12 + month - 1
}

function timeScale(entries, tr) {
  const strip = document.querySelector('.time-scale')
  const track = strip.querySelector('.scale-track')
  const readout = strip.querySelector('.month-readout')
  const earlier = strip.querySelector('.earlier')
  const later = strip.querySelector('.later')
  const list = document.querySelector('.records')
  const dates = entries
    .map((entry) => entry.month)
    .filter(Boolean)
    .sort()
  const start = dates.length ? monthIndex(dates[0]) : 0
  const end = dates.length ? monthIndex(dates.at(-1)) : 0
  const span = end - start + 1
  const monthNames = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
  let rows = [],
    positions = [],
    active,
    index = 0,
    raf = 0
  const stamp = (key) => {
    const month = Number(key.slice(-2))
    const year = key.slice(0, 4)
    return tr([monthNames[month - 1] + ' ' + year, year + '年' + month + '月'])
  }

  function indicate(row) {
    if (!row || row === active || !row.dataset.month) return
    delete active?.dataset.current
    active = row
    row.dataset.current = 'true'
    const key = row.dataset.month
    index = positions.findIndex((item) => item.month === key)
    readout.textContent = stamp(key)
    readout.dateTime = key
    track.style.setProperty('--position', (100 * (monthIndex(key) - start + 0.5)) / span + '%')
    for (const item of positions) {
      if (item.month === key) item.button.setAttribute('aria-current', 'location')
      else item.button.removeAttribute('aria-current')
    }
    earlier.disabled = index <= 0
    later.disabled = index === positions.length - 1
  }

  function followScroll() {
    raf = 0
    if (strip.hidden) return
    const rect = list.getBoundingClientRect()
    if (rect.top >= innerHeight || rect.bottom <= 0) return
    const edge = strip.getBoundingClientRect().bottom + 4
    if (
      active === document.activeElement &&
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2
    )
      return
    const nearest = rows.find((row) => {
      const bounds = row.getBoundingClientRect()
      return bounds.top + bounds.height / 2 > edge
    })
    indicate(nearest || rows.at(-1))
  }
  function schedule() {
    if (!raf) raf = requestAnimationFrame(followScroll)
  }
  function jump(item) {
    if (!item) return
    const row = item.row
    row.scrollIntoView({ behavior: 'instant', block: 'start' })
    row.focus({ preventScroll: true })
    indicate(row)
  }
  earlier.addEventListener('click', () => jump(positions[index - 1]))
  later.addEventListener('click', () => jump(positions[index + 1]))
  list.addEventListener('focusin', (event) => indicate(event.target.closest('.row')))
  list.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'mouse') indicate(event.target.closest('.row'))
    },
    { passive: true },
  )
  list.addEventListener('pointerleave', (event) => {
    if (!strip.contains(event.relatedTarget)) schedule()
  })
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)

  // Months are equally spaced, even if a filter leaves a gap. Each jump leads
  // to the first matching entry that began in that month.
  function update(nextRows) {
    rows = nextRows.filter((row) => row.dataset.month)
    strip.hidden = rows.length === 0
    if (strip.hidden) return
    positions = []
    active = null
    strip.setAttribute('aria-label', tr(['Jump to a starting month', '按开始月份跳转']))
    earlier.setAttribute('aria-label', tr(['Earlier month with entries', '上一个有记录的月份']))
    later.setAttribute('aria-label', tr(['Later month with entries', '下一个有记录的月份']))
    track.replaceChildren()
    track.style.setProperty('--months', span)
    const grouped = new Map()
    for (const row of rows) {
      const key = row.dataset.month
      if (!grouped.has(key)) grouped.set(key, [])
      grouped.get(key).push(row)
    }
    for (let m = start; m <= end; m++) {
      const year = Math.floor(m / 12)
      const month = year + '-' + String((m % 12) + 1).padStart(2, '0')
      const matches = grouped.get(month)
      const tick = document.createElement(matches ? 'button' : 'div')
      tick.className = 'month-tick'
      const label = document.createElement('span')
      const yearMark = m === start || m % 12 === 0
      const monthText = tr([monthNames[m % 12], (m % 12) + 1 + '月'])
      label.textContent = monthText
      if (yearMark) {
        const yearTag = document.createElement('b')
        yearTag.textContent = ' ’' + String(year).slice(-2)
        label.append(yearTag)
      }
      label.setAttribute('aria-hidden', 'true')
      if (yearMark) tick.classList.add('year-mark')
      if (m === end) tick.classList.add('end-mark')
      if (m % 3 === 0 && m < end - 1 && m > start + 1) tick.classList.add('quarter')
      tick.append(label)
      if (matches) {
        const item = { month, button: tick, row: matches[0] }
        positions.push(item)
        tick.type = 'button'
        tick.dataset.month = month
        const title =
          stamp(month) + ' · ' + matches.map((row) => row.querySelector('h4').innerText.trim()).join(' / ')
        if (matches.some((row) => row.dataset.featured))
          tick.setAttribute('aria-description', tr(['Featured', '精选']))
        tick.setAttribute('aria-label', title)
        tick.title = title
        tick.addEventListener('click', () => jump(item))
        const marks = document.createElement('i')
        marks.setAttribute('aria-hidden', 'true')
        for (const match of matches) {
          const notch = document.createElement('i')
          if (match.dataset.featured) notch.className = 'prism'
          marks.append(notch)
        }
        tick.append(marks)
      } else tick.setAttribute('aria-hidden', 'true')
      track.append(tick)
    }
    indicate(rows[0])
    schedule()
  }
  return { update }
}

function bindPreviews(links, rows) {
  const dialog = document.querySelector('#details')
  if (!dialog?.showModal) return
  const byRoute = new Map(rows.map((row) => [row.pathname, row]))
  const detail = dialog.querySelector('.detail')
  const next = detail.querySelector('.primary')
  const website = detail.querySelector('.website-link')
  function fill(row) {
    const zh = document.documentElement.lang === 'zh-CN'
    const text = (selector) =>
      row.querySelector(selector + ' [data-lang=' + (zh ? 'zh' : 'en') + ']').textContent
    detail.querySelector('.mono').textContent = text('small') + ' / ' + text('.mono')
    detail.querySelector('h2').textContent = text('h4')
    detail.querySelector('p').textContent = zh ? row.dataset.summaryZh : row.dataset.summaryEn
    next.href = row.pathname
    website.hidden = !row.dataset.website
    if (row.dataset.website) website.href = row.dataset.website
    else website.removeAttribute('href')
    if (row.dataset.featured) detail.dataset.featured = row.dataset.featured
    else delete detail.dataset.featured
  }
  for (const link of links) {
    const row = byRoute.get(link.pathname)
    if (!row) continue
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', (event) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.defaultPrevented
      )
        return
      event.preventDefault()
      fill(row)
      dialog.showModal()
      dialog.scrollTop = 0
    })
  }
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close()
  })
}

export function initTimeline() {
  const rows = Array.from(document.querySelectorAll('[data-timeline-entry]'))
  const years = document.querySelectorAll('.timeline-year')
  const links = document.querySelectorAll('a[data-preview]')
  const filters = document.querySelector('.timeline-filters')
  const choices = filters?.querySelectorAll('button') ?? []
  const more = document.querySelector('.more')
  const scale = timeScale(
    rows.map((row) => row.dataset),
    translate,
  )
  const limit = 5
  let category = 'all',
    expanded = true
  bindPreviews(links, rows)
  function render() {
    const all = category === 'all'
    const visible = []
    for (const row of rows) {
      row.hidden = all ? !expanded && visible.length >= limit : row.dataset.entryType !== category
      if (!row.hidden) visible.push(row)
    }
    for (const year of years) year.hidden = !year.querySelector('[data-timeline-entry]:not([hidden])')
    for (const link of links) {
      if (link.dataset.featured) link.setAttribute('aria-description', translate(['Featured', '精选']))
    }
    scale.update(visible)
    if (more) {
      more.hidden = !all
      more.setAttribute('aria-expanded', String(expanded))
      more.querySelector('[data-lang=en]').textContent = expanded
        ? 'Show fewer'
        : 'Show all ' + rows.length + ' entries'
      more.querySelector('[data-lang=zh]').textContent = expanded
        ? '收起'
        : '查看全部 ' + rows.length + ' 条记录'
    }
  }
  for (const button of choices) {
    button.addEventListener('click', () => {
      category = button.value
      for (const choice of choices) choice.setAttribute('aria-pressed', String(choice === button))
      if (category === 'all') expanded = true
      render()
    })
  }
  if (filters) filters.hidden = false
  more?.addEventListener('click', () => {
    expanded = !expanded
    render()
    if (expanded) rows[limit]?.focus({ preventScroll: true })
    else {
      choices[0]?.focus({ preventScroll: true })
      document.querySelector('#timeline').scrollIntoView()
    }
  })
  window.addEventListener('portfolio:languagechange', render)
  render()
}
