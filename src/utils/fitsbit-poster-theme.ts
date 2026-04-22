/**
 * FitSBIT 人格海报：MBTI/SBIT 风格配色与维度条数据
 */

export interface FitsbitPosterTheme {
  /** 渐变三色（CSS / canvas 共用） */
  gradStart: string
  gradMid: string
  gradEnd: string
  /** 强调色：字母描边、进度条高亮 */
  accent: string
  /** 主文字色 */
  ink: string
  /** 次要说明 */
  soft: string
  /** 卡片半透明衬底 */
  panel: string
}

/** 按人格码轮换多套「官方测试报告」感配色 */
export function getFitsbitPosterTheme(typeCode: string): FitsbitPosterTheme {
  const list: FitsbitPosterTheme[] = [
    {
      gradStart: '#0f172a',
      gradMid: '#4c1d95',
      gradEnd: '#be185d',
      accent: '#fde047',
      ink: '#ffffff',
      soft: 'rgba(255,255,255,0.78)',
      panel: 'rgba(255,255,255,0.1)',
    },
    {
      gradStart: '#022c22',
      gradMid: '#0f766e',
      gradEnd: '#34d399',
      accent: '#fef08a',
      ink: '#ffffff',
      soft: 'rgba(255,255,255,0.8)',
      panel: 'rgba(255,255,255,0.12)',
    },
    {
      gradStart: '#1e1b4b',
      gradMid: '#4338ca',
      gradEnd: '#818cf8',
      accent: '#fda4af',
      ink: '#ffffff',
      soft: 'rgba(255,255,255,0.76)',
      panel: 'rgba(255,255,255,0.1)',
    },
    {
      gradStart: '#431407',
      gradMid: '#c2410c',
      gradEnd: '#fb923c',
      accent: '#fef9c3',
      ink: '#fffbeb',
      soft: 'rgba(255,251,235,0.85)',
      panel: 'rgba(255,255,255,0.14)',
    },
    {
      gradStart: '#172554',
      gradMid: '#2563eb',
      gradEnd: '#38bdf8',
      accent: '#e0f2fe',
      ink: '#ffffff',
      soft: 'rgba(255,255,255,0.78)',
      panel: 'rgba(255,255,255,0.1)',
    },
  ]
  const n = typeCode.split('').reduce((s, ch) => s + ch.charCodeAt(0), 0)
  return list[n % list.length]
}

export interface FitsbitDimBar {
  left: string
  right: string
  /** 从左极到右极，填充起点一侧的宽度百分比（偏向左极则 >50） */
  leanLeftPct: number
}

/** 四维得分 → MBTI 海报式「倾向条」 */
export function buildFitsbitDimensionBars(scores: [number, number, number, number]): FitsbitDimBar[] {
  const defs = [
    { left: 'Z 自律', right: 'S 随缘', v: scores[0] },
    { left: 'H 狠活', right: 'R 养生', v: scores[1] },
    { left: 'C 干净', right: 'F 快乐', v: scores[2] },
    { left: 'E 社交', right: 'I 独狼', v: scores[3] },
  ]
  return defs.map(({ left, right, v }) => {
    const lean = 50 + Math.max(-42, Math.min(42, v * 2.6))
    return { left, right, leanLeftPct: Math.round(lean) }
  })
}
