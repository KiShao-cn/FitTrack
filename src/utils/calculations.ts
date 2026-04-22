import type { ExerciseSet, WeightRecord, DietRecord, TrainingRecord, DailySummary } from '@/types'

/** 计算 BMI */
export function calcBMI(weightKg: number, heightCm: number): number {
  if (heightCm <= 0) return 0
  const heightM = heightCm / 100
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10
}

/** BMI 等级描述 */
export function getBMILevel(bmi: number): { label: string; color: string } {
  if (bmi < 18.5) return { label: '偏瘦', color: '#3B82F6' }
  if (bmi < 24) return { label: '正常', color: '#10B981' }
  if (bmi < 28) return { label: '偏胖', color: '#F59E0B' }
  return { label: '肥胖', color: '#EF4444' }
}

/**
 * 简单体脂率估算（基于 BMI 的 Deurenberg 公式）
 * BF% = 1.20 × BMI + 0.23 × Age - 10.8 × sex - 5.4
 * sex: 男=1, 女=0
 */
export function estimateBodyFat(bmi: number, age: number, isMale: boolean): number {
  const sex = isMale ? 1 : 0
  const bf = 1.2 * bmi + 0.23 * age - 10.8 * sex - 5.4
  return Math.round(bf * 10) / 10
}

/** 计算训练总组数 */
export function calcTotalSets(exercises: ExerciseSet[]): number {
  return exercises.reduce((sum, ex) => sum + ex.sets, 0)
}

/** 计算训练总容量（volume = sets × reps × weight） */
export function calcTotalVolume(exercises: ExerciseSet[]): number {
  return exercises.reduce((sum, ex) => sum + ex.sets * ex.reps * ex.weight, 0)
}

/** 从饮食记录中计算日总营养 */
export function calcDailyNutrition(records: DietRecord[]) {
  let calories = 0, protein = 0, carbs = 0, fat = 0
  for (const r of records) {
    for (const f of r.foods) {
      calories += f.calories
      protein += f.protein
      carbs += f.carbs
      fat += f.fat
    }
  }
  return {
    calories: Math.round(calories),
    protein: Math.round(protein * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    fat: Math.round(fat * 10) / 10,
  }
}

/** 汇总当日数据 */
export function buildDailySummary(
  date: string,
  weightRecords: WeightRecord[],
  trainingRecords: TrainingRecord[],
  dietRecords: DietRecord[]
): DailySummary {
  const dayWeight = weightRecords.find((w) => w.date === date)
  const dayTrainings = trainingRecords.filter((t) => t.date === date)
  const dayDiets = dietRecords.filter((d) => d.date === date)

  let totalSets = 0
  let totalVolume = 0
  for (const t of dayTrainings) {
    totalSets += calcTotalSets(t.exercises)
    totalVolume += calcTotalVolume(t.exercises)
  }

  const nutrition = calcDailyNutrition(dayDiets)

  return {
    date,
    weight: dayWeight?.weight,
    totalSets,
    totalVolume,
    totalCalories: nutrition.calories,
    totalProtein: nutrition.protein,
    totalCarbs: nutrition.carbs,
    totalFat: nutrition.fat,
    trainingCount: dayTrainings.length,
  }
}

/** 格式化大数字 */
export function formatNumber(num: number): string {
  if (num >= 10000) return (num / 10000).toFixed(1) + 'w'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k'
  return String(num)
}

/** 获取最近 N 天的日期列表 */
export function getRecentDates(days: number): string[] {
  const dates: string[] = []
  const now = new Date()
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    dates.push(formatDate(d))
  }
  return dates
}

/** 格式化日期为 YYYY-MM-DD */
export function formatDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** 获取今天日期 */
export function getToday(): string {
  return formatDate(new Date())
}
