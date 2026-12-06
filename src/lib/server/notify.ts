// Server only. Passes a request from the contact form on to Tatiana, by Telegram
// and by email. Nothing is stored, and nothing about the visitor is logged.
//
// The keys come from environment variables (see .env.example). They never reach
// the browser.

import { contacts } from "@/config/contacts";
import type { ContactData } from "@/lib/contactForm";

const telegramReady = () => Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID);
const emailReady = () => Boolean(process.env.RESEND_API_KEY);

/** The form is shown only when it can deliver (and always while developing). */
export const contactFormEnabled = () =>
  telegramReady() || emailReady() || process.env.NODE_ENV === "development";

function compose(data: ContactData, locale: string) {
  return [
    "Новая заявка с сайта",
    "",
    `Имя: ${data.name}`,
    `Телефон / ник: ${data.reach}`,
    `Email: ${data.email || "—"}`,
    `Язык сайта: ${locale}`,
    "",
    data.message || "(без сообщения)",
  ].join("\n");
}

async function post(service: string, url: string, body: object, headers: HeadersInit = {}) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`${service} answered ${response.status}`);
}

// Plain text on purpose: what a visitor types is never read as formatting.
const sendTelegram = (text: string) =>
  post("Telegram", `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    chat_id: process.env.TELEGRAM_CHAT_ID,
    text,
  });

const sendEmail = (text: string, data: ContactData) =>
  post(
    "Resend",
    "https://api.resend.com/emails",
    {
      // Without a domain of her own, Resend's test sender delivers only to the
      // address the Resend account was opened with.
      from: process.env.CONTACT_FROM_EMAIL || "Portfolio site <onboarding@resend.dev>",
      to: [contacts.email],
      subject: `Заявка с сайта: ${data.name}`,
      text,
      ...(data.email ? { reply_to: data.email } : {}),
    },
    { Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
  );

/** True when the request reached her by at least one of the two ways. */
export async function deliver(data: ContactData, locale: string) {
  const text = compose(data, locale);
  const attempts = [
    ...(telegramReady() ? [sendTelegram(text)] : []),
    ...(emailReady() ? [sendEmail(text, data)] : []),
  ];
  const results = await Promise.allSettled(attempts);

  for (const result of results) {
    // Only the service and its status code: no keys, no visitor details.
    if (result.status === "rejected") console.error("Contact form:", result.reason?.message);
  }
  return results.some((result) => result.status === "fulfilled");
}
