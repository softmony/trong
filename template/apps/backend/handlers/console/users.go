package console

import (
	"net/http"
	"strings"
	"time"

	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/web"

	"app/models"
)

type storeUser struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

func Users(r *web.Request) *web.Response {
	users, err := db.Table("users").OrderByDesc("id").Get[models.User](r)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}
	if users == nil {
		users = []models.User{}
	}

	return web.JSON(map[string]any{"users": users})
}

func StoreUser(r *web.Request) *web.Response {
	in, err := r.JSON[storeUser]()
	if err != nil {
		return web.Fail(err)
	}
	in.Name = strings.TrimSpace(in.Name)
	in.Email = strings.TrimSpace(in.Email)
	if in.Name == "" || in.Email == "" || in.Password == "" {
		return web.JSON(map[string]string{"error": "name, email and password are required"}).
			WithStatus(http.StatusUnprocessableEntity)
	}

	taken, err := db.Table("users").WhereEq("email", in.Email).Exists(r)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}
	if taken {
		return web.JSON(map[string]string{"error": "email already exists"}).
			WithStatus(http.StatusUnprocessableEntity)
	}

	hashed, err := hash.Make(r, in.Password)
	if err != nil {
		return web.Fail(err)
	}

	now := time.Now().UTC()
	if err := db.Table("users").Insert(r, db.Values{
		"name":       in.Name,
		"email":      in.Email,
		"password":   hashed,
		"created_at": now,
		"updated_at": now,
	}); err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	user, err := db.Table("users").WhereEq("email", in.Email).First[models.User](r)
	if err != nil {
		return web.Abort(http.StatusInternalServerError)
	}

	return web.JSON(map[string]any{"user": user}).WithStatus(http.StatusCreated)
}
