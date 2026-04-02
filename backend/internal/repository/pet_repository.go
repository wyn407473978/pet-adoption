package repository

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"strings"

	"github.com/google/uuid"
	"pet-adoption-backend/internal/model"
)

// PetRepository 宠物仓储层
type PetRepository struct {
	db *sql.DB
}

var ErrPetNotFound = errors.New("pet not found")

// NewPetRepository 创建宠物仓储
func NewPetRepository(db *sql.DB) *PetRepository {
	return &PetRepository{db: db}
}

// Create 创建宠物
func (r *PetRepository) Create(ctx context.Context, pet *model.Pet) error {
	query := `
		INSERT INTO pets (id, rescuer_id, name, type, breed, age, gender, description, images, status, health, location, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
	`
	_, err := r.db.ExecContext(ctx, query,
		pet.ID, pet.RescuerID, pet.Name, pet.Type, pet.Breed, pet.Age,
		pet.Gender, pet.Description, pet.Images, pet.Status, pet.Health,
		pet.Location, pet.CreatedAt, pet.UpdatedAt,
	)
	return err
}

// GetByID 根据ID获取宠物
func (r *PetRepository) GetByID(ctx context.Context, id uuid.UUID) (*model.Pet, error) {
	query := `
		SELECT id, rescuer_id, name, type, breed, age, gender, description, images, status, health, location, created_at, updated_at
		FROM pets WHERE id = $1
	`
	pet := &model.Pet{}
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&pet.ID, &pet.RescuerID, &pet.Name, &pet.Type, &pet.Breed, &pet.Age,
		&pet.Gender, &pet.Description, &pet.Images, &pet.Status, &pet.Health,
		&pet.Location, &pet.CreatedAt, &pet.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrPetNotFound
		}
		return nil, err
	}
	return pet, nil
}

// Update 更新宠物
func (r *PetRepository) Update(ctx context.Context, pet *model.Pet) error {
	query := `
		UPDATE pets SET name=$1, type=$2, breed=$3, age=$4, gender=$5, description=$6, images=$7, status=$8, health=$9, location=$10, updated_at=$11
		WHERE id = $12
	`
	_, err := r.db.ExecContext(ctx, query,
		pet.Name, pet.Type, pet.Breed, pet.Age, pet.Gender,
		pet.Description, pet.Images, pet.Status, pet.Health,
		pet.Location, pet.UpdatedAt, pet.ID,
	)
	return err
}

// ListFilter 宠物列表筛选条件
type ListFilter struct {
	Type     string
	Breed    string
	Gender   string
	Status   string
	Location string
	Page     int
	PageSize int
}

// List 获取宠物列表（支持筛选分页）
func (r *PetRepository) List(ctx context.Context, filter ListFilter) ([]*model.Pet, int, error) {
	var conditions []string
	var args []interface{}
	argIdx := 1

	if filter.Type != "" {
		conditions = append(conditions, fmt.Sprintf("type = $%d", argIdx))
		args = append(args, filter.Type)
		argIdx++
	}
	if filter.Breed != "" {
		conditions = append(conditions, fmt.Sprintf("breed ILIKE $%d", argIdx))
		args = append(args, "%"+filter.Breed+"%")
		argIdx++
	}
	if filter.Gender != "" {
		conditions = append(conditions, fmt.Sprintf("gender = $%d", argIdx))
		args = append(args, filter.Gender)
		argIdx++
	}
	if filter.Status != "" {
		conditions = append(conditions, fmt.Sprintf("status = $%d", argIdx))
		args = append(args, filter.Status)
		argIdx++
	}
	if filter.Location != "" {
		conditions = append(conditions, fmt.Sprintf("location ILIKE $%d", argIdx))
		args = append(args, "%"+filter.Location+"%")
		argIdx++
	}

	whereClause := ""
	if len(conditions) > 0 {
		whereClause = "WHERE " + strings.Join(conditions, " AND ")
	}

	// Count total
	countQuery := "SELECT COUNT(*) FROM pets " + whereClause
	var total int
	if err := r.db.QueryRowContext(ctx, countQuery, args...).Scan(&total); err != nil {
		return nil, 0, err
	}

	// Fetch page
	offset := (filter.Page - 1) * filter.PageSize
	selectQuery := fmt.Sprintf(
		`SELECT id, rescuer_id, name, type, breed, age, gender, description, images, status, health, location, created_at, updated_at 
		 FROM pets %s ORDER BY created_at DESC LIMIT $%d OFFSET $%d`,
		whereClause, argIdx, argIdx+1,
	)
	args = append(args, filter.PageSize, offset)

	rows, err := r.db.QueryContext(ctx, selectQuery, args...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()

	var pets []*model.Pet
	for rows.Next() {
		pet := &model.Pet{}
		err := rows.Scan(
			&pet.ID, &pet.RescuerID, &pet.Name, &pet.Type, &pet.Breed, &pet.Age,
			&pet.Gender, &pet.Description, &pet.Images, &pet.Status, &pet.Health,
			&pet.Location, &pet.CreatedAt, &pet.UpdatedAt,
		)
		if err != nil {
			return nil, 0, err
		}
		pets = append(pets, pet)
	}

	return pets, total, nil
}

// UpdateStatus 更新宠物状态
func (r *PetRepository) UpdateStatus(ctx context.Context, id uuid.UUID, status model.PetStatus) error {
	query := `UPDATE pets SET status=$1, updated_at=NOW() WHERE id = $2`
	_, err := r.db.ExecContext(ctx, query, status, id)
	return err
}
