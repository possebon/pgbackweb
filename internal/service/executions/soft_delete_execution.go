package executions

import (
	"context"
	"database/sql"
	"errors"

	"github.com/eduardolat/pgbackweb/internal/database/dbgen"
	"github.com/eduardolat/pgbackweb/internal/logger"
	"github.com/google/uuid"
)

func (s *Service) SoftDeleteExecution(
	ctx context.Context, executionID uuid.UUID,
) error {
	execution, err := s.dbgen.ExecutionsServiceGetExecutionForSoftDelete(
		ctx, dbgen.ExecutionsServiceGetExecutionForSoftDeleteParams{
			ExecutionID:   executionID,
			EncryptionKey: s.env.PBW_ENCRYPTION_KEY,
		},
	)
	if err != nil && errors.Is(err, sql.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}

	// Attempt to delete the physical file if a path exists
	// We don't fail the entire operation if file deletion fails,
	// as the file might already be deleted manually or missing
	if execution.ExecutionPath.Valid && !execution.BackupIsLocal {
		err := s.ints.StorageClient.S3Delete(
			execution.DecryptedDestinationAccessKey, execution.DecryptedDestinationSecretKey,
			execution.DestinationRegion.String, execution.DestinationEndpoint.String,
			execution.DestinationBucketName.String, execution.ExecutionPath.String,
		)
		if err != nil {
			// Log the error but continue with database cleanup
			// S3Delete is generally idempotent for missing objects
			logger.Error(
				"error deleting S3 file, will still clean up database entry",
				logger.KV{
					"execution_id": executionID.String(),
					"path":         execution.ExecutionPath.String,
					"error":        err,
				},
			)
		}
	}

	if execution.ExecutionPath.Valid && execution.BackupIsLocal {
		err := s.ints.StorageClient.LocalDelete(execution.ExecutionPath.String)
		if err != nil {
			// Log the error but continue with database cleanup
			// LocalDelete now returns nil for missing files (handled via os.IsNotExist)
			logger.Error(
				"error deleting local file, will still clean up database entry",
				logger.KV{
					"execution_id": executionID.String(),
					"path":         execution.ExecutionPath.String,
					"error":        err,
				},
			)
		}
	}

	// Always mark the execution as deleted in the database,
	// even if physical file deletion failed or file was missing
	return s.dbgen.ExecutionsServiceSoftDeleteExecution(ctx, executionID)
}
