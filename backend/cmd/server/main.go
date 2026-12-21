// Command server runs the call booking API.
package main

import (
	"log/slog"
	"net/http"
	"os"
	"time"

	"github.com/JuliaStrelkova/ai-for-developers-project-386/backend/internal/api"
	"github.com/JuliaStrelkova/ai-for-developers-project-386/backend/internal/server"
)

func main() {
	if err := run(); err != nil {
		slog.Error("server stopped", "err", err)
		os.Exit(1)
	}
}

func run() error {
	srv, err := api.NewServer(&server.Handler{})
	if err != nil {
		return err
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	httpSrv := &http.Server{Addr: ":" + port, Handler: srv, ReadHeaderTimeout: 5 * time.Second}
	slog.Info("listening", "addr", httpSrv.Addr)
	return httpSrv.ListenAndServe()
}
