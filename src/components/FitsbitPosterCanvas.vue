<template>
  <view class="poster-root" v-if="visible">
    <view class="poster-mask" @tap="emit('close')" @touchmove.stop.prevent="noopTouch" />
    <view class="poster-panel" @tap.stop>
      <canvas
        id="fitsbit-poster-canvas"
        type="2d"
        class="poster-canvas"
        :style="{ width: canvasCssW + 'px', height: canvasCssH + 'px' }"
      />
      <view class="poster-actions">
        <view class="btn-save" hover-class="btn-hover" @tap.stop="savePoster">保存到相册</view>
        <view class="btn-close" hover-class="btn-hover" @tap.stop="emit('close')">关闭</view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { watch, nextTick, getCurrentInstance } from 'vue'
import { getFitsbitPosterTheme, buildFitsbitDimensionBars } from '@/utils/fitsbit-poster-theme'

const props = defineProps<{
  visible: boolean
  /** 人格大标题 */
  titleLine: string
  /** 四字母码 */
  typeCode: string
  /** 一句话标签 */
  tagline: string
  /** 数据匹配度 */
  matchPercent: number
  /** 四维得分，用于绘制 MBTI 式倾向条 */
  scores: [number, number, number, number]
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const instance = getCurrentInstance()
const canvasCssW = 320
/** 与 MBTI 报告卡信息量匹配，略增高以容纳维度条 + 小程序码 */
const canvasCssH = 620

let canvasNode: any = null
let logicalW = 0
let logicalH = 0
let dpr = 1
let qrPath: string | null = null

function noopTouch() {}

/** 拉取小程序码（失败则海报内显示占位提示） */
async function fetchQrBase64(): Promise<string> {
  try {
    const res = await wx.cloud.callFunction({
      name: 'fitsbitPosterQr',
      data: {
        // 正式上架后可在小程序内改为 release
        envVersion: 'develop',
      },
    })
    const r = res.result as { ok?: boolean; base64?: string }
    if (r?.ok && r.base64) return r.base64
  } catch (e) {
    console.error('fitsbitPosterQr', e)
  }
  return ''
}

function writeQrToLocal(base64: string): Promise<string | null> {
  return new Promise((resolve) => {
    if (!base64) {
      resolve(null)
      return
    }
    try {
      const wxEnv = (typeof wx !== 'undefined' ? (wx as any).env : null) as { USER_DATA_PATH?: string } | null
      const base = wxEnv?.USER_DATA_PATH
      if (!base) {
        resolve(null)
        return
      }
      const fs = uni.getFileSystemManager()
      const path = `${base}/fitsbit_qr_${Date.now()}.png`
      fs.writeFile({
        filePath: path,
        data: base64,
        encoding: 'base64',
        success: () => resolve(path),
        fail: () => resolve(null),
      })
    } catch {
      resolve(null)
    }
  })
}

watch(
  () => [props.visible, props.titleLine, props.typeCode, props.matchPercent, props.scores] as const,
  ([vis]) => {
    if (vis) {
      qrPath = null
      nextTick(() => {
        void prepareAndDraw()
      })
    } else {
      canvasNode = null
    }
  }
)

async function prepareAndDraw() {
  const b64 = await fetchQrBase64()
  qrPath = await writeQrToLocal(b64)
  setTimeout(() => drawPoster(0), 60)
}

/** 与页面内 FitsbitPersonalityPoster 一致的 MBTI/SBIT 风布局（不含小程序码） */
function paintFitsbitMbtiLayout(
  ctx: any,
  w: number,
  h: number,
  typeCode: string,
  titleLine: string,
  tagline: string,
  matchPercent: number,
  scores: [number, number, number, number]
): number {
  const t = getFitsbitPosterTheme(typeCode)
  const bg = ctx.createLinearGradient(0, 0, w, h)
  bg.addColorStop(0, t.gradStart)
  bg.addColorStop(0.48, t.gradMid)
  bg.addColorStop(1, t.gradEnd)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = t.accent
  ctx.fillRect(10, 14, 5, h - 28)

  ctx.fillStyle = 'rgba(255,255,255,0.1)'
  roundRectPath(ctx, 20, 14, w - 28, h - 28, 14)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = 1
  ctx.stroke()

  let y = 36
  ctx.textAlign = 'left'
  ctx.fillStyle = t.ink
  ctx.font = 'bold 17px sans-serif'
  ctx.fillText('FitSBIT', 32, y)
  y += 20
  ctx.fillStyle = t.soft
  ctx.font = '9px sans-serif'
  ctx.fillText('PERSONALITY REPORT · 健身人格', 32, y)
  y += 28

  const letters = (typeCode || '????').toUpperCase().slice(0, 4).split('')
  const gap = 6
  const cellW = (w - 64 - gap * 3) / 4
  const cellH = 50
  letters.forEach((ch, i) => {
    const x = 32 + i * (cellW + gap)
    ctx.fillStyle = 'rgba(0,0,0,0.22)'
    roundRectPath(ctx, x, y, cellW, cellH, 10)
    ctx.fill()
    ctx.strokeStyle = t.accent
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.fillStyle = t.ink
    ctx.font = 'bold 34px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(ch, x + cellW / 2, y + 35)
  })
  ctx.textAlign = 'center'
  y += cellH + 16
  ctx.fillStyle = t.soft
  ctx.font = 'bold 10px sans-serif'
  ctx.fillText(`${typeCode} · TYPE CODE`, w / 2, y)
  y += 22
  ctx.fillStyle = t.ink
  ctx.font = 'bold 15px sans-serif'
  drawClampLines(ctx, titleLine, w / 2, y, w - 40, 18, 2)
  y += 44
  ctx.font = '11px sans-serif'
  ctx.fillStyle = t.soft
  drawClampLines(ctx, tagline, w / 2, y, w - 36, 14, 2)
  y += 40

  ctx.textAlign = 'left'
  ctx.fillStyle = t.accent
  ctx.font = 'bold 9px sans-serif'
  ctx.fillText('DIMENSIONS 维度倾向', 32, y)
  y += 16

  const bars = buildFitsbitDimensionBars(scores)
  bars.forEach((row) => {
    ctx.font = '8px sans-serif'
    ctx.fillStyle = t.soft
    ctx.textAlign = 'right'
    ctx.fillText(row.left, 70, y + 8)
    const tx = 78
    const tw = w - 156
    ctx.fillStyle = 'rgba(0,0,0,0.28)'
    roundRectPath(ctx, tx, y, tw, 10, 5)
    ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.35)'
    ctx.fillRect(tx + tw / 2 - 1, y, 2, 10)
    const fillW = Math.max(4, (tw * row.leanLeftPct) / 100)
    ctx.fillStyle = t.accent
    roundRectPath(ctx, tx, y, fillW, 10, 5)
    ctx.fill()
    ctx.textAlign = 'left'
    ctx.fillStyle = t.soft
    ctx.fillText(row.right, tx + tw + 8, y + 8)
    y += 20
  })

  y += 6
  ctx.textAlign = 'center'
  ctx.setLineDash([4, 3])
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'
  ctx.lineWidth = 1
  roundRectPath(ctx, 28, y, w - 56, 50, 10)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = t.soft
  ctx.font = '9px sans-serif'
  ctx.fillText('DATA FIT 数据契合', w / 2, y + 18)
  ctx.fillStyle = t.accent
  ctx.font = 'bold 28px sans-serif'
  ctx.fillText(`${matchPercent}%`, w / 2, y + 42)

  return y + 58
}

