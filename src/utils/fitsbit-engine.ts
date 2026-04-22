/**
 * FitSBIT 计分与 16 型人格文案
 * 四维得分均为累计值，以 0 为界编码四字母人格码
 */

import { FITSBIT_QUESTIONS } from './fitsbit-questions'

export interface FitsbitPersonality {
  code: string
  title: string
  tagline: string
  silly: string
  tips: string[]
}

/** 根据四维累计分得到四字母编码：Z/S, H/R, C/F, E/I */
export function encodeFitsbitKey(scores: [number, number, number, number]): string {
  const [d, i, c, s] = scores
  const a = d >= 0 ? 'Z' : 'S'
  const b = i >= 0 ? 'H' : 'R'
  const cc = c >= 0 ? 'C' : 'F'
  const dd = s >= 0 ? 'E' : 'I'
  return `${a}${b}${cc}${dd}`
}

/** 将每题所选选项下标转为四维总分 */
export function scoreFitsbitAnswers(choicePerQuestion: number[]): [number, number, number, number] {
  const sum: [number, number, number, number] = [0, 0, 0, 0]
  for (let qi = 0; qi < FITSBIT_QUESTIONS.length; qi++) {
    const q = FITSBIT_QUESTIONS[qi]
    const idx = choicePerQuestion[qi]
    if (idx == null || idx < 0 || idx >= q.options.length) continue
    const d = q.options[idx].delta
    sum[0] += d[0]
    sum[1] += d[1]
    sum[2] += d[2]
    sum[3] += d[3]
  }
  return sum
}

/** 最近 7 天记录概况 → 与「人格描述」的匹配度（娱乐向，确定性算法） */
export function computeDataMatchPercent(
  key: string,
  scores: [number, number, number, number],
  stats: { weightHit: number; trainHit: number; dietHit: number }
): number {
  const { weightHit, trainHit, dietHit } = stats
  const active = weightHit + trainHit * 2 + dietHit
  let base = 48 + Math.min(28, active * 2)

  const [d, intensity, clean, social] = scores
  const isZ = key.startsWith('Z')
  const isH = key[1] === 'H'
  const isC = key[2] === 'C'
  const isE = key[3] === 'E'

  // 自律型 + 记录多 → 加分；随缘型 + 记录少 → 也说得通
  if (isZ && active >= 8) base += 14
  if (!isZ && active <= 4) base += 10

  if (isH && trainHit >= 3) base += 8
  if (!isH && trainHit <= 1) base += 6

  if (isC && dietHit >= 3) base += 6
  if (!isC && dietHit <= 2) base += 5

  if (isE && trainHit >= 2) base += 5
  if (!isE && trainHit <= 2) base += 4

  // 用分数做一个稳定小抖动，避免所有人同分
  const hash = (Math.abs(d) + Math.abs(intensity) * 3 + Math.abs(clean) * 5 + Math.abs(social) * 7) % 7
  base += hash

  return Math.min(97, Math.max(41, Math.round(base)))
}

