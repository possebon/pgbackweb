package postgres

import (
	"strings"
	"testing"
)

func TestAddConnectionParams(t *testing.T) {
	client := New()

	tests := []struct {
		name       string
		connString string
		wantParams []string
	}{
		{
			name:       "connection string without existing params",
			connString: "postgresql://user:pass@localhost:5432/dbname",
			wantParams: []string{
				"keepalives=1",
				"keepalives_idle=30",
				"keepalives_interval=10",
				"keepalives_count=5",
				"connect_timeout=10",
			},
		},
		{
			name:       "connection string with existing params",
			connString: "postgresql://user:pass@localhost:5432/dbname?sslmode=disable",
			wantParams: []string{
				"keepalives=1",
				"keepalives_idle=30",
				"keepalives_interval=10",
				"keepalives_count=5",
				"connect_timeout=10",
				"sslmode=disable",
			},
		},
		{
			name:       "connection string with some keepalive params already set",
			connString: "postgresql://user:pass@localhost:5432/dbname?keepalives=1",
			wantParams: []string{
				"keepalives=1",
				"keepalives_idle=30",
				"keepalives_interval=10",
				"keepalives_count=5",
				"connect_timeout=10",
			},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			result := client.addConnectionParams(tt.connString)

			// Verify all expected parameters are present in the result
			for _, param := range tt.wantParams {
				if !strings.Contains(result, param) {
					t.Errorf("addConnectionParams() result missing parameter: %s\nGot: %s", param, result)
				}
			}

			// Verify the connection string is still valid (contains basic structure)
			if !strings.Contains(result, "postgresql://") && !strings.Contains(result, "host=") {
				t.Errorf("addConnectionParams() result doesn't look like a valid connection string: %s", result)
			}
		})
	}
}

func TestAddConnectionParams_PreservesExistingValues(t *testing.T) {
	client := New()

	// Test that if a parameter is already set, it's not overwritten
	connString := "postgresql://user:pass@localhost:5432/dbname?keepalives_idle=300"
	result := client.addConnectionParams(connString)

	// Should preserve the custom keepalives_idle value of 300
	if !strings.Contains(result, "keepalives_idle=300") {
		t.Errorf("addConnectionParams() should preserve existing keepalives_idle value, got: %s", result)
	}

	// Should still add other parameters
	if !strings.Contains(result, "keepalives=1") {
		t.Errorf("addConnectionParams() should add missing parameters, got: %s", result)
	}
}
