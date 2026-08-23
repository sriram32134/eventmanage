import React, { useState, useEffect } from 'react';
import API from '../api/axiosInstance';
import PostCard from '../components/cards/PostCard';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin, Clock } from 'lucide-react';

const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date(2026, 7, 1)); // Default August 2026 or current date
  const [events, setEvents] = useState([]);
  const [selectedDateEvents, setSelectedDateEvents] = useState([]);
  const [selectedDayNumber, setSelectedDayNumber] = useState(null);
  const [loading, setLoading] = useState(true);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  useEffect(() => {
    fetchMonthEvents(currentDate.getMonth() + 1, currentDate.getFullYear());
  }, [currentDate]);

  const fetchMonthEvents = async (month, year) => {
    try {
      setLoading(true);
      const res = await API.get(`/calendar?month=${month}&year=${year}`);
      setEvents(res.data.events || []);
      setSelectedDateEvents([]);
      setSelectedDayNumber(null);
    } catch (err) {
      console.error('Error fetching calendar events:', err);
    } finally {
      setLoading(false);
    }
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  // Helper calculation for calendar grid
  const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

  // Filter events for a given day
  const getEventsForDay = (day) => {
    return events.filter(e => {
      const d = new Date(e.event_date);
      return d.getDate() === day && d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear();
    });
  };

  const handleSelectDay = (day) => {
    const dayEvents = getEventsForDay(day);
    setSelectedDayNumber(day);
    setSelectedDateEvents(dayEvents);
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="fw-bold brand-font text-dark mb-1 d-flex align-items-center gap-2">
            <CalendarIcon className="text-primary" size={26} /> Event Calendar
          </h3>
          <p className="text-muted small mb-0">View scheduled college activities, workshops, sports, and hackathons by date</p>
        </div>

        {/* Month Navigation */}
        <div className="d-flex align-items-center gap-2 bg-white p-2 rounded-3 border shadow-sm">
          <button onClick={prevMonth} className="btn btn-sm btn-light border-0"><ChevronLeft size={18} /></button>
          <span className="fw-bold px-2 text-dark" style={{ minWidth: '130px', textAlign: 'center' }}>
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button onClick={nextMonth} className="btn btn-sm btn-light border-0"><ChevronRight size={18} /></button>
        </div>
      </div>

      <div className="row g-4">
        {/* Calendar Grid Box */}
        <div className="col-lg-8">
          <div className="card card-college border-0 p-3 shadow-sm bg-white">
            <div className="calendar-grid mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
                <div key={i} className="calendar-day-header">{d}</div>
              ))}
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
              </div>
            ) : (
              <div className="calendar-grid">
                {/* Empty cells before 1st day */}
                {Array.from({ length: firstDay }).map((_, i) => (
                  <div key={`empty-${i}`} className="calendar-day-cell bg-light border-0 opacity-50"></div>
                ))}

                {/* Day cells */}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dayEvents = getEventsForDay(day);
                  const isSelected = selectedDayNumber === day;

                  return (
                    <div 
                      key={day} 
                      onClick={() => handleSelectDay(day)}
                      className={`calendar-day-cell ${isSelected ? 'selected' : ''}`}
                    >
                      <div className="calendar-day-number">{day}</div>
                      {dayEvents.map((evt, idx) => (
                        <div key={idx} className="calendar-event-dot" title={evt.title}>
                          ● {evt.title}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Day Events Details Panel */}
        <div className="col-lg-4">
          <div className="card card-college border-0 p-4 shadow-sm bg-white h-100">
            <h5 className="fw-bold brand-font text-dark mb-3 border-bottom pb-2">
              {selectedDayNumber 
                ? `Events on ${selectedDayNumber} ${monthNames[currentDate.getMonth()]}` 
                : 'Select a Date'}
            </h5>

            {!selectedDayNumber ? (
              <div className="text-center py-5 text-muted">
                <CalendarIcon size={36} className="opacity-25 mb-2" />
                <p className="small mb-0">Click any date on the calendar to see events scheduled for that day.</p>
              </div>
            ) : selectedDateEvents.length === 0 ? (
              <div className="text-center py-4 text-muted">
                <p className="small mb-0">No college activities scheduled for this date.</p>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {selectedDateEvents.map((post) => (
                  <div key={post._id} className="p-3 border rounded-3 bg-light">
                    <span className="badge bg-primary mb-1">{post.category}</span>
                    <h6 className="fw-bold text-dark mb-1">{post.title}</h6>
                    {post.subtitle && <p className="small text-secondary mb-2">{post.subtitle}</p>}
                    <div className="small text-muted mb-2">
                      <Clock size={14} className="me-1" /> {post.start_time || 'Scheduled'}
                    </div>
                    <a href={`/post/${post._id}`} className="btn btn-sm btn-outline-primary w-100 fw-semibold">
                      View Event
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
