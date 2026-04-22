<template>
  <!-- 通用图表组件，基于 canvas 2d 手动绘制，兼容微信小程序 -->
  <view class="ft-chart" :style="{ height: height + 'rpx' }">
    <canvas
      :canvas-id="canvasId"
      :id="canvasId"
      type="2d"
      class="chart-canvas"
      :style="{ width: '100%', height: height + 'rpx' }"
    />
  </view>
</template>

<script setup lang="ts">
import { onMounted, watch, nextTick, getCurrentInstance } from 'vue'

// 在 setup 同步阶段保存实例，异步 setTimeout 里 getCurrentInstance() 常为 null，会导致选不中 canvas
const chartInstance = getCurrentInstance()

type ChartType = 'line' | 'bar' | 'pie'

interface ChartProps {
  canvasId: string
  type?: ChartType
  labels?: string[]
  data?: number[]
  pieData?: { name: string; value: number }[]
  height?: number
  color?: string
  colors?: string[]
  showValues?: boolean
}

const props = withDefaults(defineProps<ChartProps>(), {
  type: 'line',
  labels: () => [],
  data: () => [],
  pieData: () => [],
  height: 400,
  color: '#4F46E5',
  colors: () => ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'],
  showValues: true,
})

let canvasCtx: any = null
let canvasWidth = 0
let canvasHeight = 0

onMounted(() => {
  nextTick(() => {
    setTimeout(() => drawChart(), 300)
  })
})

watch(
  () => [props.data, props.pieData, props.labels],
  () => {
    setTimeout(() => drawChart(), 100)
  },
  { deep: true }
)

function drawChart() {
  const vm = chartInstance?.proxy
  const query = vm ? uni.createSelectorQuery().in(vm) : uni.createSelectorQuery()
  query.select(`#${props.canvasId}`)
    .fields({ node: true, size: true })
    .exec((res: any) => {
      if (!res?.[0]?.node) return
      const canvas = res[0].node
      const ctx = canvas.getContext('2d')
      const dpr = uni.getSystemInfoSync().pixelRatio
      canvas.width = res[0].width * dpr
      canvas.height = res[0].height * dpr
      ctx.scale(dpr, dpr)
      canvasWidth = res[0].width
      canvasHeight = res[0].height
      canvasCtx = ctx

      ctx.clearRect(0, 0, canvasWidth, canvasHeight)

      if (props.type === 'line') drawLine(ctx)
      else if (props.type === 'bar') drawBar(ctx)
      else if (props.type === 'pie') drawPie(ctx)
    })
}

