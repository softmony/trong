package bootstrap_test

import (
	"net/http/httptest"
	"testing"

	"backend/bootstrap"

	laravel "go.laravel.com"
)

func TestUp(t *testing.T) {
	t.Setenv("APP_ENV", "testing")
	t.Setenv("APP_URL", "http://localhost:8080")
	app, err := laravel.New(bootstrap.Options())
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = app.Close() })
	w := httptest.NewRecorder()
	app.ServeHTTP(w, httptest.NewRequest("GET", "http://localhost:8080/up", nil))
	if w.Code != 200 {
		t.Fatalf("up returned %d %.200s", w.Code, w.Body.String())
	}
}
