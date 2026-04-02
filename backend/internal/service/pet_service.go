package service

import (
	"context"
	"time"

	"github.com/google/uuid"
	"pet-adoption-backend/internal/model"
	"pet-adoption-backend/internal/repository"
)

// PetService 宠物服务层
type PetService struct {
	petRepo *repository.PetRepository
}

// NewPetService 创建宠物服务
func NewPetService(petRepo *repository.PetRepository) *PetService {
	return &PetService{petRepo: petRepo}
}

// Create 创建宠物
func (s *PetService) Create(ctx context.Context, rescuerID uuid.UUID, req *model.CreatePetRequest) (*model.Pet, error) {
	now := time.Now()
	pet := &model.Pet{
		ID:          uuid.New(),
		RescuerID:   rescuerID,
		Name:        req.Name,
		Type:        req.Type,
		Breed:       req.Breed,
		Age:         req.Age,
		Gender:      req.Gender,
		Description: req.Description,
		Images:      req.Images,
		Status:      model.PetStatusAvailable,
		Health:      req.Health,
		Location:    req.Location,
		CreatedAt:   now,
		UpdatedAt:   now,
	}

	if err := s.petRepo.Create(ctx, pet); err != nil {
		return nil, err
	}
	return pet, nil
}

// GetByID 获取宠物
func (s *PetService) GetByID(ctx context.Context, id uuid.UUID) (*model.Pet, error) {
	return s.petRepo.GetByID(ctx, id)
}

// List 获取宠物列表
func (s *PetService) List(ctx context.Context, req *model.PetSearchRequest) ([]*model.Pet, int, error) {
	filter := repository.ListFilter{
		Type:     string(req.Type),
		Breed:    req.Breed,
		Gender:   req.Gender,
		Status:   string(req.Status),
		Location: req.Location,
		Page:     req.Page,
		PageSize: req.PageSize,
	}
	return s.petRepo.List(ctx, filter)
}

// Update 更新宠物
func (s *PetService) Update(ctx context.Context, id uuid.UUID, req *model.CreatePetRequest) (*model.Pet, error) {
	pet, err := s.petRepo.GetByID(ctx, id)
	if err != nil {
		return nil, err
	}

	pet.Name = req.Name
	pet.Type = req.Type
	pet.Breed = req.Breed
	pet.Age = req.Age
	pet.Gender = req.Gender
	pet.Description = req.Description
	pet.Images = req.Images
	pet.Health = req.Health
	pet.Location = req.Location
	pet.UpdatedAt = time.Now()

	if err := s.petRepo.Update(ctx, pet); err != nil {
		return nil, err
	}
	return pet, nil
}

// UpdateStatus 更新宠物状态
func (s *PetService) UpdateStatus(ctx context.Context, id uuid.UUID, status model.PetStatus) error {
	return s.petRepo.UpdateStatus(ctx, id, status)
}
