# FitTrack 健身日志 - 微信小程序

> 用数据记录每一次进步 💪

FitTrack 是一款为健身爱好者打造的微信小程序，帮助用户每天轻松记录体重、训练、饮食数据，并通过图表和 AI 建议实现科学健身追踪。

## 📱 功能特性

### 核心功能
- **体重记录** - 每天记录一次（可修改），支持 7天/30天/全部 趋势折线图，自动计算 BMI 和体脂估算
- **训练记录** - 内置 30+ 常见动作（可搜索），支持推/拉/腿等 5 种训练模板一键套用，实时显示总组数和训练量
- **饮食记录** - 内置 20 种常见食物营养库，支持早餐/午餐/晚餐/加餐分类，自动计算热量和宏营养素比例
- **目标进度** - 设置目标体重和每周训练次数，进度条可视化展示
- **AI 智能建议** - 基于近 7 天数据，自动生成 3-5 条个性化健身建议
- **图表可视化** - 体重趋势折线图、训练量柱状图、宏营养素饼图

### 微信生态功能
- **订阅消息** - 每天 20:00 自动提醒记录
- **海报分享** - 一键生成今日打卡海报，保存到相册分享朋友圈

### 其他特性
- 暗黑模式支持（浅色/暗黑/跟随系统）
- 数据导出（JSON 格式）
- 完整的微信云开发后端

## 🛠️ 技术栈

| 技术 | 说明 |
|------|------|
| uni-app | 跨平台框架 |
| Vue 3 | Composition API + `<script setup>` |
| TypeScript | 严格模式 |
| 微信云开发 | 数据库 + 云函数 |
| Canvas 2D | 图表绘制 + 海报生成 |
| SCSS | 样式预处理 |

## 📁 项目结构

```
fittrack/
├── src/
│   ├── pages/
│   │   ├── index/index.vue       # 首页 - 数据概览 + AI 建议
│   │   ├── record/record.vue     # 记录页 - 体重/训练/饮食
│   │   └── mine/mine.vue         # 我的 - 设置/目标/导出
│   ├── components/
│   │   ├── FtChart.vue           # 通用图表组件 (折线/柱状/饼图)
│   │   ├── ProgressBar.vue       # 进度条组件
│   │   ├── AiSuggestions.vue     # AI 建议展示组件
│   │   ├── ExercisePicker.vue    # 动作选择器
│   │   ├── FoodPicker.vue        # 食物选择器
│   │   └── PosterCanvas.vue      # 海报生成组件
│   ├── composables/
│   │   ├── useUser.ts            # 用户状态管理
│   │   ├── useWeight.ts          # 体重数据管理
│   │   ├── useTraining.ts        # 训练数据管理
│   │   ├── useDiet.ts            # 饮食数据管理
│   │   ├── useGoals.ts           # 目标管理
│   │   └── useTheme.ts           # 主题切换
│   ├── types/index.ts            # TypeScript 类型定义
│   ├── utils/
│   │   ├── cloud.ts              # 云开发封装
│   │   ├── calculations.ts       # BMI/体脂/营养计算
│   │   ├── ai-suggestions.ts     # AI 建议生成逻辑
│   │   ├── exercise-database.ts  # 内置 30+ 动作库
│   │   ├── food-database.ts      # 内置 20 种食物库
│   │   └── training-templates.ts # 训练模板 (推/拉/腿等)
│   ├── static/images/            # TabBar 图标
│   ├── App.vue                   # 全局入口
│   ├── main.ts                   # 应用初始化
│   ├── pages.json                # 页面路由配置
│   ├── manifest.json             # 小程序配置
│   └── uni.scss                  # 全局 SCSS 变量
├── cloudfunctions/
│   ├── login/                    # 登录云函数 (获取 openid)
│   ├── getRecords/               # 批量查询云函数
│   └── subscribe/                # 订阅消息云函数
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🚀 快速开始

### 环境要求
- [Node.js](https://nodejs.org/) >= 16
- [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) >= 1.06
- 微信小程序账号（已开通云开发）

### 1. 安装依赖

```bash
cd fittrack
npm install
```

### 2. 配置小程序 AppID

编辑 `src/manifest.json`，将 `mp-weixin.appid` 填入你的小程序 AppID：

```json
{
  "mp-weixin": {
    "appid": "wx你的AppID"
  }
}
```

### 3. 编译项目

```bash
npm run dev:mp-weixin
```

编译产物在 `dist/dev/mp-weixin` 目录。

### 4. 微信开发者工具导入

**重要：** 必须先执行上面的 `npm run dev:mp-weixin` 完成编译，再在开发者工具里导入 **`dist/dev/mp-weixin` 这一层目录**（不是 `fittrack` 项目根目录）。根目录没有 `app.json`，只有编译产物里才有。

1. 打开微信开发者工具
2. 选择"导入项目"
3. 项目目录选择 **`fittrack/dist/dev/mp-weixin`**（完整路径示例：`...\ai-app-rd\...\fittrack\dist\dev\mp-weixin`）
4. AppID 填入你的小程序 AppID
5. 勾选"使用云开发"

### 5. 初始化云开发

1. 在微信开发者工具中，点击"云开发"按钮
2. 开通云开发环境
3. 创建以下数据库集合：

| 集合名称 | 说明 |
|---------|------|
| `users` | 用户信息 |
| `weight_records` | 体重记录 |
| `training_records` | 训练记录 |
| `diet_records` | 饮食记录 |
| `user_goals` | 用户目标 |

4. 为每个集合设置权限规则为"仅创建者可读写"

### 6. 上传云函数（导入 `dist/.../mp-weixin` 时也能用）

**原因说明：** 云函数源码在仓库根目录的 `fittrack/cloudfunctions/`，而微信开发者工具导入的是编译目录。本项目已在 `vite.config.ts` 里配置：每次 `dev:mp-weixin` / `build:mp-weixin` 编译结束后，会**自动把 `cloudfunctions` 复制到输出目录**，并在 `project.config.json` 中写入 `"cloudfunctionRoot": "cloudfunctions/"`，因此你**仍然只导入 `dist/dev/mp-weixin`（或发行用 `dist/build/mp-weixin`）**即可，无需改导入路径。

在微信开发者工具左侧文件树中应能看到 `cloudfunctions` 文件夹；若没有，请先重新执行一次 `npm run dev:mp-weixin` 或 `npm run build:mp-weixin`。

上传步骤：

1. 确认已开通云开发，且当前小程序 AppID 与云环境一致。
2. 在左侧目录展开 `cloudfunctions`。
3. 依次右键每个子目录（`login`、`getRecords`、`subscribe`）→ **上传并部署：云端安装依赖**（首次推荐带依赖安装）。

> **备选做法：** 若你坚持从仓库根目录维护云函数，也可在微信开发者工具里使用「云函数」面板选择本地路径；但使用本仓库的自动复制方式，与「只导入 dist」的工作流一致，最省事。

### 7. 配置订阅消息（可选）

1. 登录 [微信公众平台](https://mp.weixin.qq.com/)
2. 在"订阅消息"中选择合适的模板
3. 将模板 ID 替换到 `src/pages/mine/mine.vue` 中的 `YOUR_TEMPLATE_ID`

## 📦 构建生产版本

```bash
npm run build:mp-weixin
```

产物位于 `dist/build/mp-weixin`，可直接在开发者工具中上传体验版/正式版。

**代码质量（按需注入）**：构建完成后请打开 `dist/build/mp-weixin/app.json`，确认根级存在 `"lazyCodeLoading": "requiredComponents"` 后再上传。若仍提示未开启，请确认上传的是**本次构建后的** `dist/build/mp-weixin` 目录，而非源码根目录或其它旧产物。

## 🎨 设计规范

- **主色**：`#4F46E5` (Indigo)
- **成功色**：`#10B981` (Emerald)
- **警告色**：`#F59E0B` (Amber)
- **危险色**：`#EF4444` (Red)
- **圆角**：16-32rpx
- **卡片阴影**：`0 4rpx 16rpx rgba(0,0,0,0.08)`
- **字体层级**：22rpx / 24rpx / 28rpx / 32rpx / 36rpx / 48rpx

