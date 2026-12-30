import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, MessageSquare, Trash2 } from 'lucide-react';

interface FeedbackEntry {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

const STORAGE_KEY = 'sizeforge_feedback_submissions';

function loadSavedFeedback(): FeedbackEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFeedback(entries: FeedbackEntry[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota / private-mode errors gracefully
  }
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Feedback');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [entries, setEntries] = useState<FeedbackEntry[]>([]);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    setEntries(loadSavedFeedback());
  }, []);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      setError('Please type your feedback or message before sending.');
      return;
    }

    const entry: FeedbackEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      email: email.trim(),
      topic,
      message: trimmedMessage,
      createdAt: new Date().toISOString(),
    };

    const next = [entry, ...entries];
    setEntries(next);
    saveFeedback(next);
    setError(null);
    setSubmitted(true);
    setName('');
    setEmail('');
    setTopic('Feedback');
    setMessage('');
  };

  const handleDelete = (id: string) => {
    const next = entries.filter((item) => item.id !== id);
    setEntries(next);
    saveFeedback(next);
  };

  const handleClearAll = () => {
    setEntries([]);
    saveFeedback([]);
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
          Contact &amp; Feedback
        </h1>
        <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
          Type your question, bug report, or suggestion right here—no email app needed.
        </p>
      </header>

      {submitted ? (
        <div
          role="status"
          className="rounded-xl border border-teal-200 bg-teal-50/70 p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-slate-900">Thanks for your feedback!</h2>
              <p className="text-base text-slate-700 leading-relaxed">
                Your message has been saved on this device. No photos or PDF files were attached or sent.
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg text-sm font-semibold text-white bg-orange-700 hover:bg-orange-800 transition-colors cursor-pointer"
            >
              Send another message
            </button>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setShowSaved(true);
              }}
              className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              View saved feedback ({entries.length})
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 space-y-5"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <MessageSquare className="w-5 h-5 text-orange-700 shrink-0" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-slate-900">Send feedback</h2>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-sm font-medium text-slate-800 mb-1.5">
                Name (optional)
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full min-h-[46px] rounded-lg border border-slate-300 px-3.5 text-base text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-sm font-medium text-slate-800 mb-1.5">
                Email (optional)
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[46px] rounded-lg border border-slate-300 px-3.5 text-base text-slate-900"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-sm font-medium text-slate-800 mb-1.5">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full min-h-[46px] rounded-lg border border-slate-300 bg-white px-3.5 text-base text-slate-900"
            >
              <option>Feedback</option>
              <option>Bug report</option>
              <option>Feature suggestion</option>
              <option>General question</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-sm font-medium text-slate-800 mb-1.5">
              Message
            </label>
            <textarea
              id="contact-message"
              required
              rows={5}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Write your feedback or describe an issue. Please do not paste private document text."
              className="w-full rounded-lg border border-slate-300 p-3.5 text-base text-slate-900 leading-relaxed"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center justify-center px-6 py-3 min-h-[48px] rounded-lg text-base font-semibold text-white bg-orange-700 hover:bg-orange-800 transition-colors cursor-pointer"
            >
              Send feedback
            </button>
            <p className="text-sm text-slate-600">
              Your photos and PDFs are never sent with feedback.
            </p>
          </div>
        </form>
      )}

      {entries.length > 0 && (
        <section className="pt-4 border-t border-slate-200 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              aria-expanded={showSaved}
              onClick={() => setShowSaved((prev) => !prev)}
              className="text-base font-semibold text-slate-900 hover:text-orange-700 transition-colors cursor-pointer"
            >
              {showSaved ? 'Hide' : 'Show'} feedback saved on this device ({entries.length})
            </button>
            {showSaved && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-sm font-medium text-slate-600 hover:text-red-700 cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>

          {showSaved && (
            <ul className="space-y-3">
              {entries.map((entry) => (
                <li
                  key={entry.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="text-sm text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-semibold text-slate-900">{entry.topic}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span>{entry.name || 'Anonymous'}</span>
                      {entry.email && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span>{entry.email}</span>
                        </>
                      )}
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-mono text-xs">{formatDate(entry.createdAt)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      aria-label="Delete feedback entry"
                      className="p-1.5 rounded-md text-slate-500 hover:text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-base text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {entry.message}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
