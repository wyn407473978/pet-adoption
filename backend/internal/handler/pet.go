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

// PetHandler 宠物处理器
type PetHandler struct {
	petService *service.PetService
}

// NewPetHandler 创建宠物处理器
func NewPetHandler(petService *service.PetService) *PetHandler {
	return &PetHandler{petService: petService}
}

// CreatePet 创建宠物
func (h *PetHandler) CreatePet(c *gin.Context) {
	var req model.CreatePetRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	user, _ := c.Get("user")
	currentUser := user.(*model.User)

	pet, err := h.petService.Create(c.Request.Context(), currentUser.ID, &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to create pet"})
		return
	}

	c.JSON(http.StatusCreated, pet)
}

// GetPets 获取宠物列表
func (h *PetHandler) GetPets(c *gin.Context) {
	var req model.PetSearchRequest
	if err := c.ShouldBindQuery(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if req.Page < 1 {
		req.Page = 1
	}
	if req.PageSize < 1 || req.PageSize > 100 {
		req.PageSize = 20
	}

	pets, total, err := h.petService.List(c.Request.Context(), &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch pets"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"pets":      pets,
		"total":     total,
		"page":      req.Page,
		"page_size": req.PageSize,
	})
}

// GetPet 获取单个宠物
func (h *PetHandler) GetPet(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid pet id"})
		return
	}

	pet, err := h.petService.GetByID(c.Request.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrPetNotFound) {
			c.JSON(http.StatusNotFound, gin.H{"error": "pet not found"})
			return
		}
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to fetch pet"})
		return
	}

	c.JSON(http.StatusOK, pet)
}

// UpdatePet 更新宠物
func (h *PetHandler) UpdatePet(c *gin.Context) {
	idStr := c.Param("id")
	id, err := uuid.Parse(idStr)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid pet id"})
		return
	}

	existing, err := h.petService.GetByID(c.Request.Context(), id)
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

	if existing.RescuerID != currentUser.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "you can only update your own pets"})
		return
	}

	var req model.CreatePetRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	pet, err := h.petService.Update(c.Request.Context(), id, &req)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to update pet"})
		return
	}

	c.JSON(http.StatusOK, pet)
}
