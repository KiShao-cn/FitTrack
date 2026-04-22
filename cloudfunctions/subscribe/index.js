// 云函数：subscribe - 发送订阅消息（每天 20:00 提醒记录）
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event) => {
  const { openid, templateId } = event

  try {
    const now = new Date()
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

    const res = await cloud.openapi.subscribeMessage.send({
      touser: openid,
      templateId: templateId,
      data: {
        thing1: { value: '今日健身记录提醒' },
        time2: { value: `${dateStr} 20:00` },
        thing3: { value: '别忘了记录今天的体重、训练和饮食数据哦！' },
      },
      miniprogramState: 'formal',
      page: 'pages/record/record',
    })

    return { code: 0, result: res }
  } catch (e) {
    return { code: -1, message: e.message }
  }
}
