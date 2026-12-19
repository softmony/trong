package routes

import (
	laravel "go.laravel.com"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/console"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Get("/version", version)

	route.Get("/console/containers", console.Containers)
	route.Get("/console/tables", console.Tables)
	route.Get("/console/jobs", console.Jobs)
	route.Get("/console/users", console.Users)
	route.Post("/console/users", console.StoreUser)
}

func version(*web.Request) *web.Response {
	return web.JSON(map[string]string{"laravel": laravel.Version})
}
