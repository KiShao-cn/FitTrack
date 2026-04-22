import { ref } from 'vue'
import type { UserFitsbitResult } from '@/types'
import { addRecord, queryRecords } from '@/utils/cloud'
import { getToday } from '@/utils/calculations'
import { useUser } from './useUser'

const saving = ref(false)

/** FitSBIT 云存储与最近一次结果 */
export function useFitsbit() {
  const { userInfo } = useUser()

  async function saveResult(payload: Omit<UserFitsbitResult, '_id' | 'openid' | 'createdAt' | 'updatedAt'>) {
    if (!userInfo.value?.openid) return
    saving.value = true
    try {
      const now = getToday()
      await addRecord<UserFitsbitResult>('user_fitsbit_results', {
        openid: userInfo.value.openid,
        typeCode: payload.typeCode,
        scores: payload.scores,
        choices: payload.choices,
        matchPercent: payload.matchPercent,
        createdAt: now,
        updatedAt: now,
      })
    } catch (e) {
      console.error('保存 FitSBIT 结果失败', e)
      throw e
    } finally {
      saving.value = false
    }
  }

  async function fetchLatest(): Promise<UserFitsbitResult | null> {
    if (!userInfo.value?.openid) return null
    try {
      const list = await queryRecords<UserFitsbitResult>(
        'user_fitsbit_results',
        { openid: userInfo.value.openid },
        { field: 'createdAt', direction: 'desc' },
        1
      )
      return list[0] || null
    } catch (e) {
      console.error('读取 FitSBIT 结果失败', e)
      return null
    }
  }

  return { saving, saveResult, fetchLatest }
}
