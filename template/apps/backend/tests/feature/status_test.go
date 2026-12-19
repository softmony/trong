package feature_test

import (
	"runtime"
	"testing"

	laravel "go.laravel.com"

	"app/tests"
)

func TestTheStatusEndpointReportsGo(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/up/status").AssertOK().AssertJSON(map[string]any{
		"backend": map[string]string{
			"go":      runtime.Version(),
			"laravel": laravel.Version,
			"os":      runtime.GOOS,
			"arch":    runtime.GOARCH,
		},
	})
}
