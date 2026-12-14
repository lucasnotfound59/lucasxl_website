// Keep these notes limited to the public account of each project. The slug
// connects both the archive and the return link on its corresponding article.
type Translation = [string, string];
type Lesson = {
  slug: string;
  project: string;
  icon: 'rank' | 'delay' | 'version' | 'draft' | 'form';
  title: Translation;
  observation: Translation;
  change: Translation;
  limit: Translation;
  experiment?: string;
};

export const lessons: Lesson[] = [
  {
    slug: 'socrates',
    project: 'Project SOCRATES',
    icon: 'rank',
    title: ['The ranking changed. The answers didn’t.', '答案没变，排名却反了'],
    observation: [
      'I needed a number for “fairly sure” to compare confidence with accuracy. A student who picked those words had never picked the number I assigned. Changing that choice could change which group looked better calibrated.',
      '要比较信心和正确率，我得给“比较确定”赋一个概率。学生选的是四个字，数字却是我填的。换一个数字，校准表现更好的那一组就可能变了。',
    ],
    change: [
      'I tested 320 ways of assigning probabilities to the five labels. All 25 student–model comparisons changed direction somewhere in that grid. I separated this question from another one I cared about. Did a person or model sound less sure when it was wrong?',
      '我用 320 种映射给五档信心赋值。学生与模型的 25 组比较，每一组都在某些映射之间出现过方向翻转。于是我把另一个问题单独拿出来研究。人或模型答错时，表达出来的信心会不会更低？',
    ],
    limit: [
      'The grid shows how much the scoring choice matters. I still don’t know which probability each respondent had in mind.',
      '这些映射能说明评分方式有多大影响。我依然不知道每个答题者心里对应的概率。',
    ],
    experiment: '/lab/confidence',
  },
  {
    slug: 'action-chunking-low-data',
    project: 'Action Chunking',
    icon: 'delay',
    title: ['A successful run answered the wrong question', '跑通了，却没回答原先的问题'],
    observation: [
      'The final checkpoint cleared 41 of 50 scenarios in a reference run. But that setup executed eight planned actions before asking for a new plan. My study asks what happens when the robot replans after every action. Those extra seven steps change what the controller gets to use.',
      '一次参考测试中，最终检查点成功完成了 50 个场景里的 41 个。但这套配置是连续执行八个动作才重新规划，而我想研究的是每执行一步就重新规划。多走的七步会改变控制器能用到的信息。',
    ],
    change: [
      'I kept that result as a pipeline check. In the comparison design I fixed the prediction horizon at 16 and the executed prefix at one. That lets me ask a narrower question about past observations and past predictions.',
      '我把那次结果保留为流程检查。在对照设计中，我把预测长度固定为 16 步，每次只执行第一步。这样才能更清楚地比较过去的观察和过去的预测。',
    ],
    limit: [
      'The 41 successes came from one training seed. That number alone cannot tell me which kind of memory helps under delay.',
      '这 41 次成功来自一个训练种子。单看这个数字，无法判断延迟下哪种记忆更有用。',
    ],
    experiment: '/lab',
  },
  {
    slug: 'ftc-knowledge-bank',
    project: 'FTC Knowledge Bank',
    icon: 'version',
    title: ['The check passed on an older edit', '通过检查的是上一个版本'],
    observation: [
      'An agent could check a change and then keep editing. The earlier result still looked reassuring, even though it described a different patch. Switching the team or season could make the result stale, too.',
      '智能体可以在检查通过后继续改代码。之前的结果看着让人放心，检查的却已经是另一份改动。切换队伍或赛季也会让旧结果过期。',
    ],
    change: [
      'I tied the review to the patch and its context. If either changes, the dashboard marks the result stale. I also made late responses leave newer edits alone.',
      '我把每次检查和当时的代码改动、规则环境绑定起来。只要其中一项变化，面板就把旧结果标为过期。晚到的响应也不能再覆盖较新的编辑。',
    ],
    limit: [
      'A rule checker can flag a specific violation. A teammate still needs to read the change and test it on the robot.',
      '规则引擎能指出具体的违规项。改动是否合理，还得有人读代码、上机测试。',
    ],
  },
  {
    slug: 'gotc-hackathon-platform',
    project: 'GOTC AI Hackathon',
    icon: 'draft',
    title: ['A late logout could erase a new draft', '迟到的退出请求，清掉了新草稿'],
    observation: [
      'A logout request was still in flight when a new session started. The new session had its own draft. If the old response arrived last, the page could clear the draft that belonged to the new session.',
      '一次退出请求还没返回，新的会话就已经开始了，用户也写下了新草稿。旧的退出响应最后才到，页面就可能把新会话里的草稿清空。',
    ],
    change: [
      'I worked on draft recovery and session checks with the platform team. The page checks which session owns a response before letting it change the draft. We tested delayed responses and multiple tabs.',
      '我和平台团队一起处理草稿恢复与会话检查。页面在修改草稿前，先确认响应属于哪次会话。我们还测试了延迟返回和多标签页场景。',
    ],
    limit: [
      'That check covers the ordering bug. File upload performance was a separate issue that was still open when I wrapped up.',
      '这项检查针对响应顺序的问题。文件上传性能是另一件事，在我收尾时仍未解决。',
    ],
  },
  {
    slug: 'visit-smoothie',
    project: 'Visit Smoothie',
    icon: 'form',
    title: ['The prototype filled in what nobody said', '原型补进了没人说过的细节'],
    observation: [
      'While building a visit-preparation prototype with friends, we saw the system repeat questions and introduce details the person had never supplied. A polished summary could make those additions easy to miss.',
      '和朋友一起做就诊准备原型时，我们发现系统会重复提问，还会补进用户从未提供的细节。摘要越流畅，这些新增的内容就越容易被忽略。',
    ],
    change: [
      'We tracked earlier answers, filtered generated text and added a rule-based fallback. We gave the person a chance to review the wording before it went into the report.',
      '我们让系统跟踪之前的回答，过滤生成文本，并增加规则回退。内容写进报告前，用户可以先核对措辞。',
    ],
    limit: [
      'We tested a local prototype with synthetic examples. We did not establish how it would perform in real appointments.',
      '我们只在本地原型里测试过合成示例。实际就诊时表现如何，仍未得到验证。',
    ],
  },
];
