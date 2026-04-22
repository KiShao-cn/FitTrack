import { ref, computed } from 'vue'
import type { DietRecord, FoodItem, DateRange } from '@/types'
import { addRecord, deleteRecord, queryByDateRange } from '@/utils/cloud'
import { getToday, getRecentDates, calcDailyNutrition } from '@/utils/calculations'
import { useUser } from './useUser'

const records = ref<DietRecord[]>([])
const loading = ref(false)

export function useDiet() {
  const { userInfo } = useUser()

  /** 加载饮食记录 */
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
      records.value = await queryByDateRange<DietRecord>(
        'diet_records',
        userInfo.value.openid,
        startDate,
        getToday()
      )
    } catch (e) {
      console.error('加载饮食记录失败', e)
    } finally {
      loading.value = false
    }
  }

  /** 今日饮食记录 */
  const todayRecords = computed(() => {
    const today = getToday()
    return records.value.filter((r) => r.date === today)
  })

  /** 今日营养汇总 */
  const todayNutrition = computed(() => {
    return calcDailyNutrition(todayRecords.value)
  })

  /** 添加饮食记录 */
  async function addDietRecord(
    mealType: DietRecord['mealType'],
    foods: FoodItem[],
    note?: string
  ) {
    if (!userInfo.value) return
    const newRecord: DietRecord = {
      openid: userInfo.value.openid,
      date: getToday(),
      mealType,
      foods,
      note,
      createdAt: getToday(),
      updatedAt: getToday(),
    }
    const id = await addRecord('diet_records', newRecord)
    records.value.push({ ...newRecord, _id: id })
  }

  /** 删除饮食记录 */
  async function removeDietRecord(id: string) {
    await deleteRecord('diet_records', id)
    records.value = records.value.filter((r) => r._id !== id)
  }

  /** 宏营养素饼图数据 */
  const macroPieData = computed(() => {
    const n = todayNutrition.value
    return [
      { name: '蛋白质', value: n.protein },
      { name: '碳水', value: n.carbs },
      { name: '脂肪', value: n.fat },
    ]
  })

  /** 餐次分类名称映射 */
  const mealTypeLabels: Record<DietRecord['mealType'], string> = {
    breakfast: '早餐',
    lunch: '午餐',
    dinner: '晚餐',
    snack: '加餐',
  }

  return {
    records,
    loading,
    todayRecords,
    todayNutrition,
    macroPieData,
    mealTypeLabels,
    loadRecords,
    addDietRecord,
    removeDietRecord,
  }
}
