import type { TrainingTemplate } from '@/types'

/** 内置训练模板（推/拉/腿 等） */
export const trainingTemplates: TrainingTemplate[] = [
  {
    id: 'push-day',
    name: '推日 Push',
    description: '胸、肩、三头训练',
    exercises: [
      { exerciseId: 'bench-press', sets: 4, reps: 10, weight: 60, restTime: 90 },
      { exerciseId: 'incline-bench', sets: 4, reps: 10, weight: 50, restTime: 90 },
      { exerciseId: 'overhead-press', sets: 4, reps: 10, weight: 40, restTime: 90 },
      { exerciseId: 'lateral-raise', sets: 4, reps: 15, weight: 8, restTime: 60 },
      { exerciseId: 'tricep-pushdown', sets: 3, reps: 12, weight: 20, restTime: 60 },
      { exerciseId: 'cable-crossover', sets: 3, reps: 15, weight: 15, restTime: 60 },
    ],
  },
  {
    id: 'pull-day',
    name: '拉日 Pull',
    description: '背、二头训练',
    exercises: [
      { exerciseId: 'deadlift', sets: 5, reps: 5, weight: 100, restTime: 120 },
      { exerciseId: 'barbell-row', sets: 4, reps: 10, weight: 60, restTime: 90 },
      { exerciseId: 'lat-pulldown', sets: 4, reps: 12, weight: 50, restTime: 90 },
      { exerciseId: 'seated-row', sets: 3, reps: 12, weight: 50, restTime: 60 },
      { exerciseId: 'barbell-curl', sets: 3, reps: 12, weight: 25, restTime: 60 },
      { exerciseId: 'face-pull', sets: 3, reps: 15, weight: 15, restTime: 60 },
    ],
  },
  {
    id: 'leg-day',
    name: '腿日 Leg',
    description: '股四头、腘绳肌、小腿训练',
    exercises: [
      { exerciseId: 'squat', sets: 5, reps: 8, weight: 80, restTime: 120 },
      { exerciseId: 'leg-press', sets: 4, reps: 12, weight: 120, restTime: 90 },
      { exerciseId: 'romanian-deadlift', sets: 4, reps: 10, weight: 60, restTime: 90 },
      { exerciseId: 'leg-extension', sets: 3, reps: 12, weight: 40, restTime: 60 },
      { exerciseId: 'leg-curl', sets: 3, reps: 12, weight: 30, restTime: 60 },
      { exerciseId: 'calf-raise', sets: 4, reps: 15, weight: 60, restTime: 60 },
    ],
  },
  {
    id: 'upper-body',
    name: '上半身',
    description: '胸、背、肩综合训练',
    exercises: [
      { exerciseId: 'bench-press', sets: 4, reps: 8, weight: 60, restTime: 90 },
      { exerciseId: 'barbell-row', sets: 4, reps: 10, weight: 60, restTime: 90 },
      { exerciseId: 'overhead-press', sets: 3, reps: 10, weight: 40, restTime: 90 },
      { exerciseId: 'pull-up', sets: 4, reps: 8, weight: 0, restTime: 90 },
      { exerciseId: 'dumbbell-fly', sets: 3, reps: 12, weight: 12, restTime: 60 },
      { exerciseId: 'lateral-raise', sets: 3, reps: 15, weight: 8, restTime: 60 },
    ],
  },
  {
    id: 'full-body',
    name: '全身训练',
    description: '全身基础力量训练',
    exercises: [
      { exerciseId: 'squat', sets: 4, reps: 8, weight: 70, restTime: 120 },
      { exerciseId: 'bench-press', sets: 4, reps: 8, weight: 60, restTime: 90 },
      { exerciseId: 'barbell-row', sets: 4, reps: 10, weight: 50, restTime: 90 },
      { exerciseId: 'overhead-press', sets: 3, reps: 10, weight: 35, restTime: 90 },
      { exerciseId: 'plank', sets: 3, reps: 60, weight: 0, restTime: 60 },
    ],
  },
]

/** 按 ID 获取模板 */
export function getTemplateById(id: string): TrainingTemplate | undefined {
  return trainingTemplates.find((t) => t.id === id)
}
