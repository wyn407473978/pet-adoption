package handler

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"pet-adoption-backend/internal/model"
	"pet-adoption-backend/internal/repository"
	"pet-adoption-backend/internal/service"
)

// AdoptionHandler 领养申请处理器
type AdoptionHandler struct {
	adoptionService *service.AdoptionService
	petService      *service.PetService
}

// NewAdoptionHandler 创建领养申请处理器
func NewAdoptionHandler(adoptionService *service.AdoptionService, petService *service.PetService) *AdoptionHandler {
	return &AdoptionHandler{
		adoptionService: adoptionService,
		petService:      petService,
	}
}

// CreateApplication 创建领养申请
func (h *AdoptionHandler) CreateApplication(c *gin.Context) {
	var req model.CreateApplicationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, _ := c.Get("user")
	currentUser := user.(*model.User)

	app, err := h.adoptionService.Create(c.Request.Context(), currentUser.ID, &req)
	if err != nil {
		if errors.Is(err, repository.ErrDuplicateApplication) {
			c.JSON(http.StatusConflict, gin.H{"error": "you have already applied for this pet"})
			return
		}
		if err.Error() == "pet not found" {
			c.JSON(http.StatusNotFound, gin.H{"error": "pet not found"})
			return
		}
		if err.Error() == "pet is not available for adoption" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "pet is not available for adoption"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create application"})
		return
	}

	c.JSON(http.StatusCreated, app)
}

// GetMyApplications 获取我的申请
func (h *AdoptionHandler) GetMyApplications(c *gin.Context) {
	user, _ := c.Get("user")
	currentUser := user.(*model.User)

	apps, err := h.adoptionService.GetMyApplications(c.Request.Context(), currentUser.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch applications"})
		return
	}

	c.JSON(http.StatusOK, apps)
}

// GetApplicationsForPet 获取宠物收到的申请
func (h *AdoptionHandler) GetApplicationsForPet(c *gin.Context) {
	petIDStr := c.Param("pet_id")
	petID, err := uuid.Parse(petIDStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid pet id"})
		return
	}

	pet, err := h.petService.GetByID(c.Request.Context(), petID)
	if err != nil {
		if errors.Is(err, repository.ErrPetNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "pet not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch pet"})
		return
	}

	user, _ := c.Get("user")
	currentUser := user.(*model.User)

	if pet.RescuerID != currentUser.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "you can only view applications for your own pets"})
		return
	}

	apps, err := h.adoptionService.GetApplicationsForPet(c.Request.Context(), petID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch applications"})
		return
	}

	c.JSON(http.StatusOK, apps)
}

// UpdateApplicationStatus 更新申请状态
func (h *AdoptionHandler) UpdateApplicationStatus(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid application id"})
		return
	}

	app, err := h.adoptionService.GetByID(c.Request.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrApplicationNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "application not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch application"})
		return
	}

	pet, err := h.petService.GetByID(c.Request.Context(), app.PetID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch pet"})
		return
	}

	user, _ := c.Get("user")
	currentUser := user.(*model.User)

	if pet.RescuerID != currentUser.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "only the rescuer can update application status"})
		return
	}

	var req model.UpdateApplicationStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	updatedApp, err := h.adoptionService.UpdateStatus(c.Request.Context(), id, &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update application status"})
		return
	}

	c.JSON(http.StatusOK, updatedApp)
}
