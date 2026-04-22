import { ref, computed } from 'vue'
import type { UserInfo } from '@/types'
import { getOpenid, addRecord, queryRecords, updateRecord } from '@/utils/cloud'
import { getToday } from '@/utils/calculations'

const userInfo = ref<UserInfo | null>(null)
const loading = ref(false)
const isLoggedIn = computed(() => !!userInfo.value)

/** 用户状态管理 */
export function useUser() {

  /** 初始化登录（获取 openid，加载或创建用户资料） */
  async function login() {
    if (loading.value) return
    loading.value = true
    try {
      const openid = await getOpenid()
      const records = await queryRecords<UserInfo>('users', { openid })
      if (records.length > 0) {
        userInfo.value = records[0]
      } else {
        const newUser: UserInfo = {
          openid,
          nickname: '健身达人',
          avatar: '',
          gender: 1,
          height: 170,
          birthday: '1995-01-01',
          createdAt: getToday(),
          updatedAt: getToday(),
        }
        const id = await addRecord('users', newUser)
        userInfo.value = { ...newUser, _id: id }
      }
    } catch (e) {
      console.error('登录失败', e)
      // 离线模式：使用本地缓存
      const cached = uni.getStorageSync('fittrack_user')
      if (cached) userInfo.value = JSON.parse(cached)
    } finally {
      loading.value = false
    }
  }

  /** 更新用户信息（无云文档 _id 时仍写入本地缓存，避免「保存无效」） */
  async function updateUserInfo(data: Partial<UserInfo>) {
    if (!userInfo.value) return
    const updated = { ...data, updatedAt: getToday() }
    try {
      if (userInfo.value._id) {
        await updateRecord('users', userInfo.value._id, updated)
      }
      userInfo.value = { ...userInfo.value, ...updated }
      uni.setStorageSync('fittrack_user', JSON.stringify(userInfo.value))
    } catch (e) {
      console.error('更新用户信息失败', e)
      throw e
    }
  }

  /** 获取用户年龄 */
  const age = computed(() => {
    if (!userInfo.value?.birthday) return 25
    const birth = new Date(userInfo.value.birthday)
    const now = new Date()
    let a = now.getFullYear() - birth.getFullYear()
    const m = now.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) a--
    return a
  })

  return {
    userInfo,
    loading,
    isLoggedIn,
    age,
    login,
    updateUserInfo,
  }
}
