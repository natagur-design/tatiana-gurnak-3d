// The contact form's fields and rules. The browser and the server both use this
// file, so the two can never disagree.

export const LIMITS = { name: 100, reach: 100, email: 200, message: 2000 } as const;

export type ContactField = keyof typeof LIMITS;
/** `reach` is the phone number or messenger username. */
export type ContactData = Record<ContactField, string>;
export type FieldError = "required" | "long" | "reach" | "email";
export type ContactErrors = Partial<Record<ContactField, FieldError>>;
export type ContactResult =
  | { status: "sent" }
  | { status: "invalid"; errors: ContactErrors }
  | { status: "busy" }
  | { status: "failed" };

const PHONE = /^\+?[\d\s().-]+$/;
const USERNAME = /^@[\p{L}\p{N}_.-]{3,40}$/u;
const EMAIL = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]{2,}$/;

function isReach(value: string) {
  if (!PHONE.test(value)) return USERNAME.test(value);
  const digits = value.replace(/\D/g, "").length;
  return digits >= 7 && digits <= 15;
}

/** Whatever arrives, only these four fields are read, as trimmed text. */
export function readContact(input: Record<string, unknown>): ContactData {
  const text = (key: ContactField) => {
    const value = input[key];
    return typeof value === "string" ? value.trim() : "";
  };
  return {
    name: text("name").replace(/\s+/g, " "),
    reach: text("reach"),
    email: text("email"),
    message: text("message"),
  };
}

export function validateContact(data: ContactData): ContactErrors {
  const errors: ContactErrors = {};

  for (const key of Object.keys(LIMITS) as ContactField[]) {
    if (data[key].length > LIMITS[key]) errors[key] = "long";
  }
  if (!data.name) errors.name = "required";
  if (!data.reach) errors.reach = "required";
  else if (!errors.reach && !isReach(data.reach)) errors.reach = "reach";
  if (data.email && !errors.email && !EMAIL.test(data.email)) errors.email = "email";

  return errors;
}
