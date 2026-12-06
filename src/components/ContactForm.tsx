"use client";

import { useRef, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { sendContact } from "@/app/actions";
import { Link } from "@/i18n/navigation";
import {
  LIMITS,
  readContact,
  validateContact,
  type ContactErrors,
  type ContactField,
} from "@/lib/contactForm";
import styles from "./ContactForm.module.css";

type Status = "idle" | "sent" | "busy" | "failed";

const FIELDS: {
  name: ContactField;
  required?: boolean;
  type?: string;
  autoComplete?: string;
}[] = [
  { name: "name", required: true, autoComplete: "name" },
  { name: "reach", required: true, autoComplete: "tel" },
  { name: "email", type: "email", autoComplete: "email" },
  { name: "message" },
];

export default function ContactForm() {
  const t = useTranslations("form");
  const locale = useLocale();
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [pending, startTransition] = useTransition();
  // Set at once, so a quick second click cannot send the same thing twice.
  const sending = useRef(false);

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const data = readContact(values);
    const found = validateContact(data);
    setErrors(found);
    setStatus("idle");

    const first = FIELDS.find((field) => found[field.name]);
    if (first) {
      (form.elements.namedItem(first.name) as HTMLElement).focus();
      return;
    }

    sending.current = true;
    startTransition(async () => {
      try {
        const result = await sendContact({ ...data, hp: values.hp, locale });
        if (result.status === "invalid") {
          setErrors(result.errors);
          return;
        }
        setStatus(result.status);
        if (result.status === "sent") form.reset();
      } catch {
        // No connection, or the server could not be reached.
        setStatus("failed");
      } finally {
        sending.current = false;
      }
    });
  };

  // A message about a field goes away as soon as it is being corrected.
  const onChange = (event: React.FormEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    if (name in errors) setErrors({ ...errors, [name]: undefined });
    if (status !== "idle") setStatus("idle");
  };

  return (
    <form className={styles.form} onSubmit={onSubmit} onChange={onChange} noValidate>
      {FIELDS.map(({ name, required, type, autoComplete }) => {
        const id = `contact-${name}`;
        const error = errors[name];
        const props = {
          id,
          name,
          required,
          autoComplete,
          maxLength: LIMITS[name],
          className: styles.input,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error ? `${id}-error` : undefined,
        };
        return (
          <div key={name} className={styles.field}>
            <label htmlFor={id} className={`tiny ${styles.label}`}>
              {t(`fields.${name}`)}
              {required ? (
                <span aria-hidden="true"> *</span>
              ) : (
                <span className={styles.optional}> ({t("optional")})</span>
              )}
            </label>
            {name === "message" ? (
              <textarea {...props} rows={2} />
            ) : (
              <input
                {...props}
                type={type ?? "text"}
                placeholder={name === "reach" ? t("reachExample") : undefined}
              />
            )}
            {error ? (
              <p id={`${id}-error`} className={styles.error}>
                {t(`errors.${error}`)}
              </p>
            ) : null}
          </div>
        );
      })}

      {/* Honeypot, out of sight and out of the Tab order. */}
      <div className={styles.trap} aria-hidden="true">
        <input type="text" name="hp" tabIndex={-1} autoComplete="off" />
      </div>

      <div className={styles.actions}>
        <button type="submit" className={`tiny outline ${styles.send}`} disabled={pending}>
          {pending ? t("sending") : t("send")}
        </button>
        <p className={styles.note}>
          {t("note")} <Link href="/privacy">{t("privacy")}</Link>
        </p>
      </div>

      <p className={status === "sent" ? styles.success : styles.error} role="status">
        {status === "idle" ? null : t(status)}
      </p>
    </form>
  );
}
