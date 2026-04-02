# 🐾 毛孩子领养平台 - 前端

宠物领养网站前端项目，基于 **React + Ant Design + React Router** 构建。

## 功能概览

- **首页** — 宠物列表浏览、搜索、筛选（按类型/城市）
- **登录 / 注册** — 用户注册登录表单
- **个人中心** — 用户资料管理、领养申请记录
- **发布宠物** — 救助者发布待领养宠物信息
- **领养申请** — 领养人提交领养申请表单

## 技术栈

- React 19 + Vite 8
- Ant Design 6
- React Router 7
- Axios（API 调用层）

## 快速启动

```bash
# 安装依赖
npm install --include=dev

# 开发模式
npm run dev

# 构建生产版本
npm run build
```

## 项目结构

```
pet-adoption-frontend/
├── src/
│   ├── api/           # API 调用层（预留接口）
│   ├── components/    # 公共组件（Layout 等）
│   ├── pages/         # 页面组件
│   │   ├── Home.jsx         # 首页（宠物列表）
│   │   ├── Login.jsx        # 登录页
│   │   ├── Register.jsx     # 注册页
│   │   ├── Profile.jsx      # 个人中心
│   │   ├── PublishPet.jsx   # 发布宠物页
│   │   └── Application.jsx  # 领养申请页
│   ├── router/        # 路由配置
│   ├── index.css      # 全局样式
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

## API 说明

所有 API 调用通过 `src/api/index.js` 统一管理，接口 URL 暂时使用占位符。

环境变量 `VITE_API_BASE_URL` 可配置后端地址，默认为：

```
https://api.pet-adoption.example.com
```

### 接口列表

| 模块 | 方法 | 路径 | 说明 |
|------|------|------|------|
| 认证 | POST | `/auth/login` | 登录 |
| 认证 | POST | `/auth/register` | 注册 |
| 用户 | GET | `/user/profile` | 获取个人资料 |
| 用户 | PUT | `/user/profile` | 更新个人资料 |
| 宠物 | GET | `/pets` | 获取宠物列表 |
| 宠物 | GET | `/pets/:id` | 获取宠物详情 |
| 宠物 | POST | `/pets` | 发布宠物 |
| 宠物 | PUT | `/pets/:id` | 更新宠物信息 |
| 宠物 | DELETE | `/pets/:id` | 删除宠物 |
| 申请 | POST | `/applications` | 提交领养申请 |
| 申请 | GET | `/applications/my` | 获取我的申请记录 |

## 注意事项

- 当前所有页面使用 Mock 数据展示效果，替换 API 调用即可对接真实后端
- 文件上传功能为预留状态，需接入后端存储服务（如 OSS）
- 登录状态通过 `localStorage.token` 管理

---

_愿每一只毛孩子都能找到温暖的家 🏠🐾_
