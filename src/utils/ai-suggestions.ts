import type { AiSuggestion, DailySummary, UserGoal, WeightRecord } from '@/types'

/**
 * 基于最近 7 天数据生成 AI 建议（纯本地逻辑）
 * 返回 3~5 条简短建议
 */
export function generateAiSuggestions(
  summaries: DailySummary[],
  weightRecords: WeightRecord[],
  goal?: UserGoal
): AiSuggestion[] {
  const suggestions: AiSuggestion[] = []

  if (summaries.length === 0) {
    suggestions.push({
      icon: '🎯',
      title: '开始记录吧',
      content: '还没有数据记录，今天就开始你的第一次记录吧！坚持就是胜利。',
      type: 'general',
    })
    return suggestions
  }

  // 分析体重趋势
  const weights = weightRecords.filter((w) => w.weight > 0).sort((a, b) => a.date.localeCompare(b.date))
  if (weights.length >= 2) {
    const latest = weights[weights.length - 1].weight
    const prev = weights[0].weight
    const diff = latest - prev
    if (goal?.targetWeight) {
      const distanceToGoal = latest - goal.targetWeight
      if (Math.abs(distanceToGoal) < 1) {
        suggestions.push({
          icon: '🎉',
          title: '接近目标！',
          content: `当前体重距离目标仅差 ${Math.abs(distanceToGoal).toFixed(1)}kg，继续保持！`,
          type: 'weight',
        })
      } else if (distanceToGoal > 0 && diff > 0) {
        suggestions.push({
          icon: '⚠️',
          title: '注意体重变化',
          content: `近期体重上升了 ${diff.toFixed(1)}kg，建议适当控制饮食或增加有氧运动。`,
          type: 'weight',
        })
      } else if (diff < -0.5) {
        suggestions.push({
          icon: '📉',
          title: '体重下降中',
          content: `近 7 天体重下降了 ${Math.abs(diff).toFixed(1)}kg，注意不要减重过快，建议每周不超过 0.5kg。`,
          type: 'weight',
        })
      }
    }
  }

  // 分析训练频率
  const trainingDays = summaries.filter((s) => s.trainingCount > 0).length
  if (goal?.weeklyTrainingDays) {
    const target = goal.weeklyTrainingDays
    if (trainingDays >= target) {
      suggestions.push({
        icon: '💪',
        title: '训练达标',
        content: `本周已训练 ${trainingDays} 天，达到目标 ${target} 天，太棒了！`,
        type: 'training',
      })
    } else if (trainingDays < target - 2) {
      suggestions.push({
        icon: '🏃',
        title: '增加训练频率',
        content: `本周仅训练 ${trainingDays} 天，距离目标 ${target} 天还有差距，加油！`,
        type: 'training',
      })
    }
  } else if (trainingDays < 3) {
    suggestions.push({
      icon: '🏋️',
      title: '建议增加训练',
      content: `近 7 天仅训练 ${trainingDays} 天，建议每周至少训练 3 次以保持体能。`,
      type: 'training',
    })
  }

  // 分析饮食
  const daysWithCalories = summaries.filter((s) => s.totalCalories > 0)
  if (daysWithCalories.length > 0) {
    const avgCalories = Math.round(
      daysWithCalories.reduce((s, d) => s + d.totalCalories, 0) / daysWithCalories.length
    )
    const avgProtein = Math.round(
      daysWithCalories.reduce((s, d) => s + d.totalProtein, 0) / daysWithCalories.length
    )

    if (avgProtein < 60) {
      suggestions.push({
        icon: '🥩',
        title: '蛋白质摄入不足',
        content: `日均蛋白质 ${avgProtein}g，建议健身人群每天摄入体重(kg)×1.6~2.2g 蛋白质。`,
        type: 'diet',
      })
    }

    if (avgCalories > 0 && avgCalories < 1200) {
      suggestions.push({
        icon: '🍽️',
        title: '热量过低',
        content: `日均热量仅 ${avgCalories}kcal，过低可能影响基础代谢，建议不低于 1200kcal。`,
        type: 'diet',
      })
    } else if (avgCalories > 3000) {
      suggestions.push({
        icon: '🔥',
        title: '注意热量摄入',
        content: `日均热量 ${avgCalories}kcal 偏高，如果目标是减脂，建议适当控制。`,
        type: 'diet',
      })
    }
  } else {
    suggestions.push({
      icon: '📝',
      title: '记录饮食',
      content: '还没有饮食记录，坚持记录能帮助你更好地了解自己的营养摄入。',
      type: 'diet',
    })
  }

  // 通用鼓励
  if (suggestions.length < 3) {
    suggestions.push({
      icon: '✨',
      title: '保持好习惯',
      content: '健身是一场马拉松，不是短跑。每天进步一点点，日积月累就是巨大的改变！',
      type: 'general',
    })
  }

  // 最多返回 5 条
  return suggestions.slice(0, 5)
}
