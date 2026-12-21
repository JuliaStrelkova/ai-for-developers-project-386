package calendar

import (
	"errors"
	"sync"
	"time"
)

// EventType is a meeting template the owner publishes and guests book.
type EventType struct {
	ID          string
	Title       string
	Description string
	Duration    time.Duration
}

// ErrEventTypeExists means an event type with the same ID is already stored.
var ErrEventTypeExists = errors.New("event type already exists")

// Store keeps the calendar in process memory: a restart loses everything.
type Store struct {
	mu         sync.Mutex
	eventTypes []EventType
}

// NewStore returns an empty store.
func NewStore() *Store {
	return &Store{}
}

// AddEventType stores et, or returns ErrEventTypeExists if its ID is taken.
func (s *Store) AddEventType(et EventType) error {
	s.mu.Lock()
	defer s.mu.Unlock()
	if _, ok := s.find(et.ID); ok {
		return ErrEventTypeExists
	}
	s.eventTypes = append(s.eventTypes, et)
	return nil
}

// EventTypes returns all event types in creation order.
func (s *Store) EventTypes() []EventType {
	s.mu.Lock()
	defer s.mu.Unlock()
	return append([]EventType(nil), s.eventTypes...)
}

// EventType returns the event type with the given ID.
func (s *Store) EventType(id string) (EventType, bool) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.find(id)
}

func (s *Store) find(id string) (EventType, bool) {
	for _, et := range s.eventTypes {
		if et.ID == id {
			return et, true
		}
	}
	return EventType{}, false
}
