package server_test

import (
	"net/http/httptest"
	"testing"

	"github.com/JuliaStrelkova/ai-for-developers-project-386/backend/internal/api"
	"github.com/JuliaStrelkova/ai-for-developers-project-386/backend/internal/server"
)

func TestHealth(t *testing.T) {
	srv, err := api.NewServer(&server.Handler{})
	if err != nil {
		t.Fatal(err)
	}
	ts := httptest.NewServer(srv)
	defer ts.Close()

	client, err := api.NewClient(ts.URL, api.WithClient(ts.Client()))
	if err != nil {
		t.Fatal(err)
	}
	got, err := client.GetHealth(t.Context())
	if err != nil {
		t.Fatal(err)
	}
	if got.Status != api.HealthStatusOk {
		t.Fatalf("status = %q, want %q", got.Status, api.HealthStatusOk)
	}
}
