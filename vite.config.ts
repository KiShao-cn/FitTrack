import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import { resolve } from 'path'
import { existsSync, cpSync, readFileSync, writeFileSync } from 'fs'
import type { Plugin } from 'vite'

/** 记录最近一次微信小程序输出目录 */
let lastMpWeixinOutDir = ''

/** 合并 app.json：代码质量 / 上传要求开启组件按需注入 */
function patchAppJsonLazyLoading(outDir: string) {
  const appJsonPath = resolve(outDir, 'app.json')
  if (!existsSync(appJsonPath)) return
  try {
    const raw = readFileSync(appJsonPath, 'utf-8')
    const app = JSON.parse(raw) as Record<string, unknown>
    app.lazyCodeLoading = 'requiredComponents'
    writeFileSync(appJsonPath, `${JSON.stringify(app, null, 2)}\n`, 'utf-8')
  } catch {
    /* 忽略 */
  }
}

/** 合并 project.config.json：云函数目录 + 非空基础库（按需注入需基础库 ≥2.11.1） */
function patchProjectConfigJson(outDir: string) {
  const projectConfigPath = resolve(outDir, 'project.config.json')
  if (!existsSync(projectConfigPath)) return
  try {
    const raw = readFileSync(projectConfigPath, 'utf-8')
    const cfg = JSON.parse(raw) as Record<string, unknown>
    cfg.cloudfunctionRoot = 'cloudfunctions/'
    if (typeof cfg.libVersion !== 'string' || !cfg.libVersion.trim()) {
      cfg.libVersion = '3.5.0'
    }
    writeFileSync(projectConfigPath, JSON.stringify(cfg, null, 2), 'utf-8')
  } catch {
    /* 忽略 */
  }
}

/** 对单个 mp-weixin 输出目录做上传相关兜底（与是否存在 cloudfunctions 无关） */
function patchMpWeixinOutputDir(outDir: string) {
  patchAppJsonLazyLoading(outDir)
  patchProjectConfigJson(outDir)
}

/** dev / build 可能先后编译，closeBundle 时尽量都打补丁，避免只修了其中一个目录 */
function patchAllKnownMpWeixinDirs() {
  const candidates = [
    lastMpWeixinOutDir,
    resolve(__dirname, 'dist/dev/mp-weixin'),
    resolve(__dirname, 'dist/build/mp-weixin'),
  ].filter(Boolean)
  const seen = new Set<string>()
  for (const dir of candidates) {
    const norm = dir.replace(/\\/g, '/')
    if (seen.has(norm)) continue
    seen.add(norm)
    if (!norm.includes('mp-weixin')) continue
    if (!existsSync(resolve(dir, 'app.json'))) continue
    patchMpWeixinOutputDir(dir)
  }
}

/**
 * 将源码根目录的 cloudfunctions 复制到微信小程序编译输出目录，
 * 便于在「导入 dist/dev/mp-weixin」时仍可在开发者工具里上传云函数。
 * 同时兜底写入 lazyCodeLoading、project 配置（解决 dev 产物缺字段、closeBundle 早于 app.json 写出等问题）。
 */
function copyCloudfunctionsToMpWeixin(): Plugin {
  return {
    name: 'copy-cloudfunctions-to-mp-weixin',
    enforce: 'post',
    writeBundle(options) {
      const dir = options.dir || ''
      if (!dir.replace(/\\/g, '/').includes('mp-weixin')) return
      lastMpWeixinOutDir = dir

      // 先合并配置：即使未复制云函数，也不能提前 return 跳过（否则 dev 下 app.json 无按需注入）
      patchMpWeixinOutputDir(dir)

      const src = resolve(__dirname, 'cloudfunctions')
      if (!existsSync(src)) return
      const dest = resolve(dir, 'cloudfunctions')
      cpSync(src, dest, { recursive: true })
    },
    closeBundle() {
      patchAllKnownMpWeixinDirs()
      // uni 在部分模式下会在 closeBundle 之后才落盘 app.json，延迟再写一次
      setTimeout(patchAllKnownMpWeixinDirs, 0)
      setTimeout(patchAllKnownMpWeixinDirs, 200)
    },
  }
}

export default defineConfig({
  plugins: [uni(), copyCloudfunctionsToMpWeixin()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
})
