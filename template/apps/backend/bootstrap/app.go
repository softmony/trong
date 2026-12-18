package bootstrap

import (
	"backend/routes"

	laravel "go.laravel.com"
)

func Options() laravel.Options {
	return laravel.Options{
		Routes: laravel.Routes{API: routes.API, Bare: routes.Status, Health: "/up"},
	}
}
