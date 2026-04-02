package model

import (
	"time"

	"github.com/google/uuid"
)

// UserRole 用户角色
type UserRole string

const (
	RoleRescuer UserRole = "rescuer" // 救助者
	RoleAdopter UserRole = "adopter" // 领养者
	RoleAdmin   UserRole = "admin"   // 管理员
)

// User 用户模型
type User struct {
	ID           uuid.UUID `json:"id" db:"id"`
	Email        string    `json:"email" db:"email"`
	PasswordHash string    `json:"-" db:"password_hash"`
	Nickname     string    `json:"nickname" db:"nickname"`
	Phone        string    `json:"phone" db:"phone"`
	Avatar       string    `json:"avatar" db:"avatar"`
	Role         UserRole  `json:"role" db:"role"`
	CreatedAt    time.Time `json:"created_at" db:"created_at"`
	UpdatedAt    time.Time `json:"updated_at" db:"updated_at"`
}

// RegisterRequest 注册请求
type RegisterRequest struct {
	Email    string   `json:"email" binding:"required,email"`
	Password string   `json:"password" binding:"required,min=6"`
	Nickname string   `json:"nickname" binding:"required"`
	Role     UserRole `json:"role" binding:"required,oneof=rescuer adopter"`
}

// LoginRequest 登录请求
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

// LoginResponse 登录响应
type LoginResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}
