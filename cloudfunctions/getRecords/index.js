// 云函数：getRecords - 批量获取用户记录（突破小程序端 20 条限制）
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { collection, startDate, endDate, limit = 1000 } = event

  try {
    const where = { openid }
    if (startDate && endDate) {
      where.date = _.gte(startDate).and(_.lte(endDate))
    }

    const countRes = await db.collection(collection).where(where).count()
    const total = countRes.total

    // 分批拉取（每次最多 100 条）
    const batchSize = 100
    const tasks = []
    for (let i = 0; i < total; i += batchSize) {
      tasks.push(
        db.collection(collection)
          .where(where)
          .orderBy('date', 'desc')
          .skip(i)
          .limit(batchSize)
          .get()
      )
    }

    const results = await Promise.all(tasks)
    const data = results.reduce((acc, cur) => acc.concat(cur.data), [])

    return { code: 0, data: data.slice(0, limit) }
  } catch (e) {
    return { code: -1, message: e.message }
  }
}
