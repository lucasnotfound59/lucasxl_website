export type LocalizedProfile={
  name:string;
  identity:string;
  introduction:string;
  about:string[];
};

export type ContactConfig={
  emails:{label:string;address:string}[];
  github?:string;
};

export const profile:Record<'en'|'zh',LocalizedProfile>={
  en:{
    name:'Lucas Xin',
    identity:'Robotics & AI Research',
    introduction:'I write software for competition robots and study how machines learn from a handful of demonstrations.',
    about:[
      'How much can a robot learn from a few examples? What happens when its commands arrive late?',
      'These questions guide my experiments with robot learning. I also write control software for FTC, build tools for my teammates, and teach introductory AI workshops at my school.'
    ]
  },
  zh:{
    name:'Lucas Xin',
    identity:'机器人与人工智能研究',
    introduction:'我为竞赛机器人编写控制程序，也在研究机器人如何从少量示范中学会动作。',
    about:[
      '只看几次示范，机器人能学会多少？如果指令延迟执行，又会发生什么？',
      '这些问题是我研究机器人学习的起点。我也参与 FTC 机器人的控制程序开发，为队友制作工具，并在学校开设人工智能入门工作坊。'
    ]
  }
};

export const contact:ContactConfig={
  emails:[
    {label:'Gmail',address:'lucasnotfound59@gmail.com'},
    {label:'Outlook',address:'lucasxinlu@outlook.com'}
  ],
  github:'https://github.com/lucasnotfound59'
};
