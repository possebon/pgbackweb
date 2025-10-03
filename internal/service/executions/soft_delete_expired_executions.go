package executions

import (
	"context"

	"github.com/eduardolat/pgbackweb/internal/logger"
)

func (s *Service) SoftDeleteExpiredExecutions() {
	ctx := context.Background()

	expiredExecutions, err := s.dbgen.ExecutionsServiceGetExpiredExecutions(ctx)
	if err != nil {
		logger.Error(
			"error getting expired executions",
			logger.KV{"error": err},
		)
		return
	}

	if len(expiredExecutions) == 0 {
		logger.Info("no expired executions to delete")
		return
	}

	successCount := 0
	errorCount := 0

	for _, execution := range expiredExecutions {
		if err := s.SoftDeleteExecution(ctx, execution.ID); err != nil {
			errorCount++
			logger.Error(
				"error soft deleting expired execution",
				logger.KV{"id": execution.ID.String(), "error": err},
			)
			// Continue processing other executions instead of stopping
			continue
		}
		successCount++
	}

	logger.Info(
		"expired executions cleanup completed",
		logger.KV{
			"total":   len(expiredExecutions),
			"success": successCount,
			"errors":  errorCount,
		},
	)
}
