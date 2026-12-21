// Package server implements the API handlers generated from the contract.
package server

import (
	"context"

	"github.com/JuliaStrelkova/ai-for-developers-project-386/backend/internal/api"
)

// Handler implements api.Handler.
type Handler struct{}

var _ api.Handler = (*Handler)(nil)

// GetHealth reports that the service is up.
func (*Handler) GetHealth(context.Context) (*api.Health, error) {
	return &api.Health{Status: api.HealthStatusOk}, nil
}
