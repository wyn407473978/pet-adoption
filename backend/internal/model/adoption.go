package model

import (
	"time"

	"github.com/google/uuid"
)

// ApplicationStatus 申请状态
type ApplicationStatus string

const (
	AppStatusPending  ApplicationStatus = "pending"  // 待审核
	AppStatusApproved ApplicationStatus = "approved" // 已通过
	AppStatusRejected ApplicationStatus = "rejected" // 已拒绝
	AppStatusCancelled ApplicationStatus = "cancelled" // 已取消
)

// AdoptionApplication 领养申请模型
type AdoptionApplication struct {
	ID          uuid.UUID         `json:"id" db:"id"`
	PetID       uuid.UUID         `json:"pet_id" db:"pet_id"`
	AdopterID   uuid.UUID         `json:"adopter_id" db:"adopter_id"`
	Reason      string            `json:"reason" db:"reason"`
	Experience  string            `json:"experience" db:"experience"`
	HomeStatus  string            `json:"home_status" db:"home_status"`
	Status      ApplicationStatus `json:"status" db:"status"`
	RejectReason string           `json:"reject_reason,omitempty" db:"reject_reason"`
	CreatedAt   time.Time         `json:"created_at" db:"created_at"`
	UpdatedAt   time.Time         `json:"updated_at" db:"updated_at"`
}

// CreateApplicationRequest 创建申请请求
type CreateApplicationRequest struct {
	PetID      uuid.UUID `json:"pet_id" binding:"required"`
	Reason     string    `json:"reason" binding:"required"`
	Experience string    `json:"experience"`
	HomeStatus string    `json:"home_status" binding:"required"`
}

// UpdateApplicationStatusRequest 更新申请状态请求
type UpdateApplicationStatusRequest struct {
	Status      ApplicationStatus `json:"status" binding:"required,oneof=approved rejected"`
	RejectReason string           `json:"reject_reason,omitempty"`
}
