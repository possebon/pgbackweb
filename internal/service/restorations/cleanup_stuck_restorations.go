package restorations

import (
	"context"
	"database/sql"
	"time"

	"github.com/eduardolat/pgbackweb/internal/logger"
)

// CleanupStuckRestorations marks restorations that have been running for more than 2 hours as failed.
// This should be called periodically (e.g., every hour) to clean up stuck restorations.
func (s *Service) CleanupStuckRestorations(ctx context.Context) error {
	// Restorations running for more than 2 hours are considered stuck
	stuckThreshold := time.Now().Add(-2 * time.Hour)

	query := `
		UPDATE restorations
		SET
			status = 'failed',
			message = 'Restoration timed out after 2 hours and was automatically cancelled',
			finished_at = NOW(),
			updated_at = NOW()
		WHERE
			status = 'running'
			AND started_at < $1
			AND finished_at IS NULL
		RETURNING id
	`

	rows, err := s.dbgen.QueryContext(ctx, query, stuckThreshold)
	if err != nil {
		logger.Error("error cleaning up stuck restorations", logger.KV{
			"error": err.Error(),
		})
		return err
	}
	defer rows.Close()

	count := 0
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			logger.Error("error scanning restoration ID", logger.KV{
				"error": err.Error(),
			})
			continue
		}
		count++
		logger.Info("cleaned up stuck restoration", logger.KV{
			"restoration_id": id,
		})
	}

	if count > 0 {
		logger.Info("stuck restorations cleanup completed", logger.KV{
			"count": count,
		})
	}

	return nil
}

// CancelRestoration cancels a running restoration by marking it as failed.
// This allows users to manually cancel stuck restorations.
func (s *Service) CancelRestoration(ctx context.Context, restorationID string) error {
	query := `
		UPDATE restorations
		SET
			status = 'failed',
			message = 'Restoration cancelled by user',
			finished_at = NOW(),
			updated_at = NOW()
		WHERE
			id = $1::UUID
			AND status = 'running'
			AND finished_at IS NULL
		RETURNING id
	`

	var id string
	err := s.dbgen.QueryRowContext(ctx, query, restorationID).Scan(&id)
	if err != nil {
		if err == sql.ErrNoRows {
			return nil // Already finished or doesn't exist
		}
		logger.Error("error cancelling restoration", logger.KV{
			"restoration_id": restorationID,
			"error":          err.Error(),
		})
		return err
	}

	logger.Info("restoration cancelled", logger.KV{
		"restoration_id": id,
	})

	return nil
}