/** 16 型完整文案（Z=自律 S=随缘；H=狠 R=养生；C=干净 F=快乐；E=社交 I=独狼） */
export const FITSBIT_PERSONALITIES: Record<string, FitsbitPersonality> = {
  ZHCE: {
    code: 'ZHCE',
    title: '卷王',
    tagline: '计划表写得比情书还认真，组间歇还能给群友布置作业。',
    silly: '健身房老板：哥们儿，你怎么来的比我还勤.',
    tips: ['继续保持周期化训练，每 6–8 周做一次减量周', '社交组局可以，注意别被「练五分钟聊半小时」带偏强度'],
  },
  ZHCI: {
    code: 'ZHCI',
    title: '孤狼',
    tagline: '健身房里的独行侠，唯一的声音是铁片碰撞和自己的喘息。',
    silly: '不是不合群，是合群会降低组间严谨度。',
    tips: ['大重量日建议保留保护或自拍架检查动作', '每月找一天「轻社交练」避免技术闭门造车'],
  },
  ZHFE: {
    code: 'ZHFE',
    title: '快乐纸包鸡',
    tagline: '训练咱没落下，饭局也一样。',
    silly: '欺骗餐在你字典里叫「战术性快乐加载」。',
    tips: ['快乐吃可以，把总量写进 FitTrack 里更安心', '高强度周搭配睡眠监测，防皮质醇爆表'],
  },
  ZHFI: {
    code: 'ZHFI',
    title: '阿诺',
    tagline: '那我问你，那我问你...',
    silly: '我蛋白粉怎么吃一勺少一勺？',
    tips: ['给「狠练」加明确 deload，关节会感谢你', '独狼模式很好，偶尔录视频自查动作角度'],
  },
  ZRCE: {
    code: 'ZRCE',
    title: '养生局长',
    tagline: '拉伸比深蹲久，但能把整个拉伸区变成聊天室。',
    silly: '你的训练心率曲线像心电图一样稳。',
    tips: ['养生不等于不进步，每周仍要有一次「接近吃力」的主项', '带朋友练时记得先确认对方关节史'],
  },
  ZRCI: {
    code: 'ZRCI',
    title: '佛系老铁',
    tagline: '数据会记，强度不卷，主打一个长期在场。',
    silly: '没事儿，我溜达。',
    tips: ['给每周设一个「微进步指标」：多 1 次训练或多 1km 走', '饮食不必极端，蛋白优先即可'],
  },
  ZRFE: {
    code: 'ZRFE',
    title: '良子',
    tagline: '我训练就是为了更好的吃，这有什么问题。',
    silly: '我好吃大饼卷肉，焖子这一块，板儿~面~',
    tips: ['把高热量放在练后窗口，血糖更友好', '社交饭局前预设第二天训练，防连续摆烂'],
  },
  ZRFI: {
    code: 'ZRFI',
    title: '低调永动机',
    tagline: '训练像刷牙：不一定炫技，但很少缺席。',
    silly: '别人晒 PR，你晒的是连续打卡 30 天。',
    tips: ['每月试一个新动作 2–4 周，打破舒适区', '体重波动看周趋势，别看单日'],
  },
  SHCE: {
    code: 'SHCE',
    title: '气氛组扛把子',
    tagline: '随缘开始，认真结束；常被朋友薅去当免费私教。',
    silly: '你说「今天随便练练」，结果随便练了俩小时。',
    tips: ['给自己写「最短有效训练」15 分钟版，忙日不断档', '社交训练时用手机计时，防聊天超休'],
  },
  SHCI: {
    code: 'SHCI',
    title: '量子摆烂选手',
    tagline: '去不去健身房取决于天气、心情和外卖是否准时。',
    silly: '你的训练计划叫《量子叠加：去与不去之间》。',
    tips: ['把门槛降到「出门就算赢」：快走 10 分钟也算训练', '选固定两个「锚点训练日」比天天发誓更有效'],
  },
  SHFE: {
    code: 'SHFE',
    title: '快乐现眼包',
    tagline: '铁可以少举，段子不能少；练完必发群。',
    silly: '你是健身房人肉弹幕，走哪哪热闹。',
    tips: ['快乐重要，每周仍留一天「认真主项日」', '饮食记录别羞耻，记了才知道快乐有没有超标'],
  },
  SHFI: {
    code: 'SHFI',
    title: '健身房隐者',
    tagline: '练得随缘，吃得真诚，社交能量在健身房自动关机。',
    silly: '耳机一戴，世界静音；练完干饭，人间值得。',
    tips: ['尝试「2+1」：两天正常练一天散步也有用', '蛋白目标拆到每餐，比一天狂补更稳'],
  },
  SRCE: {
    code: 'SRCE',
    title: '健身房诗人',
    tagline: '强度不高，但能把训练讲出论文感。',
    silly: '别人冲 PR，你在研究泡沫轴花纹对筋膜的影响。',
    tips: ['低强度周加入一次中等强度刺激心肺', '多走路 + 两次力量，也能线条很好看'],
  },
  SRCI: {
    code: 'SRCI',
    title: '沙发潜力股',
    tagline: '身体想动，大脑在negotiate。',
    silly: '你的健身卡使用率和你买它的冲动成反比。',
    tips: ['从每周 1 次固定时段开始，比「每天都练」更可持续', '先记录饮食三天，再动训练，阻力更小'],
  },
  SRFE: {
    code: 'SRFE',
    title: '摆子',
    tagline: '人生苦短，先练…算了先吃吧，吃完可能去练。',
    silly: '你在「明天开始减脂」这句话上达成了吉尼斯纪录。',
    tips: ['把「吃」和「动」绑死：吃了大餐第二天必散步 20 分钟', '找搭子只约低门槛活动：打球、爬山、骑行'],
  },
  SRFI: {
    code: 'SRFI',
    title: '咸鱼',
    tagline: '不追数据，不追人，只追自己的舒服节奏。',
    silly: '健身环在你手里是冥想道具，偶尔也当武器。',
    tips: ['每周一次力量对骨密度很友好，哪怕只有哑铃', '睡眠比任何补剂都补剂'],
  },
}

export function getFitsbitPersonality(key: string): FitsbitPersonality {
  return FITSBIT_PERSONALITIES[key] || {
    code: key,
    title: '隐藏款 · 健身薛定谔体',
    tagline: '你的答案在多个维度反复横跳，像热身时的波比跳。',
    silly: '系统建议你：先喝口水，再决定今天卷不卷。',
    tips: ['重测一次，或把最近两周记录补全，画像会更准', '任选「推拉腿」模板执行两周，人格会自然浮现'],
  }
}
