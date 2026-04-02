# Pet Adoption Backend

宠物领养平台后端服务，基于 Go + Gin + PostgreSQL 构建。

## 功能特性

- ✅ 用户注册登录 (JWT鉴权)
- ✅ 宠物浏览/搜索/筛选
- ✅ 领养申请流程
- ✅ 救助者发布宠物
- ✅ RESTful API 设计
- ✅ Swagger/OpenAPI 文档

## 项目结构

```
pet-adoption-backend/
├── cmd/
│   └── server/
│       └── main.go           # 应用入口
├── internal/
│   ├── config/
│   │   └── config.go          # 配置管理
│   ├── handler/
│   │   ├── auth.go            # 认证接口
│   │   ├── pet.go             # 宠物接口
│   │   └── adoption.go        # 领养申请接口
│   ├── middleware/
│   │   └── auth.go            # JWT认证中间件
│   ├── model/
│   │   ├── user.go            # 用户模型
│   │   ├── pet.go             # 宠物模型
│   │   └── adoption.go       # 领养申请模型
│   ├── repository/           # 数据访问层 (待实现)
│   └── service/              # 业务逻辑层 (待实现)
├── pkg/
│   └── utils/
│       ├── jwt.go            # JWT工具
│       └── password.go       # 密码工具
├── docs/
│   ├── schema.sql             # 数据库表结构
│   └── api.md                 # API接口文档
├── go.mod
└── README.md
```

## 技术栈

- **语言**: Go 1.21+
- **框架**: Gin 1.9.x
- **数据库**: PostgreSQL
- **认证**: JWT (golang-jwt/jwt/v5)
- **密码加密**: bcrypt (golang.org/x/crypto)

## 快速开始

### 环境要求

- Go 1.21+
- PostgreSQL 12+
- Git

### 1. 克隆项目

```bash
cd /home/node/.openclaw/workspace/projects/pet-adoption/backend
```

### 2. 安装依赖

```bash
go mod download
```

### 3. 配置环境变量

```bash
export SERVER_PORT=8080
export DB_HOST=localhost
export DB_PORT=5432
export DB_USER=postgres
export DB_PASSWORD=your_password
export DB_NAME=pet_adoption
export JWT_SECRET=your-secret-key-change-in-production
export JWT_EXPIRY_HOURS=24
```

### 4. 初始化数据库

```bash
# 创建数据库
createdb pet_adoption

# 执行表结构
psql -d pet_adoption -f docs/schema.sql
```

### 5. 运行服务

```bash
go run cmd/server/main.go
```

服务将在 `http://localhost:8080` 启动。

### 6. 验证服务

```bash
# 健康检查
curl http://localhost:8080/health

# 注册用户
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","nickname":"测试用户","role":"adopter"}'

# 登录
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

## API 接口

详细接口文档请查看 [docs/api.md](docs/api.md)。

### 认证接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/v1/auth/register | 用户注册 | ❌ |
| POST | /api/v1/auth/login | 用户登录 | ❌ |
| GET | /api/v1/auth/me | 获取当前用户 | ✅ |

### 宠物接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| GET | /api/v1/pets | 获取宠物列表 | ❌ |
| GET | /api/v1/pets/:id | 获取宠物详情 | ❌ |
| POST | /api/v1/pets | 发布宠物 | ✅ (救助者) |
| PUT | /api/v1/pets/:id | 更新宠物 | ✅ (救助者) |

### 领养申请接口

| 方法 | 路径 | 说明 | 认证 |
|------|------|------|------|
| POST | /api/v1/adoptions | 提交申请 | ✅ |
| GET | /api/v1/adoptions/my | 我的申请 | ✅ |
| GET | /api/v1/adoptions/pet/:pet_id | 宠物申请列表 | ✅ (救助者) |
| PUT | /api/v1/adoptions/:id/status | 更新申请状态 | ✅ (救助者) |

## 数据库表结构

### users 用户表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| email | VARCHAR | 邮箱(唯一) |
| password_hash | VARCHAR | 密码哈希 |
| nickname | VARCHAR | 昵称 |
| phone | VARCHAR | 电话 |
| avatar | VARCHAR | 头像URL |
| role | VARCHAR | 角色(rescuer/adopter/admin) |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### pets 宠物表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| rescuer_id | UUID | 救助者ID |
| name | VARCHAR | 名字 |
| type | VARCHAR | 类型(dog/cat/bird/other) |
| breed | VARCHAR | 品种 |
| age | INTEGER | 月龄 |
| gender | VARCHAR | 性别(male/female) |
| description | TEXT | 描述 |
| images | TEXT[] | 图片URL数组 |
| status | VARCHAR | 状态(available/pending/adopted) |
| health | VARCHAR | 健康状况 |
| location | VARCHAR | 所在地 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### adoption_applications 领养申请表
| 字段 | 类型 | 说明 |
|------|------|------|
| id | UUID | 主键 |
| pet_id | UUID | 宠物ID |
| adopter_id | UUID | 领养者ID |
| reason | TEXT | 领养理由 |
| experience | TEXT | 养宠经验 |
| home_status | VARCHAR | 家庭状况 |
| status | VARCHAR | 状态(pending/approved/rejected/cancelled) |
| reject_reason | TEXT | 拒绝原因 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

## 开发说明

### 当前状态
- ✅ 基础框架搭建完成
- ✅ 用户注册登录API (内存存储)
- ✅ 宠物浏览/搜索API
- ✅ 领养申请流程API
- ⏳ 数据库集成 (待实现)
- ⏳ 完整Repository/Service层 (待实现)
- ⏳ Swagger文档 (待集成)

### 待完成
1. 连接真实PostgreSQL数据库
2. 实现完整的Repository/Service分层
3. 添加Swagger文档生成
4. 完善错误处理和日志
5. 添加单元测试

## License

MIT License
