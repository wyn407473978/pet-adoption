# Pet Adoption API 文档

## 基础信息

- **Base URL**: `http://localhost:8080/api/v1`
- **认证方式**: Bearer Token (JWT)
- **Content-Type**: `application/json`

---

## 认证接口 (Auth)

### 注册用户
```
POST /api/v1/auth/register
```

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "nickname": "小明",
  "role": "adopter"
}
```

**角色说明**:
- `rescuer`: 救助者，可以发布宠物和管理申请
- `adopter`: 领养者，可以浏览宠物和提交申请

**响应** (201 Created):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "nickname": "小明",
    "role": "adopter",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

---

### 用户登录
```
POST /api/v1/auth/login
```

**请求体**:
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**响应** (200 OK):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "nickname": "小明",
    "role": "adopter",
    "created_at": "2024-01-01T00:00:00Z"
  }
}
```

---

### 获取当前用户
```
GET /api/v1/auth/me
```

**请求头**: `Authorization: Bearer <token>`

**响应** (200 OK):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "nickname": "小明",
  "role": "adopter",
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

## 宠物接口 (Pets)

### 获取宠物列表
```
GET /api/v1/pets
```

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| type | string | 宠物类型: dog, cat, bird, other |
| breed | string | 品种 |
| gender | string | 性别: male, female |
| status | string | 状态: available, pending, adopted |
| location | string | 地点 |
| page | int | 页码 (默认1) |
| page_size | int | 每页数量 (默认20) |

**响应** (200 OK):
```json
{
  "pets": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "name": "旺财",
      "type": "dog",
      "breed": "金毛",
      "age": 12,
      "gender": "male",
      "description": "活泼可爱的金毛犬",
      "images": ["https://example.com/dog1.jpg"],
      "status": "available",
      "health": "健康，已打疫苗",
      "location": "北京市朝阳区",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 100,
  "page": 1,
  "page_size": 20
}
```

---

### 获取宠物详情
```
GET /api/v1/pets/{id}
```

**响应** (200 OK): 返回宠物对象

---

### 发布宠物 (需认证，仅救助者)
```
POST /api/v1/pets
```

**请求头**: `Authorization: Bearer <token>`

**请求体**:
```json
{
  "name": "旺财",
  "type": "dog",
  "breed": "金毛",
  "age": 12,
  "gender": "male",
  "description": "活泼可爱的金毛犬",
  "images": ["https://example.com/dog1.jpg"],
  "health": "健康，已打疫苗",
  "location": "北京市朝阳区"
}
```

**响应** (201 Created): 返回创建的宠物对象

---

### 更新宠物 (需认证，仅救助者)
```
PUT /api/v1/pets/{id}
```

**请求头**: `Authorization: Bearer <token>`

**请求体**: 同创建

**响应** (200 OK): 返回更新后的宠物对象

---

## 领养申请接口 (Adoptions)

### 提交领养申请 (需认证)
```
POST /api/v1/adoptions
```

**请求头**: `Authorization: Bearer <token>`

**请求体**:
```json
{
  "pet_id": "550e8400-e29b-41d4-a716-446655440001",
  "reason": "我一直很喜欢金毛犬，希望给它一个温暖的家",
  "experience": "家里养过宠物，有一定经验",
  "home_status": "有独立住房，工作稳定，能够为宠物提供良好的生活环境"
}
```

**响应** (201 Created):
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "pet_id": "550e8400-e29b-41d4-a716-446655440001",
  "adopter_id": "550e8400-e29b-41d4-a716-446655440000",
  "reason": "我一直很喜欢金毛犬...",
  "experience": "家里养过宠物...",
  "home_status": "有独立住房...",
  "status": "pending",
  "created_at": "2024-01-01T00:00:00Z"
}
```

---

### 获取我的申请
```
GET /api/v1/adoptions/my
```

**请求头**: `Authorization: Bearer <token>`

**响应** (200 OK): 返回申请列表

---

### 获取宠物收到的申请 (需认证，仅救助者)
```
GET /api/v1/adoptions/pet/{pet_id}
```

**响应** (200 OK): 返回该宠物的所有申请

---

### 更新申请状态 (需认证，仅救助者)
```
PUT /api/v1/adoptions/{id}/status
```

**请求体**:
```json
{
  "status": "approved",
  "reject_reason": ""
}
```

或拒绝:
```json
{
  "status": "rejected",
  "reject_reason": "您的居住环境不适合养犬"
}
```

**响应** (200 OK): 返回更新后的申请对象

---

## 健康检查

```
GET /health
```

**响应**: `{"status": "ok"}`

---

## 错误响应

**格式**:
```json
{
  "error": "错误描述信息"
}
```

**常见错误码**:
- 400 Bad Request - 请求参数错误
- 401 Unauthorized - 未授权/Token无效
- 403 Forbidden - 无权限访问
- 404 Not Found - 资源不存在
- 409 Conflict - 资源冲突(如邮箱已注册)
- 500 Internal Server Error - 服务器内部错误
