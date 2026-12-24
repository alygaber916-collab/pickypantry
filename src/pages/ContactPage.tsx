import { FormEvent, useState } from 'react';
import { submitContact } from '../utils/api';

interface ContactPageProps {
  onNotify: (message: string, type: 'success' | 'error') => void;
}

interface ContactErrors {
  name?: boolean;
  email?: boolean;
  subject?: boolean;
  message?: boolean;
}

export default function ContactPage({ onNotify }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    const nameRegex = /^[a-zA-Z\s]{2,50}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const nextErrors: ContactErrors = {
      name: !nameRegex.test(cleanName),
      email: !emailRegex.test(cleanEmail),
      subject: cleanSubject.length < 3,
      message: cleanMessage.length < 10,
    };

    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      onNotify('Please correct the highlighted fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await submitContact({
        name: cleanName,
        email: cleanEmail,
        subject: cleanSubject,
        message: cleanMessage,
      });
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setErrors({});
      onNotify('Thank you! Your message has been sent successfully.', 'success');
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : 'Could not send your message. Please try again.',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 flex-1">
      <div className="max-w-[720px] mx-auto bg-white rounded-2xl p-6 sm:p-8 shadow-[0_4px_16px_rgba(0,0,0,0.08)] border border-border-sage/50">
        <h1 className="text-2xl sm:text-3xl font-bold text-secondary mb-2">
          Contact Us
        </h1>
        <p className="text-text-muted mb-6">
          Have a recipe suggestion or feedback? Send us a message below.
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="c-name" className="block font-semibold text-sm text-secondary mb-1.5">
              Full Name *
            </label>
            <input
              id="c-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errors.name && (
              <p className="text-danger text-xs mt-1">
                Please enter a valid name (letters and spaces only, min 2 chars).
              </p>
            )}
          </div>

          <div>
            <label htmlFor="c-email" className="block font-semibold text-sm text-secondary mb-1.5">
              Email Address *
            </label>
            <input
              id="c-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errors.email && (
              <p className="text-danger text-xs mt-1">
                Please enter a valid email address.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="c-subject" className="block font-semibold text-sm text-secondary mb-1.5">
              Subject *
            </label>
            <input
              id="c-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Recipe suggestion, bug report..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errors.subject && (
              <p className="text-danger text-xs mt-1">
                Subject must be at least 3 characters.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="c-message" className="block font-semibold text-sm text-secondary mb-1.5">
              Message *
            </label>
            <textarea
              id="c-message"
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your message here..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-sage text-base focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            {errors.message && (
              <p className="text-danger text-xs mt-1">
                Message must be at least 10 characters.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto min-h-[44px] px-7 py-2.5 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </section>
  );
}