## 📝 数据库结构

### users
```json
{
  "openid": "string",
  "nickname": "string",
  "avatar": "string",
  "gender": 1,
  "height": 170,
  "birthday": "1995-01-01",
  "createdAt": "2024-01-01",
  "updatedAt": "2024-01-01"
}
```

### weight_records
```json
{
  "openid": "string",
  "date": "2024-01-01",
  "weight": 75.5,
  "note": "string",
  "createdAt": "2024-01-01",
  "updatedAt": "2024-01-01"
}
```

### training_records
```json
{
  "openid": "string",
  "date": "2024-01-01",
  "templateName": "推日 Push",
  "exercises": [
    {
      "exerciseId": "bench-press",
      "exerciseName": "杠铃卧推",
      "sets": 4,
      "reps": 10,
      "weight": 60,
      "restTime": 90
    }
  ],
  "createdAt": "2024-01-01",
  "updatedAt": "2024-01-01"
}
```

### diet_records
```json
{
  "openid": "string",
  "date": "2024-01-01",
  "mealType": "lunch",
  "foods": [
    {
      "foodId": "chicken-breast",
      "foodName": "鸡胸肉",
      "amount": 1,
      "calories": 248,
      "protein": 46.5,
      "carbs": 0,
      "fat": 5.4
    }
  ],
  "createdAt": "2024-01-01",
  "updatedAt": "2024-01-01"
}
```

### user_goals
```json
{
  "openid": "string",
  "targetWeight": 70,
  "weeklyTrainingDays": 4,
  "dailyCalories": 2200,
  "dailyProtein": 150,
  "createdAt": "2024-01-01",
  "updatedAt": "2024-01-01"
}
```

## 🔧 TabBar 图标替换

当前使用的是占位图标。如需替换为自定义设计图标：

1. 准备 81×81px 的 PNG 图标（普通态 + 选中态各 3 个，共 6 个）
2. 替换 `src/static/images/` 下的对应文件：
   - `tab-home.png` / `tab-home-active.png`
   - `tab-record.png` / `tab-record-active.png`
   - `tab-mine.png` / `tab-mine-active.png`

## 📄 License

MIT
