import { Resend } from "resend";
import type { Locale } from "@/i18n/config";
import { getDictionaryFor } from "@/i18n/dictionaries";
import { linkEmail } from "@/lib/helpers/email";
import type { AuthUserProfile } from "@/types/auth";
import type { OutgoingEmail } from "@/types/email";

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail({ to, bcc, replyTo, subject, html, text, attachments }: OutgoingEmail) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "production") throw new Error("Email isn't configured: set RESEND_API_KEY and EMAIL_FROM.");
    console.info(`[dev] Email to ${to}: ${subject}${attachments?.length ? ` (attached: ${attachments.map((file) => file.filename).join(", ")})` : ""}\n${text}`);
    return;
  }

  const { error } = await new Resend(apiKey).emails.send({ from, to, bcc, replyTo, subject, html, text, attachments });
  if (error) throw new Error(`Resend couldn't send "${subject}" to ${to}: ${error.message}`);
}

export async function sendPasswordResetEmail(user: AuthUserProfile, url: string, locale: Locale) {
  const dict = await getDictionaryFor(locale);
  await sendEmail({ to: user.email, ...linkEmail(dict.emails.passwordReset, { name: user.firstName ?? "", url }) });
}

export async function sendWelcomeEmail(user: AuthUserProfile, url: string, locale: Locale, copyStaff: boolean) {
  const dict = await getDictionaryFor(locale);
  await sendEmail({ to: user.email, bcc: copyStaff ? process.env.WELCOME_EMAIL_BCC || undefined : undefined, ...linkEmail(dict.emails.welcome, { name: user.firstName ?? "", url }) });
}
