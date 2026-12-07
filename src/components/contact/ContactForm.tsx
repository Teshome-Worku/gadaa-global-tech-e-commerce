"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { STORE_INFO } from "@/lib/types/catalog";
import {
  ContactRequestSchema,
  type ContactRequest,
} from "@/lib/validation/contact";

type ContactField = keyof ContactRequest;

const initialForm: ContactRequest = {
  fullName: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const fieldClassName =
  "mt-1.5 block w-full rounded-lg border border-light-outline-variant bg-white px-3.5 py-3 font-body text-body-md text-light-on-surface shadow-sm outline-none transition placeholder:text-light-on-surface-variant/70 focus:border-light-secondary focus:ring-2 focus:ring-light-secondary/20";

export function ContactForm() {
  const [form, setForm] = useState<ContactRequest>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>(
    {}
  );
  const [preparedHref, setPreparedHref] = useState("");
  const [status, setStatus] = useState("");

  function updateField(field: ContactField, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setPreparedHref("");
    setStatus("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = ContactRequestSchema.safeParse(form);

    if (!result.success) {
      const nextErrors: Partial<Record<ContactField, string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as ContactField | undefined;
        if (field && !nextErrors[field]) nextErrors[field] = issue.message;
      }
      setErrors(nextErrors);
      setPreparedHref("");
      setStatus("Please check the highlighted fields.");
      return;
    }

    const { fullName, email, phone, subject, message } = result.data;
    const whatsappUrl = new URL(STORE_INFO.whatsappHref);
    whatsappUrl.searchParams.set(
      "text",
      [
        `Hello ${STORE_INFO.name},`,
        "",
        `Name: ${fullName}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Subject: ${subject}`,
        "",
        message,
      ].join("\n")
    );

    setErrors({});
    setPreparedHref(whatsappUrl.toString());
    setStatus(
      "Your message is ready. Open WhatsApp to review it, then press Send."
    );
  }

  function errorProps(field: ContactField) {
    const error = errors[field];
    return {
      "aria-invalid": Boolean(error),
      "aria-describedby": error ? `${field}-error` : undefined,
    };
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-full-name"
            className="font-label text-label-md text-light-on-surface"
          >
            Full name
          </label>
          <input
            {...errorProps("fullName")}
            id="contact-full-name"
            name="fullName"
            autoComplete="name"
            value={form.fullName}
            onChange={(event) => updateField("fullName", event.target.value)}
            className={fieldClassName}
            placeholder="Your name"
          />
          {errors.fullName && (
            <p id="fullName-error" className="mt-1.5 text-sm text-red-700">
              {errors.fullName}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="font-label text-label-md text-light-on-surface"
          >
            Email address
          </label>
          <input
            {...errorProps("email")}
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            className={fieldClassName}
            placeholder="you@example.com"
          />
          {errors.email && (
            <p id="email-error" className="mt-1.5 text-sm text-red-700">
              {errors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="font-label text-label-md text-light-on-surface"
          >
            Phone number
          </label>
          <input
            {...errorProps("phone")}
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            className={fieldClassName}
            placeholder="Your phone number"
          />
          {errors.phone && (
            <p id="phone-error" className="mt-1.5 text-sm text-red-700">
              {errors.phone}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-subject"
            className="font-label text-label-md text-light-on-surface"
          >
            Subject
          </label>
          <input
            {...errorProps("subject")}
            id="contact-subject"
            name="subject"
            value={form.subject}
            onChange={(event) => updateField("subject", event.target.value)}
            className={fieldClassName}
            placeholder="How can we help?"
          />
          {errors.subject && (
            <p id="subject-error" className="mt-1.5 text-sm text-red-700">
              {errors.subject}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="font-label text-label-md text-light-on-surface"
        >
          Message
        </label>
        <textarea
          {...errorProps("message")}
          id="contact-message"
          name="message"
          rows={5}
          maxLength={2000}
          value={form.message}
          onChange={(event) => updateField("message", event.target.value)}
          className={`${fieldClassName} resize-y`}
          placeholder="Tell us what you would like help with."
        />
        <div className="mt-1.5 flex items-start justify-between gap-3">
          {errors.message ? (
            <p id="message-error" className="text-sm text-red-700">
              {errors.message}
            </p>
          ) : (
            <span className="text-sm text-light-on-surface-variant">
              Your message will open as a WhatsApp draft.
            </span>
          )}
          <span className="shrink-0 text-sm tabular-nums text-light-on-surface-variant">
            {form.message.length}/2000
          </span>
        </div>
      </div>

      <div className="flex flex-col items-start gap-3">
        <button
          type="submit"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-light-secondary px-5 py-3 font-label text-label-md text-light-on-secondary shadow-sm transition-colors hover:bg-light-secondary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Prepare WhatsApp message
        </button>

        {status && (
          <p
            role="status"
            aria-live="polite"
            className={
              preparedHref
                ? "text-sm text-emerald-800"
                : "text-sm text-red-700"
            }
          >
            {status}
          </p>
        )}

        {preparedHref && (
          <a
            href={preparedHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-light-secondary/30 bg-white px-4 py-2.5 font-label text-label-md text-light-secondary transition-colors hover:bg-light-secondary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary"
          >
            Open WhatsApp
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        )}
      </div>
    </form>
  );
}
