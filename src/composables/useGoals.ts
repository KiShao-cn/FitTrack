import { ref, computed } from 'vue'
import type { UserGoal } from '@/types'
import { addRecord, queryRecords, updateRecord } from '@/utils/cloud'
import { getToday, getRecentDates } from '@/utils/calculations'
import { useUser } from './useUser'
import { useWeight } from './useWeight'
import { useTraining } from './useTraining'

const goal = ref<UserGoal | null>(null)
const loading = ref(false)

export function useGoals() {
  const { userInfo } = useUser()
  const { latestWeight } = useWeight()
  const { records: trainingRecords } = useTraining()

  /** 加载目标 */
  async function loadGoal() {
    if (!userInfo.value) return
    loading.value = true
    try {
      const results = await queryRecords<UserGoal>('user_goals', {
        openid: userInfo.value.openid,
      })
      if (results.length > 0) {
        goal.value = results[0]
      }
    } catch (e) {
      console.error('加载目标失败', e)
    } finally {
      loading.value = false
    }
  }

  /** 保存/更新目标 */
  async function saveGoal(data: Partial<UserGoal>) {
    if (!userInfo.value) return
    if (goal.value?._id) {
      await updateRecord('user_goals', goal.value._id, {
        ...data,
        updatedAt: getToday(),
      })
      goal.value = { ...goal.value, ...data, updatedAt: getToday() }
    } else {
      const newGoal: UserGoal = {
        openid: userInfo.value.openid,
        targetWeight: data.targetWeight || 70,
        weeklyTrainingDays: data.weeklyTrainingDays || 4,
        dailyCalories: data.dailyCalories,
        dailyProtein: data.dailyProtein,
        createdAt: getToday(),
        updatedAt: getToday(),
      }
      const id = await addRecord('user_goals', newGoal)
      goal.value = { ...newGoal, _id: id }
    }
  }

  /** 体重目标进度 (0~100) */
  const weightProgress = computed(() => {
    if (!goal.value?.targetWeight || !latestWeight.value) return 0
    if (!userInfo.value) return 0

    // 默认起始体重为当前体重+10（简化处理）
    const startWeight = latestWeight.value + 10
    const target = goal.value.targetWeight
    const current = latestWeight.value

    if (startWeight === target) return 100
    const progress = ((startWeight - current) / (startWeight - target)) * 100
    return Math.min(Math.max(Math.round(progress), 0), 100)
  })

  /** 本周训练天数进度 (0~100) */
  const trainingProgress = computed(() => {
    if (!goal.value?.weeklyTrainingDays) return 0
    const dates = getRecentDates(7)
    const trainingDays = new Set(
      trainingRecords.value
        .filter((r) => dates.includes(r.date))
        .map((r) => r.date)
    ).size
    const target = goal.value.weeklyTrainingDays
    return Math.min(Math.round((trainingDays / target) * 100), 100)
  })

  /** 本周训练天数 */
  const weeklyTrainingDays = computed(() => {
    const dates = getRecentDates(7)
    return new Set(
      trainingRecords.value
        .filter((r) => dates.includes(r.date))
        .map((r) => r.date)
    ).size
  })

  return {
    goal,
    loading,
    weightProgress,
    trainingProgress,
    weeklyTrainingDays,
    loadGoal,
    saveGoal,
  }
}
