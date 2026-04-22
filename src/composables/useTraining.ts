import { ref, computed } from 'vue'
import type { TrainingRecord, ExerciseSet, DateRange } from '@/types'
import { addRecord, queryRecords, updateRecord, deleteRecord, queryByDateRange } from '@/utils/cloud'
import { getToday, getRecentDates, calcTotalSets, calcTotalVolume } from '@/utils/calculations'
import { getExerciseById } from '@/utils/exercise-database'
import { getTemplateById } from '@/utils/training-templates'
import { useUser } from './useUser'

const records = ref<TrainingRecord[]>([])
const loading = ref(false)

export function useTraining() {
  const { userInfo } = useUser()

  /** 加载训练记录 */
  async function loadRecords(range: DateRange = '30d') {
    if (!userInfo.value) return
    loading.value = true
    try {
      let startDate: string
      if (range === '7d') {
        startDate = getRecentDates(7)[0]
      } else if (range === '30d') {
        startDate = getRecentDates(30)[0]
      } else {
        startDate = '2000-01-01'
      }
      records.value = await queryByDateRange<TrainingRecord>(
        'training_records',
        userInfo.value.openid,
        startDate,
        getToday()
      )
    } catch (e) {
      console.error('加载训练记录失败', e)
    } finally {
      loading.value = false
    }
  }

  /** 今日训练记录 */
  const todayRecords = computed(() => {
    const today = getToday()
    return records.value.filter((r) => r.date === today)
  })

  /** 今日总组数 */
  const todayTotalSets = computed(() => {
    return todayRecords.value.reduce(
      (sum, r) => sum + calcTotalSets(r.exercises), 0
    )
  })

  /** 今日总训练量 */
  const todayTotalVolume = computed(() => {
    return todayRecords.value.reduce(
      (sum, r) => sum + calcTotalVolume(r.exercises), 0
    )
  })

  /** 添加训练记录 */
  async function addTraining(exercises: ExerciseSet[], templateName?: string, note?: string) {
    if (!userInfo.value) return
    const newRecord: TrainingRecord = {
      openid: userInfo.value.openid,
      date: getToday(),
      templateName,
      exercises,
      note,
      createdAt: getToday(),
      updatedAt: getToday(),
    }
    const id = await addRecord('training_records', newRecord)
    records.value.push({ ...newRecord, _id: id })
  }

  /** 从模板创建训练 */
  function createFromTemplate(templateId: string): ExerciseSet[] {
    const tmpl = getTemplateById(templateId)
    if (!tmpl) return []
    return tmpl.exercises.map((e) => {
      const ex = getExerciseById(e.exerciseId)
      return {
        exerciseId: e.exerciseId,
        exerciseName: ex?.name || e.exerciseId,
        sets: e.sets,
        reps: e.reps,
        weight: e.weight,
        restTime: e.restTime,
      }
    })
  }

  /** 删除训练记录 */
  async function removeTraining(id: string) {
    await deleteRecord('training_records', id)
    records.value = records.value.filter((r) => r._id !== id)
  }

  /** 近 7 天每日训练量统计（柱状图用） */
  const weeklyVolumeChart = computed(() => {
    const dates = getRecentDates(7)
    const volumes = dates.map((date) => {
      const dayRecords = records.value.filter((r) => r.date === date)
      return dayRecords.reduce((sum, r) => sum + calcTotalVolume(r.exercises), 0)
    })
    return {
      dates: dates.map((d) => d.slice(5)),
      volumes,
    }
  })

  return {
    records,
    loading,
    todayRecords,
    todayTotalSets,
    todayTotalVolume,
    weeklyVolumeChart,
    loadRecords,
    addTraining,
    createFromTemplate,
    removeTraining,
  }
}
