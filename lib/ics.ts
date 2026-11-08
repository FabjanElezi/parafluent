// Minimal iCalendar file so the student can add the lesson to their calendar.
function stamp(d: Date) {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}
function escapeIcs(s: string) {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

export function lessonIcs(opts: { id: number; start: string; minutes: number; title: string; description: string; location?: string; organizerEmail?: string }) {
  const start = new Date(opts.start);
  const end = new Date(start.getTime() + opts.minutes * 60_000);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ParaFluent//Booking//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:booking-${opts.id}@parafluent.me`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeIcs(opts.title)}`,
    `DESCRIPTION:${escapeIcs(opts.description)}`,
    ...(opts.location ? [`LOCATION:${escapeIcs(opts.location)}`, `URL:${opts.location.startsWith('http') ? opts.location : ''}`] : []),
    ...(opts.organizerEmail ? [`ORGANIZER;CN=ParaFluent:mailto:${opts.organizerEmail}`] : []),
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:ParaFluent', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].filter((l) => l !== 'URL:');
  return lines.join('\r\n') + '\r\n';
}
