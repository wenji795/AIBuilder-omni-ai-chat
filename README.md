# AI Chat - ChatGPT 风格对话界面

一个功能完整的 ChatGPT 风格 AI 对话应用，使用 Next.js 构建，支持多模型对话、消息编辑、引用追问等高级功能。

## ✨ 功能特性

### 核心功能
- 🎨 **ChatGPT 风格界面** - 两列布局，左侧对话历史，右侧聊天区域
- 🤖 **多模型支持** - 支持 6+ 种 AI 模型，可在对话中随时切换
- 💬 **对话历史管理** - 自动保存对话历史到本地存储，支持删除和切换
- 📝 **自动生成标题** - 根据第一条消息自动生成对话标题
- ✏️ **消息编辑** - 支持编辑已发送的消息，重新生成回复
- 💡 **引用并追问** - 选中 AI 回答内容，基于选中内容进行追问
- 📱 **响应式设计** - 适配不同屏幕尺寸
- 🌙 **深色模式支持** - 自动适配系统主题

### 交互功能
- **快捷键支持** - Enter 发送，Shift+Enter 换行，Esc 取消编辑
- **实时加载状态** - 显示 AI 思考中的动画效果
- **错误处理** - 友好的错误提示和重试机制
- **引用内容高亮** - 引用内容以蓝色边框和背景高亮显示

## 🚀 快速开始

### 环境要求

- Node.js 18+ 
- npm 或 yarn

### 安装步骤

1. **克隆项目**

```bash
git clone <repository-url>
cd AIBuilder-omni-ai-chat
```

2. **安装依赖**

```bash
npm install
```

3. **配置环境变量**

创建 `.env.local` 文件并添加你的 API Token：

```env
AI_BUILDER_TOKEN=your_token_here
```

> 💡 Token 可以从 MCP 配置中获取，或使用 `get_auth_token` 工具。

4. **启动开发服务器**

```bash
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000)

5. **构建生产版本**

```bash
npm run build
npm start
```

## 📖 使用指南

### 基本使用

1. **开始新对话**
   - 点击左侧侧边栏的"新建对话"按钮
   - 或点击主界面的"开始新对话"按钮

2. **发送消息**
   - 在底部输入框输入消息
   - 按 `Enter` 发送，`Shift+Enter` 换行
   - 可以在输入框上方选择不同的 AI 模型

3. **切换对话**
   - 在左侧侧边栏点击任意对话历史
   - 对话会自动加载并显示

4. **删除对话**
   - 将鼠标悬停在对话上，点击删除图标
   - 或右键点击对话（如果支持）

### 高级功能

#### 1. 编辑消息

- 将鼠标悬停在用户消息上
- 点击编辑按钮（铅笔图标）
- 修改消息内容
- 点击"保存并重新发送"或按 `Enter`
- 系统会删除该消息之后的所有回复，并重新生成

**快捷键：**
- `Enter` - 保存并重新发送
- `Shift+Enter` - 换行
- `Esc` - 取消编辑

#### 2. 引用并追问

- 在 AI 回复中选中想要引用的文本
- 点击出现的"引用并追问"按钮
- 引用内容会显示在输入框上方
- 输入你的问题并发送
- AI 会基于引用的内容回答你的问题

**提示：**
- 只有 AI 消息支持引用功能
- 引用内容会以蓝色边框高亮显示
- 可以随时点击 X 按钮取消引用

#### 3. 切换模型

- 在输入框上方的下拉菜单中选择不同的模型
- 每个对话可以独立选择模型
- 支持的模型包括：
  - **Grok 4 Fast**（默认）- 快速响应
  - **Supermind Agent** - 多工具智能体
  - **Gemini 2.5 Pro** - Google 的强大模型
  - **DeepSeek** - 经济高效
  - 更多模型...

## 🏗️ 项目结构

```
.
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   └── route.ts          # 聊天 API 路由
│   │   ├── models/
│   │   │   └── route.ts          # 模型列表 API
│   │   └── generate-title/
│   │       └── route.ts           # 标题生成 API
│   ├── globals.css                # 全局样式
│   ├── layout.tsx                 # 根布局
│   └── page.tsx                   # 主页面
├── components/
│   ├── Sidebar.tsx                # 侧边栏组件
│   ├── ChatMessage.tsx            # 消息显示组件
│   └── ChatInput.tsx              # 输入框组件
├── types/
│   └── index.ts                   # TypeScript 类型定义
├── .env.local                     # 环境变量（不提交到 Git）
├── package.json                    # 项目配置
├── tsconfig.json                  # TypeScript 配置
├── tailwind.config.ts             # Tailwind CSS 配置
└── README.md                      # 项目文档
```

## 🔌 API 端点

### POST `/api/chat`

发送聊天消息并获取 AI 回复。

**请求体：**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "你好"
    }
  ],
  "model": "grok-4-fast",
  "stream": false
}
```

