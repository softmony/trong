package routes

import (
	"runtime"

	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"
)

func Status(route *routing.Router, _ *config.Config) {
	route.Get("/up/status", status)
}

func status(_ *web.Request) *web.Response {
	return web.JSON(map[string]any{
		"backend": map[string]string{
			"go":      runtime.Version(),
			"laravel": laravel.Version,
			"os":      runtime.GOOS,
			"arch":    runtime.GOARCH,
		},
	})
}
