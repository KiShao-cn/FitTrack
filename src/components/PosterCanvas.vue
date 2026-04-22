<template>
  <view class="poster-root" v-if="visible">
    <view class="poster-mask" @tap="emit('close')" @touchmove.stop.prevent="noopTouch" />
    <view class="poster-panel" @tap.stop>
      <canvas
        id="fittrack-poster-canvas"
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
import type { DailySummary } from '@/types'

const props = defineProps<{
  visible: boolean
  summary: DailySummary | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

/** 必须在 setup 同步获取；在 setTimeout 里再取会为 null，导致 selector 查不到 canvas */
const instance = getCurrentInstance()

/** 使用 px 固定布局尺寸，避免 rpx 换算为 0 导致 2d canvas 无法绘制 */
const canvasCssW = 300
const canvasCssH = 450

/** 缓存 2d canvas 节点，供导出与重绘 */
let canvasNode: any = null
let logicalW = 0
let logicalH = 0
let dpr = 1

function noopTouch() {
  /* 阻止背后页面滚动 */
}

watch(
  () => [props.visible, props.summary] as const,
  ([vis]) => {
    if (vis && props.summary) {
      nextTick(() => {
        setTimeout(() => drawPoster(0), 80)
      })
    } else {
      canvasNode = null
    }
  }
)

function drawPoster(retry: number) {
  const proxy = instance?.proxy
  if (!proxy || !props.summary) return

  uni.createSelectorQuery()
    .in(proxy)
    .select('#fittrack-poster-canvas')
    .fields({ node: true, size: true })
    .exec((res: unknown) => {
      const arr = res as { node?: any; width?: number; height?: number }[]
      const el = arr?.[0]
      if (!el?.node) {
        if (retry < 20) setTimeout(() => drawPoster(retry + 1), 100)
        return
      }

      // 布局未就绪时用设计像素兜底，避免宽高为 0 无法绘制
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

      const s = props.summary!

      const bg = ctx.createLinearGradient(0, 0, 0, h)
      bg.addColorStop(0, '#4F46E5')
      bg.addColorStop(0.45, '#7C3AED')
      bg.addColorStop(1, '#1E1B4B')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, w, h)

      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 22px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('FitTrack 今日打卡', w / 2, 44)

      ctx.font = '13px sans-serif'
      ctx.fillStyle = 'rgba(255,255,255,0.75)'
      ctx.fillText(s.date, w / 2, 68)

      const cardY = 88
      ctx.fillStyle = 'rgba(255,255,255,0.18)'
      roundRectPath(ctx, 16, cardY, w - 32, 240, 10)
      ctx.fill()

      ctx.textAlign = 'left'
      const items = [
        { label: '体重', value: s.weight != null ? `${s.weight} kg` : '未记录' },
        { label: '训练组数', value: `${s.totalSets} 组` },
        { label: '训练量', value: `${s.totalVolume} kg` },
        { label: '摄入热量', value: `${s.totalCalories} kcal` },
        { label: '蛋白质', value: `${s.totalProtein} g` },
      ]

      items.forEach((item, idx) => {
        const y = cardY + 40 + idx * 42
        ctx.font = '12px sans-serif'
        ctx.fillStyle = 'rgba(255,255,255,0.72)'
        ctx.textAlign = 'left'
        ctx.fillText(item.label, 36, y)
        ctx.font = 'bold 15px sans-serif'
        ctx.fillStyle = '#FFFFFF'
        ctx.textAlign = 'right'
        ctx.fillText(item.value, w - 36, y)
      })

      ctx.textAlign = 'center'
      ctx.fillStyle = 'rgba(255,255,255,0.55)'
      ctx.font = '11px sans-serif'
      ctx.fillText('坚持记录，遇见更好的自己', w / 2, h - 22)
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
    drawPoster(0)
    return
  }

  uni.canvasToTempFilePath(
    {
      canvas: canvasNode,
      fileType: 'png',
      quality: 1,
      success: (res) => {
        saveToAlbum(res.tempFilePath)
      },
      fail: (err) => {
        console.error('canvasToTempFilePath', err)
        uni.showToast({ title: '生成图片失败', icon: 'none' })
      },
    },
    proxy as any
  )
}

function saveToAlbum(tempPath: string) {
  uni.saveImageToPhotosAlbum({
    filePath: tempPath,
    success: () => {
      uni.showToast({ title: '已保存到相册', icon: 'success' })
    },
    fail: (err: { errMsg?: string }) => {
      const msg = err?.errMsg || ''
      if (msg.includes('auth deny') || msg.includes('authorize') || msg.includes('permission')) {
        uni.showModal({
          title: '需要相册权限',
          content: '保存海报需要授权「保存到相册」，请在设置中开启后重试。',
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
}
</script>

<style lang="scss" scoped>
.poster-root {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2000;
}
.poster-mask {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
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
  box-shadow: 0 16rpx 48rpx rgba(0, 0, 0, 0.35);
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
  background: #4f46e5;
  color: #ffffff;
}
.btn-close {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}
.btn-hover {
  opacity: 0.88;
}
</style>
