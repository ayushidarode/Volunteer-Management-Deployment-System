import React, { useState, useEffect } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { deploymentAPI } from '../services/api';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

const CalendarView = () => {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const res = await deploymentAPI.myDeployments();
        const mapped = (res.data.deployments || []).map(dep => ({
          title: dep.opportunity?.title || 'Untitled',
          start: new Date(dep.opportunity?.date || Date.now()),
          end: new Date(dep.opportunity?.endDate || dep.opportunity?.date || Date.now()),
          type: dep.status
        }));
        setEvents(mapped);
      } catch (err) { console.error(err); }
    };
    loadEvents();
  }, []);

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Link to="/volunteer/dashboard" style={{ padding: '0.5rem', backgroundColor: 'var(--color-surface)', borderRadius: '50%', boxShadow: 'var(--shadow-sm)' }}>
          <ArrowLeft size={20} color="var(--color-text-primary)" />
        </Link>
        <h1 style={{ fontSize: '1.5rem', margin: 0 }}>My Schedule</h1>
      </div>
      <div className="card" style={{ flex: 1, padding: '1rem' }}>
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          eventPropGetter={(event) => ({
            style: {
              backgroundColor: event.type === 'confirmed' ? 'var(--color-success)' : event.type === 'completed' ? 'var(--color-primary)' : 'var(--color-warning)',
              border: 'none', borderRadius: '4px', color: 'white', fontWeight: 500, fontSize: '0.875rem'
            }
          })}
        />
      </div>
    </div>
  );
};

export default CalendarView;