function drawPoster(retry: number) {
  const proxy = instance?.proxy
  if (!proxy) return

  uni.createSelectorQuery()
    .in(proxy)
    .select('#fitsbit-poster-canvas')
    .fields({ node: true, size: true })
    .exec((res: unknown) => {
      const arr = res as { node?: any; width?: number; height?: number }[]
      const el = arr?.[0]
      if (!el?.node) {
        if (retry < 25) setTimeout(() => drawPoster(retry + 1), 100)
        return
      }

      const w = el.width > 1 ? el.width : canvasCssW
      const h = el.height > 1 ? el.height : canvasCssH
      const canvas = el.node
      canvasNode = canvas
      logicalW = w
      logicalH = h
      dpr = Math.max(1, Math.min(3, uni.getSystemInfoSync().pixelRatio || 2))

      const ctx = canvas.getContext('2d') as any
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.scale(dpr, dpr)

      const qrStartY = paintFitsbitMbtiLayout(
        ctx,
        w,
        h,
        props.typeCode,
        props.titleLine,
        props.tagline,
        props.matchPercent,
        props.scores
      )

      const qrSize = 118
      const qx = (w - qrSize) / 2
      const qy = Math.min(h - qrSize - 52, Math.max(qrStartY, 360))

      const finishQr = () => {
        ctx.textAlign = 'center'
        ctx.fillStyle = 'rgba(255,255,255,0.65)'
        ctx.font = '11px sans-serif'
        ctx.fillText('扫码测一测你的健身人格', w / 2, h - 36)
        ctx.fillText('FitTrack', w / 2, h - 18)
      }

      if (qrPath) {
        const img = canvas.createImage()
        img.onload = () => {
          ctx.fillStyle = '#FFFFFF'
          roundRectPath(ctx, qx - 6, qy - 6, qrSize + 12, qrSize + 12, 12)
          ctx.fill()
          ctx.drawImage(img, qx, qy, qrSize, qrSize)
          finishQr()
        }
        img.onerror = () => {
          drawQrPlaceholder(ctx, qx, qy, qrSize)
          finishQr()
        }
        img.src = qrPath
      } else {
        drawQrPlaceholder(ctx, qx, qy, qrSize)
        finishQr()
      }
    })
}

