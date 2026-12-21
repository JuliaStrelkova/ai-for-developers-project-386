package calendar

import (
	"slices"
	"time"
)

// Interval is a half-open time range [Start, End).
type Interval struct {
	Start, End time.Time
}

// Slots returns every start the owner offers for a meeting of duration d, in ascending order:
// on work days of the booking window that begins today, on the SlotStep grid from DayStart,
// ending no later than DayEnd, and starting strictly after now. Times are in the owner's Location.
func (o Owner) Slots(d time.Duration, now time.Time) []Interval {
	now = now.In(o.Location)
	var slots []Interval
	for day := range o.WindowDays {
		midnight := time.Date(now.Year(), now.Month(), now.Day()+day, 0, 0, 0, 0, o.Location)
		if !slices.Contains(o.WorkDays, midnight.Weekday()) {
			continue
		}
		dayEnd := midnight.Add(o.DayEnd)
		for start := midnight.Add(o.DayStart); !start.Add(d).After(dayEnd); start = start.Add(o.SlotStep) {
			if start.After(now) {
				slots = append(slots, Interval{Start: start, End: start.Add(d)})
			}
		}
	}
	return slots
}
