package model

import (
	"time"

	"github.com/google/uuid"
)

// PetStatus 宠物状态
type PetStatus string

const (
	PetStatusAvailable PetStatus = "available" // 可领养
	PetStatusPending   PetStatus = "pending"   // 审核中
	PetStatusAdopted   PetStatus = "adopted"   // 已领养
)

// PetType 宠物类型
type PetType string

const (
	PetTypeDog  PetType = "dog"
	PetTypeCat  PetType = "cat"
	PetTypeBird PetType = "bird"
	PetTypeOther PetType = "other"
)

// Pet 宠物模型
type Pet struct {
	ID          uuid.UUID `json:"id" db:"id"`
	RescuerID   uuid.UUID `json:"rescuer_id" db:"rescuer_id"`
	Name        string    `json:"name" db:"name"`
	Type        PetType   `json:"type" db:"type"`
	Breed       string    `json:"breed" db:"breed"`
	Age         int       `json:"age" db:"age"` // 月龄
	Gender      string    `json:"gender" db:"gender"`
	Description string    `json:"description" db:"description"`
	Images      []string  `json:"images" db:"images"`
	Status      PetStatus `json:"status" db:"status"`
	Health      string    `json:"health" db:"health"` // 健康状况
	Location    string    `json:"location" db:"location"`
	CreatedAt   time.Time `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time `json:"updated_at" db:"updated_at"`
}

// CreatePetRequest 创建宠物请求
type CreatePetRequest struct {
	Name        string   `json:"name" binding:"required"`
	Type        PetType  `json:"type" binding:"required"`
	Breed       string   `json:"breed"`
	Age         int      `json:"age" binding:"required,min=0"`
	Gender      string   `json:"gender" binding:"required,oneof=male female"`
	Description string   `json:"description"`
	Images      []string `json:"images"`
	Health      string   `json:"health"`
	Location    string   `json:"location" binding:"required"`
}

// PetSearchRequest 宠物搜索请求
type PetSearchRequest struct {
	Type     PetType   `form:"type"`
	Breed    string    `form:"breed"`
	Gender   string    `form:"gender"`
	Status   PetStatus `form:"status"`
	Location string    `form:"location"`
	Page     int       `form:"page,default=1"`
	PageSize int       `form:"page_size,default=20"`
}