function drawLine(ctx: any) {
  const data = props.data
  if (data.length === 0) return
  const padding = { top: 30, bottom: 40, left: 45, right: 20 }
  const w = canvasWidth - padding.left - padding.right
  const h = canvasHeight - padding.top - padding.bottom

  const minVal = Math.min(...data) - 1
  const maxVal = Math.max(...data) + 1
  const range = maxVal - minVal || 1

  // 绘制网格线
  ctx.strokeStyle = '#E5E7EB'
  ctx.lineWidth = 0.5
  for (let i = 0; i <= 4; i++) {
    const y = padding.top + (h / 4) * i
    ctx.beginPath()
    ctx.moveTo(padding.left, y)
    ctx.lineTo(canvasWidth - padding.right, y)
    ctx.stroke()

    // 刻度值
    ctx.fillStyle = '#9CA3AF'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'right'
    const val = maxVal - (range / 4) * i
    ctx.fillText(val.toFixed(1), padding.left - 5, y + 4)
  }

  // 绘制折线
  ctx.strokeStyle = props.color
  ctx.lineWidth = 2.5
  ctx.lineJoin = 'round'
  ctx.beginPath()
  const stepX = data.length > 1 ? w / (data.length - 1) : w / 2
  data.forEach((val, idx) => {
    const x = padding.left + stepX * idx
    const y = padding.top + h - ((val - minVal) / range) * h
    if (idx === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.stroke()

  // 绘制渐变区域
  const gradient = ctx.createLinearGradient(0, padding.top, 0, canvasHeight - padding.bottom)
  gradient.addColorStop(0, props.color + '30')
  gradient.addColorStop(1, props.color + '05')
  ctx.fillStyle = gradient
  ctx.beginPath()
  data.forEach((val, idx) => {
    const x = padding.left + stepX * idx
    const y = padding.top + h - ((val - minVal) / range) * h
    if (idx === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.lineTo(padding.left + stepX * (data.length - 1), canvasHeight - padding.bottom)
  ctx.lineTo(padding.left, canvasHeight - padding.bottom)
  ctx.closePath()
  ctx.fill()

  // 绘制点
  data.forEach((val, idx) => {
    const x = padding.left + stepX * idx
    const y = padding.top + h - ((val - minVal) / range) * h
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(x, y, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = props.color
    ctx.lineWidth = 2
    ctx.stroke()
  })

  // 绘制 X 轴标签
  ctx.fillStyle = '#9CA3AF'
  ctx.font = '10px sans-serif'
  ctx.textAlign = 'center'
  props.labels.forEach((label, idx) => {
    const x = padding.left + stepX * idx
    ctx.fillText(label, x, canvasHeight - 10)
  })
}

function drawBar(ctx: any) {
  const data = props.data
  if (data.length === 0) return
  const padding = { top: 20, bottom: 40, left: 10, right: 10 }
  const w = canvasWidth - padding.left - padding.right
  const h = canvasHeight - padding.top - padding.bottom
  const maxVal = Math.max(...data) || 1

  const barWidth = Math.min(w / data.length * 0.6, 40)
  const gap = (w - barWidth * data.length) / (data.length + 1)

  data.forEach((val, idx) => {
    const x = padding.left + gap * (idx + 1) + barWidth * idx
    const barH = (val / maxVal) * h
    const y = padding.top + h - barH

    // 渐变柱子
    const gradient = ctx.createLinearGradient(x, y, x, padding.top + h)
    gradient.addColorStop(0, props.color)
    gradient.addColorStop(1, props.color + '60')
    ctx.fillStyle = gradient

    // 圆角矩形
    const r = 4
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.lineTo(x + barWidth - r, y)
    ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r)
    ctx.lineTo(x + barWidth, padding.top + h)
    ctx.lineTo(x, padding.top + h)
    ctx.lineTo(x, y + r)
    ctx.quadraticCurveTo(x, y, x + r, y)
    ctx.fill()

    // 数值
    if (props.showValues && val > 0) {
      ctx.fillStyle = '#6B7280'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(String(val), x + barWidth / 2, y - 5)
    }

    // X轴标签
    if (props.labels[idx]) {
      ctx.fillStyle = '#9CA3AF'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(props.labels[idx], x + barWidth / 2, canvasHeight - 10)
    }
  })
}

function drawPie(ctx: any) {
  const data = props.pieData
  const cx = canvasWidth / 2
  const cy = canvasHeight / 2 - 10

  if (data.length === 0) {
    ctx.fillStyle = '#9CA3AF'
    ctx.font = '13px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('暂无营养数据', cx, cy)
    return
  }

  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) {
    ctx.fillStyle = '#E5E7EB'
    ctx.beginPath()
    ctx.arc(cx, cy, Math.min(cx, cy) - 40, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#9CA3AF'
    ctx.font = '12px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('今日暂无摄入', cx, cy + 4)
    return
  }

  const radius = Math.min(cx, cy) - 30
  const innerRadius = radius * 0.55

  let startAngle = -Math.PI / 2
  const colors = props.colors

  data.forEach((item, idx) => {
    const sliceAngle = (item.value / total) * Math.PI * 2
    const endAngle = startAngle + sliceAngle

    ctx.fillStyle = colors[idx % colors.length]
    ctx.beginPath()
    ctx.arc(cx, cy, radius, startAngle, endAngle)
    ctx.arc(cx, cy, innerRadius, endAngle, startAngle, true)
    ctx.closePath()
    ctx.fill()

    // 标签
    const midAngle = startAngle + sliceAngle / 2
    const labelR = radius + 18
    const lx = cx + Math.cos(midAngle) * labelR
    const ly = cy + Math.sin(midAngle) * labelR
    ctx.fillStyle = '#6B7280'
    ctx.font = '10px sans-serif'
    ctx.textAlign = 'center'
    const pct = ((item.value / total) * 100).toFixed(0) + '%'
    ctx.fillText(`${item.name} ${pct}`, lx, ly)

    startAngle = endAngle
  })

  // 中心文字
  ctx.fillStyle = '#1F2937'
  ctx.font = 'bold 14px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(`${total.toFixed(0)}`, cx, cy - 2)
  ctx.fillStyle = '#9CA3AF'
  ctx.font = '10px sans-serif'
  ctx.fillText('总克数', cx, cy + 14)
}
</script>

<style lang="scss" scoped>
.ft-chart {
  width: 100%;
  position: relative;
}
.chart-canvas {
  width: 100%;
}
</style>
