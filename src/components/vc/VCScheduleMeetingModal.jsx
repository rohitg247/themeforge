import { useEffect, useState } from 'react';
import { CalendarClock, Clock, LogIn, XCircle, CalendarX } from 'lucide-react';
import Modal from '../ui/ModalV2';
import Button from '../ui/Button';
import { useDigitalJoin, useSerialJoin } from '../../hooks/useJoin';
import { useChunkedSerialJson } from '../../hooks/useChunkedSerialJson';
import { DIGITAL_JOINS, SERIAL_JOINS } from '../../crestron/joins';

const pulse = (setFn) => {
  setFn(true);
  setTimeout(() => setFn(false), 100);
};

const MOCK_MEETINGS = [
  {
    id: 'MTG-001',
    name: 'Project Kickoff — Infosys MC Hall',
    start: '10:00',
    end: '11:00',
  },
  {
    id: 'MTG-002',
    name: 'Weekly Standup',
    start: '11:30',
    end: '12:00',
  },
  {
    id: 'MTG-003',
    name: 'Client Presentation — Q2 Review',
    start: '14:00',
    end: '15:30',
  },
];

// Display a time value flexibly — backend may send "HH:MM", ISO, or epoch ms.
const formatTime = (value) => {
  if (value === undefined || value === null || value === '') return '--:--';
  const asDate = new Date(value);
  if (!Number.isNaN(asDate.getTime()) && /[T:\-/]/.test(String(value))) {
    return asDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  return String(value);
};

const getStart = (m) => m.start ?? m.startTime ?? m.from ?? '';
const getEnd = (m) => m.end ?? m.endTime ?? m.to ?? '';

const VCScheduleMeetingModal = ({ isOpen, onClose }) => {
  const [meetings, setMeetings] = useState(MOCK_MEETINGS);

  const [, , requestSchedule] = useDigitalJoin(DIGITAL_JOINS.VC_SCHEDULE_MEETING);
  const [, sendMeetingAction] = useSerialJoin(SERIAL_JOINS.VC_MEETING_ACTION);

  // Parse the chunked meeting list while the modal is open.
  useChunkedSerialJson(SERIAL_JOINS.VC_SCHEDULED_MEETINGS_LIST, {
    enabled: isOpen,
    onParsed: (arr) => setMeetings(arr),
  });

  // On open, ask the backend to (re)send the schedule.
  useEffect(() => {
    if (isOpen) {
      setMeetings(MOCK_MEETINGS);
      pulse(requestSchedule);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleAction = (meeting, action) => {
    const id = meeting.id ?? meeting.meetingId ?? '';
    const name = meeting.name ?? meeting.title ?? '';
    sendMeetingAction(JSON.stringify({ id, name, action }));

    if (action === 'join') {
      onClose();
    } else {
      // Optimistically remove an aborted meeting from the list.
      setMeetings((prev) => prev.filter((m) => (m.id ?? m.meetingId) !== id));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <>
          <CalendarClock size={20} />
          <span>Scheduled Meetings</span>
        </>
      }
      maxWidth="max-w-lg"
    >
      {meetings.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <CalendarX size={48} style={{ color: 'var(--color-text-light)', opacity: 0.5 }} />
          <p className="text-sm font-medium" style={{ color: 'var(--color-text-light)' }}>
            No scheduled meetings
          </p>
          <p className="text-xs" style={{ color: 'var(--color-text-light)' }}>
            Waiting for the schedule from the processor…
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3" role="list" aria-label="Scheduled meetings">
          {meetings.map((meeting, idx) => {
            const id = meeting.id ?? meeting.meetingId ?? idx;
            const name = meeting.name ?? meeting.title ?? 'Untitled Meeting';

            return (
              <div
                key={id}
                role="listitem"
                className="flex flex-col gap-3 rounded-xl border p-4 transition-shadow"
                style={{
                  backgroundColor: 'var(--color-bg-secondary)',
                  borderColor: 'var(--color-border)',
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate" style={{ color: 'var(--color-text)' }}>
                      {name}
                    </p>
                    <div
                      className="mt-1 flex items-center gap-1.5 text-xs font-medium"
                      style={{ color: 'var(--color-text-light)' }}
                    >
                      <Clock size={13} />
                      <span>
                        {formatTime(getStart(meeting))} – {formatTime(getEnd(meeting))}
                      </span>
                    </div>
                  </div>
                  {meeting.id != null && (
                    <span
                      className="flex-shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold"
                      style={{ backgroundColor: 'var(--color-bg)', color: 'var(--color-text-light)' }}
                    >
                      ID: {meeting.id}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleAction(meeting, 'join')}
                    className="flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold"
                  >
                    <LogIn size={16} />
                    <span>Join</span>
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleAction(meeting, 'abort')}
                    className="flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold"
                  >
                    <XCircle size={16} />
                    <span>Abort</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
};

export default VCScheduleMeetingModal;
