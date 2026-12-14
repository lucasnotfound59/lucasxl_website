// New questions for the public demo. No study items or participant records.
export const questions = [
  {
    text: [
      'At 3:15, the two hands of an analog clock point in exactly the same direction.',
      '在 3 点 15 分，指针式时钟的时针和分针完全重合。',
    ],
    truth: false,
    why: [
      'The minute hand points at 3. The hour hand has already moved one quarter of the way toward 4, a difference of 7.5°.',
      '分针指向 3，时针已经走完从 3 到 4 的四分之一路程。两者相差 7.5°。',
    ],
  },
  {
    text: [
      'A 3 × 3 grid of unit squares contains 14 squares with sides along the grid lines.',
      '由 3 × 3 个小正方形组成的方格中，沿网格线能数出 14 个正方形。',
    ],
    truth: true,
    why: [
      'Count by side length. There are nine small squares, four medium squares and one large square.',
      '按边长来数，有 9 个小正方形、4 个中等正方形和 1 个大正方形。',
    ],
  },
  {
    text: [
      'A robot that moves at a constant speed of 0.5 meters per second travels 10 cm in 200 milliseconds.',
      '机器人以每秒 0.5 米的恒定速度移动，200 毫秒能走 10 厘米。',
    ],
    truth: true,
    why: [
      '200 milliseconds is 0.2 seconds. At 0.5 meters per second that gives 0.1 meters.',
      '200 毫秒等于 0.2 秒。0.5 乘以 0.2 等于 0.1 米。',
    ],
  },
  {
    text: [
      'If a speed rises by 25% and then falls by 25%, it returns to its starting value.',
      '速度先上升 25%，再下降 25%，就会回到原来的数值。',
    ],
    truth: false,
    why: [
      'The decrease uses a larger base. Starting at 100 gives 125 and then 93.75.',
      '降速时的基数更大。从 100 开始，先到 125，再到 93.75。',
    ],
  },
  {
    text: [
      'A loop visits every integer from 0 through 15 exactly once. It runs 15 times.',
      '循环从 0 到 15，每个整数都访问一次。循环共执行 15 次。',
    ],
    truth: false,
    why: ['Counting both endpoints gives 16 iterations.', '两个端点都计算在内，共 16 次。'],
  },
  {
    text: [
      'On three independent flips of a fair coin, the chance of getting the same face all three times is 25%.',
      '独立抛掷一枚均匀硬币三次，三次结果都相同的概率是 25%。',
    ],
    truth: true,
    why: [
      'Two of the eight equally likely sequences work. All heads and all tails each count.',
      '8 种等可能序列中，全正面和全反面都符合，共 2 种。',
    ],
  },
]
export const levels = [
  ['Pure guess', '完全靠猜'],
  ['Not very sure', '不太确定'],
  ['Half-and-half', '一半一半'],
  ['Fairly sure', '比较确定'],
  ['Very sure', '非常确定'],
]
export const mapping = (p4) => [50, 62.5, 75, p4, 100]

export function calibration(responses, p4) {
  if (!responses.length) return null
  const probabilities = mapping(p4)
  const bins = probabilities.map((confidence, rating) => {
    const group = responses.filter((r) => r.rating === rating)
    const correct = group.filter((r) => r.correct).length
    return { rating, confidence, correct, total: group.length }
  })
  const correct = bins.reduce((n, b) => n + b.correct, 0)
  const error =
    bins.reduce((n, b) => n + Math.abs(100 * b.correct - b.total * b.confidence), 0) / responses.length
  return { correct, total: responses.length, error, bins }
}

export function comparison(p) {
  const a = Math.abs(p - 70),
    b = Math.abs(p - 90)
  return { a, b, winner: a === b ? 'tie' : a < b ? 'A' : 'B' }
}
