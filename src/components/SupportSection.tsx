import { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from '../utils/storefrontLogic';

interface SupportSectionProps {
  formOpen: boolean;
  initialTopic: string;
  initialNote: string;
  onOpenForm: () => void;
  onRecordInquiry: (values: ContactFormValues) => Promise<{ ok: boolean; error?: string }>;
}

const TOPIC_OPTIONS = [
  'Room styling & curation',
  'Full-room interior design',
  'Lighting & object sourcing',
  'Material palette advice',
];

export function SupportSection({
  formOpen,
  initialTopic,
  initialNote,
  onOpenForm,
  onRecordInquiry,
}: SupportSectionProps) {
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    topic: initialTopic || 'Room styling & curation',
    message: initialNote || '',
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState<ContactFormValues | null>(null);

  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      topic: initialTopic || prev.topic,
      message: initialNote || prev.message,
    }));
    setSubmittedRecord(null);
    setSubmitError(null);
  }, [initialTopic, initialNote]);

  useEffect(() => {
    if (formOpen && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [formOpen]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    const validationErrors = validateContactForm(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }
    const cleanValues = { ...values };
    setSubmitting(true);
    const result = await onRecordInquiry(cleanValues);
    setSubmitting(false);
    if (!result.ok) {
      setSubmitError(result.error || 'Could not record project brief. Please try again.');
      return;
    }
    setSubmittedRecord(cleanValues);
  };

  const handleReset = () => {
    setSubmittedRecord(null);
    setSubmitError(null);
    setValues({
      name: '',
      email: '',
      topic: 'Room styling & curation',
      message: '',
    });
    setErrors({});
  };

  return (
    <section
      id="contact"
      aria-labelledby="support-heading"
      className="bg-[#F2E6DD] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mx-auto max-w-3xl arch-panel border border-[#211A17]/15 bg-[#E9D9CE] px-6 py-14 sm:px-14 sm:py-20">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7D482B]">
              Design Guidance
            </p>
            <h2
              id="support-heading"
              className="mt-3 font-serif text-3xl font-normal leading-tight text-[#211A17] text-balance sm:text-4xl lg:text-[2.75rem]"
            >
              Planning a room or renovation?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#544741]">
              Share your room dimensions, natural light direction, or architectural brief and our
              interior studio will suggest layouts, finishes, and object pairings.
            </p>

            {!formOpen && (
              <div className="mt-8">
                <button
                  type="button"
                  onClick={onOpenForm}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#B77E5C] px-7 py-3 text-sm font-medium text-[#211A17] transition-colors duration-150 hover:bg-[#A86F4D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                >
                  Talk to our team
                </button>
              </div>
            )}
          </div>

          {formOpen && (
            <div className="mx-auto mt-10 max-w-lg border-t border-[#211A17]/15 pt-8 text-left">
              {submittedRecord ? (
                <div
                  role="status"
                  className="rounded-lg border border-[#211A17]/20 bg-[#FBF7F3] p-6"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#7D482B]"
                      aria-hidden="true"
                    />
                    <div>
                      <h3 className="font-serif text-2xl font-medium text-[#211A17]">
                        Project brief recorded
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#544741]">
                        Thank you, {submittedRecord.name}. Your note ({submittedRecord.topic}) has
                        been saved to the studio inquiry queue and can be reviewed in Studio Admin.
                      </p>
                      <button
                        type="button"
                        onClick={handleReset}
                        className="mt-5 inline-flex min-h-[40px] items-center justify-center rounded-md border border-[#211A17]/25 bg-[#F2E6DD] px-4 py-2 text-xs font-medium text-[#211A17] hover:bg-[#E5C9B5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                      >
                        Prepare another note
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-sm font-medium text-[#211A17]"
                    >
                      Your name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="contact-name"
                      name="name"
                      type="text"
                      value={values.name}
                      onChange={(e) => {
                        setValues({ ...values, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'contact-name-error' : undefined}
                      className="mt-1.5 block w-full rounded-md border border-[#211A17]/25 bg-[#FBF7F3] px-3.5 py-2.5 text-sm text-[#211A17] placeholder:text-[#544741]/60 focus:border-[#7D482B] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7D482B]"
                      placeholder="Clara Dawson"
                    />
                    {errors.name && (
                      <p id="contact-name-error" className="mt-1.5 text-xs font-medium text-[#7D482B]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-[#211A17]"
                    >
                      Email address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={values.email}
                      onChange={(e) => {
                        setValues({ ...values, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'contact-email-error' : undefined}
                      className="mt-1.5 block w-full rounded-md border border-[#211A17]/25 bg-[#FBF7F3] px-3.5 py-2.5 text-sm text-[#211A17] placeholder:text-[#544741]/60 focus:border-[#7D482B] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7D482B]"
                      placeholder="name@domain.com"
                    />
                    {errors.email && (
                      <p id="contact-email-error" className="mt-1.5 text-xs font-medium text-[#7D482B]">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-topic"
                      className="block text-sm font-medium text-[#211A17]"
                    >
                      Project focus
                    </label>
                    <select
                      id="contact-topic"
                      name="topic"
                      value={values.topic}
                      onChange={(e) => {
                        setValues({ ...values, topic: e.target.value });
                        if (errors.topic) setErrors({ ...errors, topic: undefined });
                      }}
                      aria-invalid={Boolean(errors.topic)}
                      aria-describedby={errors.topic ? 'contact-topic-error' : undefined}
                      className="mt-1.5 block w-full rounded-md border border-[#211A17]/25 bg-[#FBF7F3] px-3.5 py-2.5 text-sm text-[#211A17] focus:border-[#7D482B] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7D482B]"
                    >
                      {TOPIC_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.topic && (
                      <p id="contact-topic-error" className="mt-1.5 text-xs font-medium text-[#7D482B]">
                        {errors.topic}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-[#211A17]"
                    >
                      Room or piece details
                    </label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      value={values.message}
                      onChange={(e) => {
                        setValues({ ...values, message: e.target.value });
                        if (errors.message) setErrors({ ...errors, message: undefined });
                      }}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      className="mt-1.5 block w-full rounded-md border border-[#211A17]/25 bg-[#FBF7F3] px-3.5 py-2.5 text-sm text-[#211A17] placeholder:text-[#544741]/60 focus:border-[#7D482B] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#7D482B]"
                      placeholder="Tell us about your room proportions, materials, or selected objects..."
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        className="mt-1.5 text-xs font-medium text-[#7D482B]"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <p
                      role="alert"
                      className="rounded-md border border-[#7D482B]/40 bg-[#FBF7F3] px-3.5 py-2.5 text-xs font-medium text-[#7D482B]"
                    >
                      {submitError}
                    </p>
                  )}

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#B77E5C] px-6 py-3 text-sm font-medium text-[#211A17] transition-colors duration-150 hover:bg-[#A86F4D] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#211A17]"
                    >
                      {submitting ? 'Sending inquiry…' : 'Send inquiry'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
