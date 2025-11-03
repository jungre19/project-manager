# 企业项目管理系统

一个现代化的企业项目及需求管理平台，基于 Next.js 14 + TypeScript + Tailwind CSS + Prisma 构建。

## 功能特性

- 📋 **项目管理** - 完整的项目生命周期管理
- 📝 **需求管理** - 精细化的需求跟踪和管理
- 📅 **排期规划** - 可视化的项目排期和进度管理
- 👥 **团队协作** - 多用户协作和权限管理
- 🎯 **实时同步** - 数据实时更新和同步

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **开发语言**: TypeScript
- **样式框架**: Tailwind CSS
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **ORM**: Prisma
- **部署平台**: Vercel / GitHub Pages

## 快速开始

### 环境要求

- Node.js 18.0+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 环境配置

1. 复制环境变量文件：

```bash
cp .env.example .env
```

2. 配置数据库 URL（默认使用 SQLite）：

```
DATABASE_URL="file:./dev.db"
```

### 数据库初始化

```bash
# 生成 Prisma 客户端
npx prisma generate

# 推送数据库模式
npx prisma db push
```

### 启动开发服务器

```bash
npm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 项目结构

```
project-manager/
├── src/
│   ├── app/                 # Next.js App Router 页面
│   │   ├── api/            # API 路由
│   │   ├── projects/       # 项目管理页面
│   │   ├── requirements/   # 需求管理页面
│   │   └── schedule/       # 排期管理页面
│   ├── components/         # React 组件
│   │   ├── ui/            # 基础 UI 组件
│   │   └── layout/        # 布局组件
│   ├── lib/               # 工具函数和配置
│   └── utils/             # 通用工具函数
├── prisma/                # 数据库模式和迁移
├── public/                # 静态资源
└── docs/                  # 项目文档
```

## 核心功能模块

### 1. 项目管理 (`/projects`)

- 项目列表视图
- 项目创建和编辑
- 项目状态跟踪
- 项目优先级管理

### 2. 需求管理 (`/requirements`)

- 需求收集和整理
- 需求优先级排序
- 需求状态跟踪
- 需求关联项目

### 3. 排期管理 (`/schedule`)

- 甘特图可视化
- 任务时间分配
- 进度跟踪
- 里程碑管理

### 4. 团队管理 (`/team`)

- 用户管理
- 角色权限
- 任务分配

## API 接口

### 项目管理

- `GET /api/projects` - 获取项目列表
- `POST /api/projects` - 创建新项目
- `GET /api/projects/[id]` - 获取项目详情
- `PUT /api/projects/[id]` - 更新项目
- `DELETE /api/projects/[id]` - 删除项目

### 需求管理

- `GET /api/requirements` - 获取需求列表
- `POST /api/requirements` - 创建新需求
- `PUT /api/requirements/[id]` - 更新需求
- `DELETE /api/requirements/[id]` - 删除需求

### 排期管理

- `GET /api/schedules` - 获取排期列表
- `POST /api/schedules` - 创建新排期
- `PUT /api/schedules/[id]` - 更新排期
- `DELETE /api/schedules/[id]` - 删除排期

## 数据库模型

### Project (项目)

- 基本信息：名称、描述、状态、优先级
- 时间管理：开始时间、结束时间
- 关联关系：需求列表、排期列表

### Requirement (需求)

- 基本信息：标题、描述、状态、优先级
- 分类管理：需求类型、故事点
- 关联关系：所属项目、创建人、负责人

### Schedule (排期)

- 基本信息：标题、描述、类型、状态
- 时间管理：开始时间、结束时间、进度
- 关联关系：所属项目、负责人

### User (用户)

- 基本信息：姓名、邮箱、角色
- 权限管理：管理员、经理、成员

## 开发指南

### 代码规范

- 使用 TypeScript 进行类型检查
- 遵循 ESLint 和 Prettier 规范
- 组件使用函数式组件和 Hooks
- API 路由使用 Next.js App Router

### 样式规范

- 使用 Tailwind CSS 类名
- 遵循响应式设计原则
- 使用组件化的样式系统

### 数据库操作

- 使用 Prisma Client 进行数据库操作
- 遵循数据库最佳实践
- 合理使用数据库索引和关联查询

## 部署

### Vercel 部署（推荐）

1. 连接 GitHub 仓库到 Vercel
2. 配置环境变量
3. 自动部署

### 手动部署

```bash
# 构建项目
npm run build

# 启动生产服务器
npm start
```

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 支持

如果您遇到任何问题或有任何建议，请：

1. 查看 [FAQ](docs/faq.md)
2. 搜索现有的 [Issues](https://github.com/your-username/project-manager/issues)
3. 创建新的 Issue

## 更新日志

查看 [CHANGELOG.md](CHANGELOG.md) 了解版本更新历史。