**响应：**
```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1234567890,
  "model": "grok-4-fast",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "你好！有什么可以帮助你的吗？"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 20,
    "total_tokens": 30
  }
}
```

### GET `/api/models`

获取可用的 AI 模型列表。

**响应：**
```json
{
  "models": [
    {
      "id": "grok-4-fast",
      "name": "Grok 4 Fast",
      "description": "X.AI Grok API 直通"
    }
  ]
}
```

### POST `/api/generate-title`

根据第一条消息生成对话标题。

**请求体：**
```json
{
  "firstMessage": "你好，我想了解一下人工智能"
}
```

**响应：**
```json
{
  "title": "人工智能咨询"
}
```

## 🤖 支持的模型

| 模型 ID | 名称 | 描述 |
|---------|------|------|
| `grok-4-fast` | Grok 4 Fast | X.AI Grok API 直通，快速响应（默认） |
| `supermind-agent-v1` | Supermind Agent | 多工具智能体，支持网络搜索和 Gemini 切换 |
| `gemini-2.5-pro` | Gemini 2.5 Pro | Google Gemini 模型直接访问 |
| `gemini-3-flash-preview` | Gemini 3 Flash | 快速的 Gemini 推理模型 |
| `deepseek` | DeepSeek | 快速且经济的对话模型 |
| `gpt-5` | GPT-5 | OpenAI 兼容模型 |

## 🛠️ 技术栈

- **框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **AI SDK**: OpenAI SDK (兼容 AI Builder API)
- **状态管理**: React Hooks
- **数据存储**: localStorage

## 💾 数据存储

- **对话历史**: 保存在浏览器的 `localStorage` 中
- **数据格式**: JSON 格式，包含对话 ID、标题、消息列表等
- **持久化**: 刷新页面不会丢失数据
- **限制**: 受浏览器 localStorage 大小限制（通常 5-10MB）

## 🎨 自定义配置

### 修改默认模型

编辑 `app/page.tsx`：

```typescript
const [selectedModel, setSelectedModel] = useState("your-default-model");
```

### 修改样式主题

编辑 `app/globals.css` 和 `tailwind.config.ts`

### 添加新模型

编辑 `app/api/models/route.ts`，添加新模型配置。

## 🐛 故障排除

### 问题：API 请求失败

**解决方案：**
1. 检查 `.env.local` 文件中的 `AI_BUILDER_TOKEN` 是否正确
2. 确认网络连接正常
3. 检查 API 服务是否可用

### 问题：对话历史丢失

**解决方案：**
1. 检查浏览器是否清除了 localStorage
2. 确认浏览器支持 localStorage
3. 检查是否有其他扩展程序干扰

### 问题：引用功能不工作

**解决方案：**
1. 确保选中的是 AI 消息（不是用户消息）
2. 确保不在编辑模式下
3. 刷新页面重试

## 📝 开发指南

### 添加新功能

1. 在 `components/` 目录创建新组件
2. 在 `types/index.ts` 中添加类型定义
3. 在 `app/page.tsx` 中集成新功能
4. 更新 README 文档

### 代码规范

- 使用 TypeScript 严格模式
- 遵循 React Hooks 最佳实践
- 使用 Tailwind CSS 进行样式设计
- 组件使用 `"use client"` 指令（客户端组件）

### 提交代码

```bash
git add .
git commit -m "feat: 添加新功能"
git push
```

## 📄 许可证

MIT License

## 🙏 致谢

- [Next.js](https://nextjs.org/) - React 框架
- [Tailwind CSS](https://tailwindcss.com/) - CSS 框架
- [OpenAI](https://openai.com/) - AI API
- [AI Builder](https://www.ai-builders.com/) - API 服务

## 📮 反馈与支持

如有问题或建议，请提交 Issue 或 Pull Request。

---

**享受与 AI 的对话吧！** 🚀
