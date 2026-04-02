package repository

import (
	"context"
	"database/sql"
	"errors"

	"github.com/google/uuid"
	"github.com/lib/pq"
	"pet-adoption-backend/internal/model"
)

var ErrApplicationNotFound = errors.New("application not found")
var ErrDuplicateApplication = errors.New("duplicate application")

// AdoptionRepository 领养申请仓储层
type AdoptionRepository struct {
	db *sql.DB
}

// NewAdoptionRepository 创建领养申请仓储
func NewAdoptionRepository(db *sql.DB) *AdoptionRepository {
	return &AdoptionRepository{db: db}
}

// Create 创建领养申请
func (r *AdoptionRepository) Create(ctx context.Context, app *model.AdoptionApplication) error {
	query := `
		INSERT INTO adoption_applications (id, pet_id, adopter_id, reason, experience, home_status, status, reject_reason, created_at, updated_at)
		VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
	`
	_, err := r.db.ExecContext(ctx, query,
		app.ID, app.PetID, app.AdopterID, app.Reason, app.Experience,
		app.HomeStatus, app.Status, app.RejectReason, app.CreatedAt, app.UpdatedAt,
	)
	if err != nil {
		if pqErr, ok := err.(*pq.Error); ok && pqErr.Code == "23505" {
			return ErrDuplicateApplication
		}
		return err
	}
	return nil
}

// GetByID 根据ID获取申请
func (r *AdoptionRepository) GetByID(ctx context.Context, id uuid.UUID) (*model.AdoptionApplication, error) {
	query := `
		SELECT id, pet_id, adopter_id, reason, experience, home_status, status, reject_reason, created_at, updated_at
		FROM adoption_applications WHERE id = $1
	`
	app := &model.AdoptionApplication{}
	var rejectReason sql.NullString
	err := r.db.QueryRowContext(ctx, query, id).Scan(
		&app.ID, &app.PetID, &app.AdopterID, &app.Reason, &app.Experience,
		&app.HomeStatus, &app.Status, &rejectReason, &app.CreatedAt, &app.UpdatedAt,
	)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, ErrApplicationNotFound
		}
		return nil, err
	}
	if rejectReason.Valid {
		app.RejectReason = rejectReason.String
	}
	return app, nil
}

// ListByAdopter 获取用户的申请列表
func (r *AdoptionRepository) ListByAdopter(ctx context.Context, adopterID uuid.UUID) ([]*model.AdoptionApplication, error) {
	query := `
		SELECT id, pet_id, adopter_id, reason, experience, home_status, status, reject_reason, created_at, updated_at
		FROM adoption_applications WHERE adopter_id = $1 ORDER BY created_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query, adopterID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var apps []*model.AdoptionApplication
	for rows.Next() {
		app := &model.AdoptionApplication{}
		var rejectReason sql.NullString
		err := rows.Scan(
			&app.ID, &app.PetID, &app.AdopterID, &app.Reason, &app.Experience,
			&app.HomeStatus, &app.Status, &rejectReason, &app.CreatedAt, &app.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		if rejectReason.Valid {
			app.RejectReason = rejectReason.String
		}
		apps = append(apps, app)
	}
	return apps, nil
}

// ListByPet 获取宠物的申请列表
func (r *AdoptionRepository) ListByPet(ctx context.Context, petID uuid.UUID) ([]*model.AdoptionApplication, error) {
	query := `
		SELECT id, pet_id, adopter_id, reason, experience, home_status, status, reject_reason, created_at, updated_at
		FROM adoption_applications WHERE pet_id = $1 ORDER BY created_at DESC
	`
	rows, err := r.db.QueryContext(ctx, query, petID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var apps []*model.AdoptionApplication
	for rows.Next() {
		app := &model.AdoptionApplication{}
		var rejectReason sql.NullString
		err := rows.Scan(
			&app.ID, &app.PetID, &app.AdopterID, &app.Reason, &app.Experience,
			&app.HomeStatus, &app.Status, &rejectReason, &app.CreatedAt, &app.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}
		if rejectReason.Valid {
			app.RejectReason = rejectReason.String
		}
		apps = append(apps, app)
	}
	return apps, nil
}

// UpdateStatus 更新申请状态
func (r *AdoptionRepository) UpdateStatus(ctx context.Context, id uuid.UUID, status model.ApplicationStatus, rejectReason string) error {
	query := `UPDATE adoption_applications SET status=$1, reject_reason=$2, updated_at=NOW() WHERE id = $3`
	_, err := r.db.ExecContext(ctx, query, status, rejectReason, id)
	return err
}
