-- name: RestorationsServicePaginateRestorationsCount :one
SELECT COUNT(restorations.*)
FROM restorations
INNER JOIN executions ON executions.id = restorations.execution_id
INNER JOIN backups ON backups.id = executions.backup_id
LEFT JOIN databases ON databases.id = restorations.database_id
WHERE
(
  sqlc.narg('execution_id')::UUID IS NULL
  OR
  restorations.execution_id = sqlc.narg('execution_id')::UUID
)
AND
(
  sqlc.narg('database_id')::UUID IS NULL
  OR
  restorations.database_id = sqlc.narg('database_id')::UUID
);

-- name: RestorationsServicePaginateRestorations :many
SELECT
  restorations.id,
  restorations.execution_id,
  restorations.database_id,
  restorations.status,
  -- Truncate message to first 1000 chars for list view to prevent performance issues
  CASE
    WHEN LENGTH(restorations.message) > 1000 THEN
      SUBSTRING(restorations.message, 1, 1000) || '... (truncated)'
    ELSE
      restorations.message
  END AS message,
  restorations.started_at,
  restorations.updated_at,
  restorations.finished_at,
  databases.name AS database_name,
  backups.name AS backup_name
FROM restorations
INNER JOIN executions ON executions.id = restorations.execution_id
INNER JOIN backups ON backups.id = executions.backup_id
LEFT JOIN databases ON databases.id = restorations.database_id
WHERE
(
  sqlc.narg('execution_id')::UUID IS NULL
  OR
  restorations.execution_id = sqlc.narg('execution_id')::UUID
)
AND
(
  sqlc.narg('database_id')::UUID IS NULL
  OR
  restorations.database_id = sqlc.narg('database_id')::UUID
)
ORDER BY restorations.started_at DESC
LIMIT sqlc.arg('limit') OFFSET sqlc.arg('offset');