function drawQrPlaceholder(ctx: any, qx: number, qy: number, qrSize: number) {
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'
  ctx.setLineDash([6, 4])
  ctx.lineWidth = 2
  ctx.strokeRect(qx, qy, qrSize, qrSize)
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.font = '12px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('小程序码生成失败时', qx + qrSize / 2, qy + qrSize / 2 - 8)
  ctx.fillText('可右上角分享本页', qx + qrSize / 2, qy + qrSize / 2 + 12)
}

/** 居中多行：按宽度换行，最后一行超出则省略号 */
function drawClampLines(
  ctx: any,
  text: string,
  cx: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const lines: string[] = []
  let cur = ''
  for (let i = 0; i < text.length; i++) {
    const test = cur + text[i]
    if (ctx.measureText(test).width <= maxWidth) {
      cur = test
    } else {
      if (cur) lines.push(cur)
      cur = text[i]
      if (lines.length === maxLines - 1) {
        let rest = text.slice(i)
        while (rest.length > 1 && ctx.measureText(`${rest}…`).width > maxWidth) {
          rest = rest.slice(0, -1)
        }
        lines.push(`${rest}…`)
        cur = ''
        break
      }
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur)
  ctx.textAlign = 'center'
  lines.slice(0, maxLines).forEach((ln, idx) => {
    ctx.fillText(ln, cx, startY + idx * lineHeight)
  })
}

function roundRectPath(
  ctx: any,
  x: number,
  y: number,
  width: number,
  height: number,
  r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + width - r, y)
  ctx.quadraticCurveTo(x + width, y, x + width, y + r)
  ctx.lineTo(x + width, y + height - r)
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height)
  ctx.lineTo(x + r, y + height)
  ctx.quadraticCurveTo(x, y + height, x, y + height - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

function savePoster() {
  const proxy = instance?.proxy
  if (!canvasNode || !proxy) {
    uni.showToast({ title: '海报绘制中，请稍后再试', icon: 'none' })
    void prepareAndDraw()
    return
  }
  uni.canvasToTempFilePath(
    {
      canvas: canvasNode,
      fileType: 'png',
      quality: 1,
      success: (res) => {
        uni.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => uni.showToast({ title: '已保存到相册', icon: 'success' }),
          fail: (err: { errMsg?: string }) => {
            const msg = err?.errMsg || ''
            if (msg.includes('auth') || msg.includes('deny')) {
              uni.showModal({
                title: '需要相册权限',
                content: '请在设置中允许保存到相册后重试。',
                confirmText: '去设置',
                success: (r) => {
                  if (r.confirm) uni.openSetting({})
                },
              })
            } else {
              uni.showToast({ title: '保存失败', icon: 'none' })
            }
          },
        })
      },
      fail: () => uni.showToast({ title: '导出图片失败', icon: 'none' }),
    },
    proxy as any
  )
}
</script>

<style lang="scss" scoped>
.poster-root {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2100;
}
.poster-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.72);
}
.poster-panel {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.poster-canvas {
  display: block;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.4);
}
.poster-actions {
  display: flex;
  gap: 24rpx;
  margin-top: 28rpx;
}
.btn-save,
.btn-close {
  padding: 16rpx 40rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: 600;
}
.btn-save {
  background: #f59e0b;
  color: #0f172a;
}
.btn-close {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}
.btn-hover {
  opacity: 0.88;
}
</style>
