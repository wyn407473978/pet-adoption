# 宠物领养平台 - API 接口概要

## 概述
本文件描述宠物领养平台的主要 RESTful API 接口，采用 JSON 格式传输数据。

**Base URL**: `/api/v1`

**通用说明**：
- 所有需要认证的接口通过 Header 传递 Token：`Authorization: Bearer <token>`
- 通用响应格式： `{ "code": 0, "message": "success", "data": {} }`
- 分页响应包含字段：`page`, `pageSize`, `total`, `totalPages`

---

## 1. 用户认证

### 1.1 发送验证码
```
POST /auth/sms/send
```
发送登录/注册验证码到指定手机号

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| type | string | 是 | 用途：`login` / `register` |

**响应示例**
```json
{
  "code": 0,
  "message": "验证码已发送",
  "data": { "expiresIn": 300 }
}
```

---

### 1.2 用户注册
```
POST /auth/register
```
创建新用户账号

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| code | string | 是 | 短信验证码 |
| password | string | 是 | 密码 |
| role | string | 是 | 角色：`adopter` / `rescuer` |

**响应示例**
```json
{
  "code": 0,
  "message": "注册成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": 1, "phone": "13800138000", "role": "adopter" }
  }
}
```

---

### 1.3 用户登录
```
POST /auth/login
```
用户登录，支持密码或验证码登录

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| phone | string | 是 | 手机号 |
| password | string | 否 | 密码（密码登录时必填） |
| code | string | 否 | 验证码（验证码登录时必填） |

---

### 1.4 获取当前用户信息
```
GET /auth/me
```
获取已登录用户的详细信息（需认证）

---

## 2. 宠物相关

### 2.1 获取宠物列表
```
GET /pets
```
获取待领养宠物列表，支持搜索和筛选

**查询参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| keyword | string | 否 | 搜索关键词 |
| species | string | 否 | 品种：`cat` / `dog` / `other` |
| gender | string | 否 | 性别：`male` / `female` |
| age | string | 否 | 年龄阶段：`young` / `adult` |
| size | string | 否 | 体型：`small` / `medium` / `large` |
| region | string | 否 | 所在地区编码 |
| status | string | 否 | 状态：`available` / `adopted` |
| page | int | 否 | 页码（默认 1） |
| pageSize | int | 否 | 每页数量（默认 20） |

**响应示例**
```json
{
  "code": 0,
  "data": {
    "items": [
      {
        "id": 1,
        "name": "小白",
        "species": "cat",
        "gender": "female",
        "age": "adult",
        "photos": ["https://cdn.example.com/pet1.jpg"],
        "rescuerName": "爱心救助站",
        "createdAt": "2026-03-15T10:00:00Z"
      }
    ],
    "total": 120,
    "page": 1,
    "pageSize": 20
  }
}
```

---

### 2.2 获取宠物详情
```
GET /pets/{id}
```
获取单个宠物的完整信息

---

### 2.3 发布宠物
```
POST /pets
```
救助者发布新宠物（需认证，角色：rescuer）

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 宠物名字 |
| species | string | 是 | 品种 |
| gender | string | 是 | 性别 |
| age | string | 是 | 年龄 |
| size | string | 是 | 体型 |
| coatColor | string | 否 | 毛色 |
| isNeutered | boolean | 是 | 是否绝育 |
| vaccineStatus | string | 是 | 疫苗情况 |
| rescueDate | string | 是 | 救助日期 |
| rescueLocation | string | 是 | 救助地点 |
| story | string | 否 | 宠物故事 |
| adoptionRequirements | string | 否 | 领养条件 |
| photos | string[] | 是 | 照片 URL 列表（至少 1 张） |

---

### 2.4 编辑宠物信息
```
PUT /pets/{id}
```
编辑宠物信息（需认证，仅宠物所属救助者可操作）

---

### 2.5 下架/标记宠物
```
PATCH /pets/{id}/status
```
修改宠物状态

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | `available` / `adopted` / `hidden` |

---

### 2.6 获取我发布的宠物列表
```
GET /me/pets
```
获取当前救助者发布的所有宠物（需认证，角色：rescuer）

---

## 3. 领养申请

### 3.1 提交领养申请
```
POST /pets/{id}/applications
```
领养者提交领养申请（需认证，角色：adopter）

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| reason | string | 是 | 领养理由（50-500 字） |
| housing | string | 是 | 居住环境 |
| familyInfo | string | 是 | 家庭成员情况 |
| expectedDate | string | 是 | 预期领养时间 |
| note | string | 否 | 补充说明 |

---

### 3.2 获取我的申请列表
```
GET /me/applications
```
获取当前领养者提交的所有申请（需认证，角色：adopter）

**查询参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 否 | 申请状态筛选 |
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |

---

### 3.3 获取宠物的申请列表
```
GET /pets/{id}/applications
```
获取某宠物收到的所有申请（需认证，仅宠物所属救助者）

---

### 3.4 处理领养申请
```
PATCH /applications/{id}
```
救助者审核领养申请

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | `approved` / `rejected` |
| rejectReason | string | 否 | 拒绝原因（status=rejected 时必填） |
| message | string | 否 | 回复消息 |

---

### 3.5 确认领养
```
POST /applications/{id}/confirm
```
领养者确认领养意向

---

## 4. 消息/沟通

### 4.1 获取消息列表
```
GET /conversations
```
获取当前用户的聊天会话列表（需认证）

---

### 4.2 获取聊天记录
```
GET /conversations/{id}/messages
```
获取指定会话的聊天消息

---

### 4.3 发送消息
```
POST /conversations/{id}/messages
```
向会话发送消息

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| content | string | 是 | 消息内容 |

---

## 5. 评价

### 5.1 提交评价
```
POST /applications/{id}/review
```
领养或救助完成后，双方互评

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| rating | int | 是 | 评分 1-5 |
| comment | string | 否 | 评价内容 |

---

## 6. 管理员

### 6.1 用户列表
```
GET /admin/users
```
管理员获取用户列表（需认证，角色：admin）

**查询参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| role | string | 否 | 按角色筛选 |
| status | string | 否 | 用户状态筛选 |
| keyword | string | 否 | 关键词搜索 |
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |

---

### 6.2 审核救助者资质
```
PATCH /admin/rescuer/{id}/verify
```
管理员审核救助者资质

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | `approved` / `rejected` |

---

### 6.3 内容审核
```
PATCH /admin/pets/{id}/audit
```
管理员审核宠物发布内容

**请求参数**

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| status | string | 是 | `approved` / `rejected` |
| reason | string | 否 | 拒绝原因 |

---

### 6.4 数据统计
```
GET /admin/stats
```
获取平台运营数据概览（需认证，角色：admin）

---

## 7. 错误码

| 错误码 | 说明 |
|--------|------|
| 0 | 成功 |
| 1001 | 参数错误 |
| 1002 | 验证码错误或已过期 |
| 2001 | 未登录或 Token 无效 |
| 2002 | 权限不足 |
| 3001 | 资源不存在 |
| 3002 | 宠物已领养 |
| 3003 | 已提交过申请 |
| 4001 | 账号或密码错误 |
| 4002 | 手机号已注册 |
| 5001 | 服务器内部错误 |
