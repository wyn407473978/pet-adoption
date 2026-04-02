package service

import (
	"context"
	"errors"
	"time"

	"github.com/google/uuid"
	"pet-adoption-backend/internal/model"
	"pet-adoption-backend/internal/repository"
)

// AdoptionService 领养申请服务层
type AdoptionService struct {
	appRepo *repository.AdoptionRepository
	petRepo *repository.PetRepository
}

// NewAdoptionService 创建领养申请服务
func NewAdoptionService(appRepo *repository.AdoptionRepository, petRepo *repository.PetRepository) *AdoptionService {
	return &AdoptionService{
		appRepo: appRepo,
		petRepo: petRepo,
	}
}

// Create 创建领养申请
func (s *AdoptionService) Create(ctx context.Context, adopterID uuid.UUID, req *model.CreateApplicationRequest) (*model.AdoptionApplication, error) {
	pet, err := s.petRepo.GetByID(ctx, req.PetID)
	if err != nil {
		return nil, errors.New("pet not found")
	}
	if pet.Status != model.PetStatusAvailable {
		return nil, errors.New("pet is not available for adoption")
	}

	now := time.Now()
	app := &model.AdoptionApplication{
		ID:         uuid.New(),
		PetID:      req.PetID,
		AdopterID:  adopterID,
		Reason:     req.Reason,
		Experience: req.Experience,
		HomeStatus: req.HomeStatus,
		Status:     model.AppStatusPending,
		CreatedAt:  now,
		UpdatedAt:  now,
	}

	if err := s.appRepo.Create(ctx, app); err != nil {
		return nil, err
	}
	return app, nil
}

// GetByID 获取申请
func (s *AdoptionService) GetByID(ctx context.Context, id uuid.UUID) (*model.AdoptionApplication, error) {
	return s.appRepo.GetByID(ctx, id)
}

// GetMyApplications 获取我的申请
func (s *AdoptionService) GetMyApplications(ctx context.Context, adopterID uuid.UUID) ([]*model.AdoptionApplication, error) {
	return s.appRepo.ListByAdopter(ctx, adopterID)
}

// GetApplicationsForPet 获取宠物收到的申请
func (s *AdoptionService) GetApplicationsForPet(ctx context.Context, petID uuid.UUID) ([]*model.AdoptionApplication, error) {
	return s.appRepo.ListByPet(ctx, petID)
}

// UpdateStatus 更新申请状态
func (s *AdoptionService) UpdateStatus(ctx context.Context, appID uuid.UUID, req *model.UpdateApplicationStatusRequest) (*model.AdoptionApplication, error) {
	app, err := s.appRepo.GetByID(ctx, appID)
	if err != nil {
		return nil, err
	}

	app.Status = req.Status
	app.RejectReason = req.RejectReason
	app.UpdatedAt = time.Now()

	if err := s.appRepo.UpdateStatus(ctx, appID, req.Status, req.RejectReason); err != nil {
		return nil, err
	}

	// 如果申请被批准，更新宠物状态为已领养
	if req.Status == model.AppStatusApproved {
		if err := s.petRepo.UpdateStatus(ctx, app.PetID, model.PetStatusAdopted); err != nil {
			return nil, err
		}
	}

	return app, nil
}
