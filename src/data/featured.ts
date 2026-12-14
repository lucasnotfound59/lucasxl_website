import type { EntryIdentity } from '../lib/portfolio';

export const selectedProjects = [
  {
    id: 'dexterous-hand',
    label: ['Robotics', '机器人'],
    title: ['Dexterous Hand', '灵巧手'],
    text: [
      'Can a camera translate the movements of a human hand into motion in a 16-DOF robotic hand?',
      '用摄像头追踪人手动作，能否让一只 16 自由度的机械手同步运动？',
    ],
  },
  {
    id: 'action-chunking-low-data',
    label: ['Robot learning', '机器人学习'],
    title: ['Action Chunking', '动作分块'],
    text: [
      'When commands arrive late, should a robot remember what it saw or what it planned to do?',
      '指令延迟执行时，机器人应该记住过去的观察，还是之前预测的动作？',
    ],
  },
  {
    id: 'socrates',
    label: ['AI reliability', '人工智能可靠性'],
    title: ['Project SOCRATES', 'SOCRATES 研究'],
    text: [
      'How well does confidence help us spot errors in answers from people and language models?',
      '人和语言模型给出的答案中，信心有多大程度能帮助我们识别错误？',
    ],
  },
] as const;

// Keep the entry kind in this key. Slugs can legitimately be shared across collections.
const featured = new Set([
  'project/socrates',
  'project/bfibs-ensemble',
  'project/ftc-knowledge-bank',
  'experience/ftc-robotics',
  'experience/ai-club',
  'experience/ioai-volunteer',
]);

export function highlightFor(entry: EntryIdentity) {
  return featured.has(entry.kind + '/' + entry.slug) ? entry.slug : undefined;
}
