import { ref, computed } from 'vue'
import type { WeightRecord, DateRange } from '@/types'
import { addRecord, queryRecords, updateRecord, queryByDateRange } from '@/utils/cloud'
import { getToday, getRecentDates, calcBMI, getBMILevel, estimateBodyFat } from '@/utils/calculations'
import { useUser } from './useUser'

const records = ref<WeightRecord[]>([])
const loading = ref(false)

export function useWeight() {
  const { userInfo, age } = useUser()

  /** 加载体重记录 */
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
      records.value = await queryByDateRange<WeightRecord>(
        'weight_records',
        userInfo.value.openid,
        startDate,
        getToday()
      )
    } catch (e) {
      console.error('加载体重记录失败', e)
    } finally {
      loading.value = false
    }
  }

  /** 今日体重记录 */
  const todayRecord = computed(() => {
    const today = getToday()
    return records.value.find((r) => r.date === today) || null
  })

  /** 最新体重 */
  const latestWeight = computed(() => {
    if (records.value.length === 0) return null
    const sorted = [...records.value].sort((a, b) => b.date.localeCompare(a.date))
    return sorted[0].weight
  })

  /** 当前 BMI */
  const currentBMI = computed(() => {
    if (!latestWeight.value || !userInfo.value?.height) return null
    return calcBMI(latestWeight.value, userInfo.value.height)
  })

  /** BMI 等级 */
  const bmiLevel = computed(() => {
    if (!currentBMI.value) return null
    return getBMILevel(currentBMI.value)
  })

  /** 估算体脂率 */
  const estimatedBodyFat = computed(() => {
    if (!currentBMI.value) return null
    const isMale = userInfo.value?.gender === 1
    return estimateBodyFat(currentBMI.value, age.value, isMale)
  })

  /** 添加/更新今日体重 */
  async function saveWeight(weight: number, note?: string) {
    if (!userInfo.value) return
    const today = getToday()
    const existing = records.value.find((r) => r.date === today)

    if (existing?._id) {
      await updateRecord('weight_records', existing._id, {
        weight,
        note,
        updatedAt: getToday(),
      })
      existing.weight = weight
      existing.note = note
    } else {
      const newRecord: WeightRecord = {
        openid: userInfo.value.openid,
        date: today,
        weight,
        note,
        createdAt: getToday(),
        updatedAt: getToday(),
      }
      const id = await addRecord('weight_records', newRecord)
      records.value.push({ ...newRecord, _id: id })
    }
  }

  /** 图表数据（日期 + 体重） */
  const chartData = computed(() => {
    const sorted = [...records.value].sort((a, b) => a.date.localeCompare(b.date))
    return {
      dates: sorted.map((r) => r.date.slice(5)),
      weights: sorted.map((r) => r.weight),
    }
  })

  return {
    records,
    loading,
    todayRecord,
    latestWeight,
    currentBMI,
    bmiLevel,
    estimatedBodyFat,
    chartData,
    loadRecords,
    saveWeight,
  }
}
