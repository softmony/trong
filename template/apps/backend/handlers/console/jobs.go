package console

import (
	"net/http"

	"go.laravel.com/db"
	"go.laravel.com/web"
)

type jobRow struct {
	ID       int64  `json:"id"`
	Queue    string `json:"queue"`
	Payload  string `json:"payload"`
	Attempts int    `json:"attempts"`
}

func Jobs(r *web.Request) *web.Response {
	jobs, err := db.Table("jobs").
		Select("id", "queue", "payload", "attempts").
		OrderByDesc("id").
		Limit(100).
		Get[jobRow](r)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}
	if jobs == nil {
		jobs = []jobRow{}
	}
	for i := range jobs {
		if len(jobs[i].Payload) > 500 {
			jobs[i].Payload = jobs[i].Payload[:500] + "…"
		}
	}

	return web.JSON(map[string]any{"jobs": jobs})
}
