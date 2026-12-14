import { comparison, calibration, levels, questions } from './confidence.js'

export function setupConfidence() {
  const root = document.querySelector('#confidence')
  const find = (s) => root.querySelector(s)
  const all = (s) => Array.from(root.querySelectorAll(s))
  const tr = (a, b) => (document.documentElement.lang === 'zh-CN' ? b : a)
  const tl = (pair) => tr(...pair)
  const fixed = (n) => Number(n.toFixed(1))
  const slider = find('#mapping'),
    resultSlider = find('#result-scale')
  const presets = all('.map-presets button')
  const answers = all('.answer-set button')
  const ratings = all('.certainty-set button')
  const check = find('#check-answer'),
    next = find('#next-question')
  const results = []
  let index = 0,
    answer = null,
    rating = null,
    reviewing = false,
    finished = false,
    p = 87.5

  function updateScale(value) {
    p = Number(value)
    const { a, b, winner } = comparison(p)
    const x = 60 + (p - 75) * 26.9
    const guide = find('.slider-line')
    guide.setAttribute('x1', x)
    guide.setAttribute('x2', x)
    for (const [id, gap] of [
      ['a', a],
      ['b', b],
    ]) {
      const circle = find('.point-' + id)
      circle.setAttribute('cx', x)
      circle.setAttribute('cy', 260 - 9 * gap)
      find('[data-gap=' + id + ']').textContent = gap.toFixed(1)
    }
    for (const input of [slider, resultSlider]) {
      input.value = String(p)
      input.setAttribute('aria-valuetext', p + '%')
    }
    find('#percent').textContent = p + '%'
    presets.forEach((btn) => btn.setAttribute('aria-pressed', String(Number(btn.value) === p)))
    find('#winner').textContent =
      winner === 'tie'
        ? tr('A tie. Both groups are 10 points away.', '平局。两组都相差 10 个百分点。')
        : tr(
            'Group ' +
              winner +
              ' is closer by ' +
              fixed(Math.abs(a - b)) +
              (Math.abs(a - b) === 1 ? ' percentage point.' : ' percentage points.'),
            winner + ' 组更接近，差距小了 ' + fixed(Math.abs(a - b)) + ' 个百分点。',
          )
    if (finished) renderResults()
  }
  function renderResults() {
    const score = calibration(results, p)
    const count = score.bins[3].total
    find('#result-title').textContent = tr(
      score.correct + ' out of ' + score.total + ' correct',
      '答对 ' + score.correct + ' / ' + score.total + ' 题',
    )
    find('.score-text').textContent = tr(
      'Your weighted gap is ' +
        fixed(score.error) +
        ' percentage points. ' +
        (count
          ? 'Move the slider to rescore your “fairly sure” answers.'
          : 'You never chose “fairly sure”, so this slider leaves your score unchanged.'),
      '加权差距为 ' +
        fixed(score.error) +
        ' 个百分点。' +
        (count
          ? '拖动滑块，看看“比较确定”的赋值会怎样改变差距。'
          : '你没有选择过“比较确定”，因此滑块不会改变本轮分数。'),
    )
    find('#quiz-result output').textContent = p + '%'
    const bins = find('.bin-table')
    bins.replaceChildren()
    const table = document.createElement('table')
    const head = table.createTHead().insertRow()
    for (const name of [
      tr('Your rating', '信心标签'),
      tr('Assigned', '赋值'),
      tr('Correct', '答对'),
      tr('Accuracy', '正确率'),
    ]) {
      const th = document.createElement('th')
      th.scope = 'col'
      th.textContent = name
      head.append(th)
    }
    const body = table.createTBody()
    for (const bin of score.bins.filter((item) => item.total)) {
      const row = body.insertRow()
      if (bin.rating === 3) row.className = 'adjusted'
      for (const value of [
        tl(levels[bin.rating]),
        bin.confidence + '%',
        bin.correct + ' / ' + bin.total,
        fixed((100 * bin.correct) / bin.total) + '%',
      ]) {
        row.insertCell().textContent = value
      }
    }
    bins.append(table)
  }
  function updateQuiz() {
    find('#question-area').hidden = finished
    find('#quiz-result').hidden = !finished
    find('#progress').textContent = String(index + 1).padStart(2, '0') + ' / 06'
    if (finished) {
      renderResults()
      return
    }
    const q = questions[index]
    find('#question-text').textContent = tl(q.text)
    for (const btn of answers) {
      btn.disabled = reviewing
      btn.setAttribute('aria-pressed', String(String(answer) === btn.value))
    }
    for (const btn of ratings) {
      btn.disabled = answer === null || reviewing
      btn.setAttribute('aria-pressed', String(rating === Number(btn.value)))
    }
    check.disabled = answer === null || rating === null
    check.hidden = reviewing
    next.hidden = !reviewing
    next.textContent =
      index === questions.length - 1 ? tr('See my results', '查看结果') : tr('Next question', '下一题')
    find('.feedback').textContent = reviewing
      ? (answer === q.truth ? tr('Correct. ', '答对了。') : tr('Not quite. ', '答错了。')) + tl(q.why)
      : ''
  }
  for (const btn of answers)
    btn.addEventListener('click', () => {
      if (reviewing || finished) return
      answer = btn.value === 'true'
      updateQuiz()
    })
  for (const btn of ratings)
    btn.addEventListener('click', () => {
      if (reviewing || finished || answer === null) return
      rating = Number(btn.value)
      updateQuiz()
    })
  check.addEventListener('click', () => {
    if (answer === null || rating === null || reviewing || finished) return
    results.push({ rating, correct: answer === questions[index].truth })
    reviewing = true
    updateQuiz()
    next.focus({ preventScroll: true })
  })
  function begin() {
    reviewing = false
    answer = rating = null
    updateQuiz()
    find(finished ? '#result-title' : '#question-text').focus({ preventScroll: true })
    find('#your-turn').scrollIntoView({ block: 'start' })
  }
  next.addEventListener('click', () => {
    if (!reviewing || finished) return
    if (index === questions.length - 1) finished = true
    else index++
    begin()
  })
  find('#again').addEventListener('click', () => {
    results.length = 0
    finished = false
    index = 0
    begin()
  })
  for (const input of [slider, resultSlider]) input.addEventListener('input', () => updateScale(input.value))
  for (const button of presets) button.addEventListener('click', () => updateScale(button.value))
  window.addEventListener('portfolio:languagechange', () => {
    updateQuiz()
    updateScale(p)
  })
  updateQuiz()
  updateScale(p)
}
