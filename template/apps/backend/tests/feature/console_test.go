package feature_test

import (
	"testing"

	"app/tests"
)

func TestConsoleListsContainers(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/console/containers").AssertOK()
}

func TestConsoleListsTables(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/console/tables").AssertOK().AssertSee("users")
}

func TestConsoleListsJobs(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/console/jobs").AssertOK()
}

func TestConsoleListsUsers(t *testing.T) {
	client := tests.New(t)

	client.GetJSON("/api/console/users").AssertOK()
}

func TestConsoleCreatesAUser(t *testing.T) {
	client := tests.New(t)

	client.PostJSON("/api/console/users", map[string]string{
		"name":     "Ada Lovelace",
		"email":    "ada@example.com",
		"password": "password12",
	}).AssertCreated()

	client.PostJSON("/api/console/users", map[string]string{
		"name":     "Ada Lovelace",
		"email":    "ada@example.com",
		"password": "password12",
	}).AssertUnprocessable()
}
