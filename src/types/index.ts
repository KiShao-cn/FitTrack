/** 用户信息 */
export interface UserInfo {
  _id?: string
  openid: string
  nickname: string
  avatar: string
  gender: number
  height: number       // cm
  birthday: string     // YYYY-MM-DD
  createdAt: string
  updatedAt: string
}

/** 体重记录 */
export interface WeightRecord {
  _id?: string
  openid: string
  date: string         // YYYY-MM-DD，每天只能一条
  weight: number       // kg
  bodyFat?: number     // 体脂率（可选）
  note?: string
  createdAt: string
  updatedAt: string
}

/** 单个训练动作记录 */
export interface ExerciseSet {
  exerciseId: string
  exerciseName: string
  sets: number         // 组数
  reps: number         // 每组次数
  weight: number       // 重量 kg
  restTime: number     // 休息时间（秒）
  note?: string
}

/** 训练记录（一次训练包含多个动作） */
export interface TrainingRecord {
  _id?: string
  openid: string
  date: string
  templateName?: string
  exercises: ExerciseSet[]
  duration?: number    // 训练时长（分钟）
  note?: string
  createdAt: string
  updatedAt: string
}

/** 饮食记录项 */
export interface FoodItem {
  foodId: string
  foodName: string
  amount: number       // 份数
  calories: number     // 千卡
  protein: number      // 蛋白质 g
  carbs: number        // 碳水 g
  fat: number          // 脂肪 g
}

/** 饮食记录（一天可能多条） */
export interface DietRecord {
  _id?: string
  openid: string
  date: string
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
  foods: FoodItem[]
  note?: string
  createdAt: string
  updatedAt: string
}

/** 用户目标 */
export interface UserGoal {
  _id?: string
  openid: string
  targetWeight: number         // 目标体重
  weeklyTrainingDays: number   // 每周训练天数目标
  dailyCalories?: number       // 每日目标热量
  dailyProtein?: number        // 每日目标蛋白质
  createdAt: string
  updatedAt: string
}

/** 内置动作库 */
export interface Exercise {
  id: string
  name: string
  category: 'chest' | 'back' | 'shoulder' | 'arm' | 'leg' | 'core' | 'cardio'
  categoryName: string
  defaultWeight: number
  defaultReps: number
  defaultSets: number
}

/** 内置食物库 */
export interface FoodTemplate {
  id: string
  name: string
  caloriesPer100g: number
  proteinPer100g: number
  carbsPer100g: number
  fatPer100g: number
  defaultAmount: number  // 默认一份的克数
}

/** 训练模板 */
export interface TrainingTemplate {
  id: string
  name: string
  description: string
  exercises: {
    exerciseId: string
    sets: number
    reps: number
    weight: number
    restTime: number
  }[]
}

/** AI 建议项 */
export interface AiSuggestion {
  icon: string
  title: string
  content: string
  type: 'weight' | 'training' | 'diet' | 'general'
}

/** 当日统计摘要 */
export interface DailySummary {
  date: string
  weight?: number
  totalSets: number
  totalVolume: number          // 总训练量 = 组数×次数×重量
  totalCalories: number
  totalProtein: number
  totalCarbs: number
  totalFat: number
  trainingCount: number
}

/** 主题模式 */
export type ThemeMode = 'light' | 'dark' | 'system'

/** 日期范围类型 */
export type DateRange = '7d' | '30d' | 'all'

/** FitSBIT 测试结果（云库 user_fitsbit_results） */
export interface UserFitsbitResult {
  _id?: string
  openid: string
  /** 四字母人格码，如 ZHCE */
  typeCode: string
  /** 四维累计分 */
  scores: [number, number, number, number]
  /** 每题选项下标 0-3 */
  choices: number[]
  /** 与近期记录匹配度 0-100 */
  matchPercent: number
  createdAt: string
  updatedAt: string
}
