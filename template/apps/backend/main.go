package main

import (
	"backend/bootstrap"

	laravel "go.laravel.com"
)

func main() {
	laravel.Run(bootstrap.Options())
}
