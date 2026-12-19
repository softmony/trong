package console

import (
	"net/http"

	"go.laravel.com/db"
	"go.laravel.com/schema"
	"go.laravel.com/web"
)

type tableRow struct {
	Name   string `json:"name"`
	Schema string `json:"schema"`
	Rows   int    `json:"rows"`
}

func Tables(r *web.Request) *web.Response {
	info, err := schema.Tables(r)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	out := make([]tableRow, 0, len(info))
	for _, t := range info {
		n, err := db.Table(t.Name).Count(r)
		if err != nil {
			return web.Abort(http.StatusInternalServerError)
		}
		out = append(out, tableRow{Name: t.Name, Schema: t.Schema, Rows: n})
	}

	return web.JSON(map[string]any{"tables": out})
}
