import type { Exercise } from '@/types'

/** 内置 30+ 常见健身动作 */
export const exerciseDatabase: Exercise[] = [
  // 胸部
  { id: 'bench-press', name: '杠铃卧推', category: 'chest', categoryName: '胸部', defaultWeight: 60, defaultReps: 10, defaultSets: 4 },
  { id: 'incline-bench', name: '上斜卧推', category: 'chest', categoryName: '胸部', defaultWeight: 50, defaultReps: 10, defaultSets: 4 },
  { id: 'dumbbell-fly', name: '哑铃飞鸟', category: 'chest', categoryName: '胸部', defaultWeight: 12, defaultReps: 12, defaultSets: 3 },
  { id: 'cable-crossover', name: '龙门架夹胸', category: 'chest', categoryName: '胸部', defaultWeight: 15, defaultReps: 15, defaultSets: 3 },
  { id: 'push-up', name: '俯卧撑', category: 'chest', categoryName: '胸部', defaultWeight: 0, defaultReps: 20, defaultSets: 3 },

  // 背部
  { id: 'deadlift', name: '硬拉', category: 'back', categoryName: '背部', defaultWeight: 100, defaultReps: 5, defaultSets: 5 },
  { id: 'barbell-row', name: '杠铃划船', category: 'back', categoryName: '背部', defaultWeight: 60, defaultReps: 10, defaultSets: 4 },
  { id: 'lat-pulldown', name: '高位下拉', category: 'back', categoryName: '背部', defaultWeight: 50, defaultReps: 12, defaultSets: 4 },
  { id: 'pull-up', name: '引体向上', category: 'back', categoryName: '背部', defaultWeight: 0, defaultReps: 8, defaultSets: 4 },
  { id: 'seated-row', name: '坐姿划船', category: 'back', categoryName: '背部', defaultWeight: 50, defaultReps: 12, defaultSets: 3 },
  { id: 'dumbbell-row', name: '哑铃单臂划船', category: 'back', categoryName: '背部', defaultWeight: 20, defaultReps: 12, defaultSets: 3 },

  // 肩部
  { id: 'overhead-press', name: '杠铃推举', category: 'shoulder', categoryName: '肩部', defaultWeight: 40, defaultReps: 10, defaultSets: 4 },
  { id: 'lateral-raise', name: '侧平举', category: 'shoulder', categoryName: '肩部', defaultWeight: 8, defaultReps: 15, defaultSets: 4 },
  { id: 'front-raise', name: '前平举', category: 'shoulder', categoryName: '肩部', defaultWeight: 8, defaultReps: 12, defaultSets: 3 },
  { id: 'rear-delt-fly', name: '反向飞鸟', category: 'shoulder', categoryName: '肩部', defaultWeight: 6, defaultReps: 15, defaultSets: 3 },
  { id: 'face-pull', name: '面拉', category: 'shoulder', categoryName: '肩部', defaultWeight: 15, defaultReps: 15, defaultSets: 3 },

  // 手臂
  { id: 'barbell-curl', name: '杠铃弯举', category: 'arm', categoryName: '手臂', defaultWeight: 25, defaultReps: 12, defaultSets: 3 },
  { id: 'tricep-pushdown', name: '绳索下压', category: 'arm', categoryName: '手臂', defaultWeight: 20, defaultReps: 12, defaultSets: 3 },
  { id: 'dumbbell-curl', name: '哑铃弯举', category: 'arm', categoryName: '手臂', defaultWeight: 10, defaultReps: 12, defaultSets: 3 },
  { id: 'skull-crusher', name: '仰卧臂屈伸', category: 'arm', categoryName: '手臂', defaultWeight: 20, defaultReps: 12, defaultSets: 3 },
  { id: 'hammer-curl', name: '锤式弯举', category: 'arm', categoryName: '手臂', defaultWeight: 12, defaultReps: 12, defaultSets: 3 },

  // 腿部
  { id: 'squat', name: '杠铃深蹲', category: 'leg', categoryName: '腿部', defaultWeight: 80, defaultReps: 8, defaultSets: 5 },
  { id: 'leg-press', name: '腿举', category: 'leg', categoryName: '腿部', defaultWeight: 120, defaultReps: 12, defaultSets: 4 },
  { id: 'leg-extension', name: '腿屈伸', category: 'leg', categoryName: '腿部', defaultWeight: 40, defaultReps: 12, defaultSets: 3 },
  { id: 'leg-curl', name: '腿弯举', category: 'leg', categoryName: '腿部', defaultWeight: 30, defaultReps: 12, defaultSets: 3 },
  { id: 'calf-raise', name: '站姿提踵', category: 'leg', categoryName: '腿部', defaultWeight: 60, defaultReps: 15, defaultSets: 4 },
  { id: 'lunge', name: '箭步蹲', category: 'leg', categoryName: '腿部', defaultWeight: 20, defaultReps: 12, defaultSets: 3 },
  { id: 'romanian-deadlift', name: '罗马尼亚硬拉', category: 'leg', categoryName: '腿部', defaultWeight: 60, defaultReps: 10, defaultSets: 4 },

  // 核心
  { id: 'plank', name: '平板支撑', category: 'core', categoryName: '核心', defaultWeight: 0, defaultReps: 60, defaultSets: 3 },
  { id: 'crunch', name: '卷腹', category: 'core', categoryName: '核心', defaultWeight: 0, defaultReps: 20, defaultSets: 3 },
  { id: 'hanging-leg-raise', name: '悬垂举腿', category: 'core', categoryName: '核心', defaultWeight: 0, defaultReps: 12, defaultSets: 3 },
  { id: 'russian-twist', name: '俄式转体', category: 'core', categoryName: '核心', defaultWeight: 5, defaultReps: 20, defaultSets: 3 },

  // 有氧
  { id: 'treadmill', name: '跑步机', category: 'cardio', categoryName: '有氧', defaultWeight: 0, defaultReps: 30, defaultSets: 1 },
  { id: 'rowing', name: '划船机', category: 'cardio', categoryName: '有氧', defaultWeight: 0, defaultReps: 20, defaultSets: 1 },
  { id: 'jump-rope', name: '跳绳', category: 'cardio', categoryName: '有氧', defaultWeight: 0, defaultReps: 500, defaultSets: 3 },
]

/** 按分类聚合 */
export function getExercisesByCategory(): Record<string, Exercise[]> {
  const map: Record<string, Exercise[]> = {}
  for (const ex of exerciseDatabase) {
    if (!map[ex.categoryName]) map[ex.categoryName] = []
    map[ex.categoryName].push(ex)
  }
  return map
}

/** 搜索动作 */
export function searchExercises(keyword: string): Exercise[] {
  if (!keyword.trim()) return exerciseDatabase
  const kw = keyword.toLowerCase()
  return exerciseDatabase.filter(
    (ex) => ex.name.toLowerCase().includes(kw) || ex.categoryName.includes(kw)
  )
}

/** 按 ID 查找动作 */
export function getExerciseById(id: string): Exercise | undefined {
  return exerciseDatabase.find((ex) => ex.id === id)
}
