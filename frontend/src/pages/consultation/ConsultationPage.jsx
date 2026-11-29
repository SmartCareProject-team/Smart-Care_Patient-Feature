import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ExternalLink, SendHorizontal, Video } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { getAppointment, getMessages, getRoom, sendMessage } from '../../api/consultationApi';
import { getErrorMessage } from '../../api/authApi';
import DoctorAvatar from '../../components/ui/DoctorAvatar';
import Button from '../../components/ui/Button';
import { Alert, Skeleton } from '../../components/ui/Feedback';
import { formatDate, formatTime } from '../../utils/format';
import { doctorLabel } from '../../utils/medical';

const POLL_MS = 3000;
const MAX_LENGTH = 1000;

function roomErrorMessage(err) {
  const status = err.response?.status;
  if (status === 404) return 'This appointment can’t be found.';
  if (status === 409) return 'The room opens once the doctor has confirmed your online appointment.';
  return getErrorMessage(err);
}

export default function ConsultationPage() {
  const { appointmentId } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [room, setRoom] = useState(null);
  const [roomError, setRoomError] = useState('');
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState('');
  const listRef = useRef(null);

  // 1. Room link: the backend checks ONLINE + CONFIRMED + owner
  useEffect(() => {
    let cancelled = false;
    getRoom(appointmentId)
      .then((data) => !cancelled && setRoom(data))
      .catch((err) => !cancelled && setRoomError(roomErrorMessage(err)));
    getAppointment(appointmentId)
      .then((data) => !cancelled && setAppointment(data))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [appointmentId]);

  // 2. Chat: reload every 3 seconds once the room exists
  useEffect(() => {
    if (!room) return undefined;
    let cancelled = false;
    const load = () =>
      getMessages(appointmentId)
        .then((data) => {
          if (!cancelled) {
            setMessages(data);
            setChatError('');
          }
        })
        .catch(() => !cancelled && setChatError('Chat connection lost. Retrying in 3 seconds.'));
    load();
    const timer = setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [room, appointmentId]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages.length]);

  const handleSend = async (e) => {
    e.preventDefault();
    const content = draft.trim();
    if (!content) return;
    setSending(true);
    try {
      const saved = await sendMessage(appointmentId, content);
      setMessages((list) => (list.some((m) => m.id === saved.id) ? list : [...list, saved]));
      setDraft('');
    } catch (err) {
      setChatError(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const back = (
    <Button variant="ghost" size="sm" icon={ArrowLeft} to="/consultation" className="-ml-3 mb-4">
      Video consultation
    </Button>
  );

  if (roomError) {
    return (
      <>
        {back}
        <Alert>{roomError}</Alert>
      </>
    );
  }

  if (!room) {
    return (
      <>
        {back}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Skeleton className="h-[480px] rounded-panel" />
          <Skeleton className="h-[480px] rounded-panel" />
        </div>
      </>
    );
  }

  const doctorName = appointment?.doctorName || '';

  return (
    <>
      {back}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Video */}
        <section className="flex flex-col rounded-panel bg-brand-800 p-6 text-white sm:p-8" aria-labelledby="room-title">
          <p className="flex items-center gap-2 text-sm text-brand-100">
            <span className="size-2 rounded-full bg-[#7fd1a8]" aria-hidden="true" />
            Room open
          </p>

          <div className="my-10 flex flex-col items-center text-center">
            <DoctorAvatar name={doctorName || 'Doctor'} size="xl" className="ring-[6px] ring-white/10" />
            <h1 id="room-title" className="mt-5 font-serif text-[28px] leading-tight font-semibold">
              {doctorName ? doctorLabel(doctorName) : 'Your doctor'}
            </h1>
            {appointment && (
              <p className="mt-1 text-brand-100">
                {appointment.specialtyName}, {formatDate(appointment.dateTime)} at {formatTime(appointment.dateTime)}
              </p>
            )}
          </div>

          <Button
            size="lg"
            variant="inverse"
            icon={Video}
            className="w-full"
            onClick={() => window.open(room.jitsiUrl, '_blank', 'noopener,noreferrer')}
          >
            Join the video call
            <ExternalLink className="size-4 opacity-60" aria-hidden="true" />
          </Button>

          <ol className="mt-7 space-y-2.5 border-t border-white/15 pt-6 text-sm text-brand-100">
            {[
              'The call opens in a new tab.',
              'Allow camera and microphone access when your browser asks.',
              'Keep this page open to message the doctor during the call.',
            ].map((tip, i) => (
              <li key={tip} className="flex gap-3">
                <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold text-white tnum">
                  {i + 1}
                </span>
                {tip}
              </li>
            ))}
          </ol>
        </section>

        {/* Chat */}
        <section className="flex h-[560px] flex-col rounded-panel border border-line bg-white" aria-labelledby="chat-title">
          <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <h2 id="chat-title" className="font-semibold text-ink">Messages</h2>
              <p className="text-[13px] text-ink-faint">Saved with your consultation</p>
            </div>
          </header>

          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5" aria-live="polite">
            {messages.length === 0 && (
              <p className="py-12 text-center text-sm text-ink-faint">
                Message the doctor if you have trouble with sound or video.
              </p>
            )}
            {messages.map((m) => {
              const mine = m.senderRole === 'PATIENT';
              return (
                <div key={m.id} className={`flex gap-2.5 ${mine ? 'flex-row-reverse' : ''}`}>
                  {!mine && <DoctorAvatar name={m.senderName} size="xs" className="mt-5" />}
                  <div className={`flex max-w-[78%] flex-col ${mine ? 'items-end' : 'items-start'}`}>
                    <span className="mb-1 px-1 text-xs text-ink-faint">
                      {mine ? 'You' : m.senderName}, {formatTime(m.sentAt)}
                    </span>
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-[15px] leading-snug whitespace-pre-wrap break-words ${
                        mine ? 'rounded-tr-md bg-brand-600 text-white' : 'rounded-tl-md bg-mist text-ink'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {chatError && <p className="px-5 pb-2 text-[13px] text-brick-700">{chatError}</p>}

          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-line p-3">
            <label htmlFor="chat-input" className="sr-only">Message</label>
            <input
              id="chat-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Message the doctor"
              maxLength={MAX_LENGTH}
              className="h-11 flex-1 rounded-xl border border-line-strong px-4 text-[15px] placeholder:text-ink-faint focus:border-brand-500 focus:ring-3 focus:ring-brand-500/15 focus:outline-none"
            />
            <Button type="submit" disabled={!draft.trim()} loading={sending} icon={SendHorizontal}>
              Send
            </Button>
          </form>
        </section>
      </div>
    </>
  );
}
