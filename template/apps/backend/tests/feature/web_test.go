package feature_test

import (
	"net/http"
	"testing"

	"app/tests"
)

func TestWebFallbackIsNotFound(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertStatus(http.StatusNotFound)
}
