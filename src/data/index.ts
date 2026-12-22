import { profileId } from './scholar.json'

export const personalInfo = {
  title: {
    en: 'Image Algorithm Engineer @ vivo',
    zh: 'vivo 影像算法工程师',
  },
  intro: {
    zh: ['我研究如何让手机理解影像。', '工作之外，我听灵魂乐和放克，也写随笔。'],
    en: ['I work on helping phones understand images.', 'Outside work, I listen to soul and funk, and write the occasional essay.'],
  },
  bio: {
    zh: [
      '我在 [vivo](https://www.vivo.com.cn/) 研究多模态大语言模型，探索如何让模型在手机上运行。我也用大模型自动处理数据，探索智能体工作流。',
      '硕士就读于深圳大学，师从[王旭教授](https://csse.szu.edu.cn/pages/user/index?id=556)，研究如何更高效地编码和传输 3D 高斯泼溅（3DGS）数据。',
    ],
    en: [
      'At [vivo](https://www.vivo.com/en?from=cn), I research multimodal language models and deploy them on phones. I also work on automated data processing with LLMs and agent workflows.',
      'For my master’s at Shenzhen University, I worked with [Prof. Xu Wang](https://scholar.google.com/citations?user=XNDHhIEAAAAJ&hl=en) on efficient coding and transmission for 3D Gaussian Splatting.',
    ],
  },
};

export const experience = [
  {
    company: { en: 'vivo Mobile Communication Co., Ltd.', zh: 'vivo移动通信有限公司' },
    role: { en: 'Image Algorithm Engineer, Image Planning and Pre-research Dept.', zh: '影像规划预研部 影像算法工程师' },
    period: '2025.05 - Present',
  },
];

export const education = [
  {
    school: { en: 'Shenzhen University', zh: '深圳大学' },
    degree: { en: 'Master of Engineering, Software Engineering', zh: '电子信息硕士 软件工程' },
    period: '2022.09 - 2025.07',
  },
  {
    school: { en: 'City University of Hong Kong', zh: '香港城市大学' },
    degree: { en: 'Visiting Research Student, Computer Science', zh: '访问研究生 计算机科学' },
    period: '2024.12 - 2025.02',
  },
  {
    school: { en: 'Shenzhen University', zh: '深圳大学' },
    degree: { en: 'Bachelor of Engineering, Automation', zh: '工学学士 自动化' },
    period: '2018.09 - 2022.07',
  },
];

export const contact = {
  email: 'zhiyetang2022@foxmail.com',
  github: 'https://github.com/ZhiyeTang',
  scholar: `https://scholar.google.com/citations?user=${profileId}`,
  linkedin: 'https://www.linkedin.com/in/zhiye-tang-05316a376/',
};
