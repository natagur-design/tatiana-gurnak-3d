"use server";

import { headers } from "next/headers";
import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { readContact, validateContact, type ContactResult } from "@/lib/contactForm";
import { deliver } from "@/lib/server/notify";
import { allowRequest } from "@/lib/server/rateLimit";

// Anyone can call this, with or without the form, so nothing is taken on trust.
export async function sendContact(input: unknown): Promise<ContactResult> {
  const fields = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  // Honeypot: people never see this field. A bot that fills it is told all is
  // well, and nothing is sent.
  if (fields.hp) return { status: "sent" };

  const data = readContact(fields);
  const errors = validateContact(data);
  if (Object.keys(errors).length) return { status: "invalid", errors };

  const request = await headers();
  const visitor =
    request.get("x-nf-client-connection-ip") ??
    request.get("x-forwarded-for")?.split(",")[0] ??
    "unknown";
  if (!allowRequest(visitor)) return { status: "busy" };

  const locale = hasLocale(routing.locales, fields.locale) ? fields.locale : routing.defaultLocale;
  return { status: (await deliver(data, locale)) ? "sent" : "failed" };
}
