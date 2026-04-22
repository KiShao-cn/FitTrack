import { watch, type WatchStopHandle } from 'vue'
import { useUser } from './useUser'

/**
 * 等用户 openid 就绪后再拉取云数据，避免首页/记录页 onShow 早于 App 内 login 完成导致永远不加载
 */
export function onUserReady(callback: () => void): WatchStopHandle {
  const { userInfo } = useUser()
  return watch(
    () => userInfo.value?.openid,
    (openid) => {
      if (openid) callback()
    },
    { immediate: true }
  )
}
