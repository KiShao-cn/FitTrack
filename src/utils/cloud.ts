/**
 * 微信云开发数据库工具封装
 * 统一封装增删改查，简化业务层调用
 */

/** 获取云数据库实例 */
function getDB() {
  return wx.cloud.database()
}

/** 获取当前用户 openid（通过云函数） */
export async function getOpenid(): Promise<string> {
  try {
    const cached = uni.getStorageSync('fittrack_openid')
    if (cached) return cached

    const res = await wx.cloud.callFunction({ name: 'login' })
    const openid = (res.result as any).openid as string
    uni.setStorageSync('fittrack_openid', openid)
    return openid
  } catch (e) {
    console.error('获取 openid 失败', e)
    throw e
  }
}

/** 通用：添加一条记录 */
export async function addRecord<T extends Record<string, any>>(
  collection: string,
  data: T
): Promise<string> {
  const db = getDB()
  const res = await db.collection(collection).add({ data })
  return res._id as string
}

/** 通用：按条件查询记录 */
export async function queryRecords<T>(
  collection: string,
  where: Record<string, any>,
  orderBy?: { field: string; direction: 'asc' | 'desc' },
  limit = 100
): Promise<T[]> {
  const db = getDB()
  let query = db.collection(collection).where(where)
  if (orderBy) {
    query = query.orderBy(orderBy.field, orderBy.direction)
  }
  const res = await query.limit(limit).get()
  return res.data as T[]
}

/** 通用：更新记录 */
export async function updateRecord(
  collection: string,
  id: string,
  data: Record<string, any>
): Promise<void> {
  const db = getDB()
  await db.collection(collection).doc(id).update({ data })
}

/** 通用：删除记录 */
export async function deleteRecord(
  collection: string,
  id: string
): Promise<void> {
  const db = getDB()
  await db.collection(collection).doc(id).remove()
}

/** 通用：查询单条记录 */
export async function getRecord<T>(
  collection: string,
  id: string
): Promise<T | null> {
  try {
    const db = getDB()
    const res = await db.collection(collection).doc(id).get()
    return res.data as T
  } catch {
    return null
  }
}

/** 按日期范围查询 */
export async function queryByDateRange<T>(
  collection: string,
  openid: string,
  startDate: string,
  endDate: string,
  limit = 1000
): Promise<T[]> {
  const db = getDB()
  const _ = db.command
  const res = await db.collection(collection)
    .where({
      openid,
      date: _.gte(startDate).and(_.lte(endDate)),
    })
    .orderBy('date', 'asc')
    .limit(limit)
    .get()
  return res.data as T[]
}

/** 初始化云开发 */
export function initCloud() {
  if (!wx.cloud) {
    console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    return
  }
  wx.cloud.init({
    traceUser: true,
  })
}

/** 请求订阅消息 */
export async function requestSubscribeMessage(tmplId: string): Promise<boolean> {
  try {
    const res = await uni.requestSubscribeMessage({
      tmplIds: [tmplId],
    })
    return res[tmplId] === 'accept'
  } catch {
    return false
  }
}
