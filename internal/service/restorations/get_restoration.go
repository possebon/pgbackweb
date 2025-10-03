package restorations

import (
	"context"

	"github.com/eduardolat/pgbackweb/internal/database/dbgen"
	"github.com/google/uuid"
)

func (s *Service) GetRestoration(
	ctx context.Context, id uuid.UUID,
) (dbgen.RestorationsServiceGetRestorationRow, error) {
	return s.dbgen.RestorationsServiceGetRestoration(ctx, id.String())
}
