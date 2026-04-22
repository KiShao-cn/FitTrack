// 云函数：生成 FitSBIT 分享页小程序码（无限制码），供海报绘制
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event) => {
  const envVersion = event?.envVersion === 'release' || event?.envVersion === 'trial'
    ? event.envVersion
    : 'develop'
  try {
    const resp = await cloud.openapi.wxacode.getUnlimited({
      scene: 'from=poster',
      page: 'pages/fitsbit/fitsbit',
      width: 280,
      checkPath: false,
      envVersion,
    })
    const buf = resp.buffer
    if (!buf || !buf.length) {
      return { ok: false, base64: '', errMsg: 'empty buffer' }
    }
    return { ok: true, base64: buf.toString('base64'), errMsg: '' }
  } catch (e) {
    console.error('fitsbitPosterQr', e)
    return { ok: false, base64: '', errMsg: String(e?.message || e) }
  }
}
