import type { Dictionary } from "@/i18n/dictionaries";

export type LinkEmailCopy = Dictionary["emails"]["passwordReset"];

export type CertificateEmailCopy = Dictionary["emails"]["certificate"];

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

export interface EmailAttachment {
  filename: string;
  content: Buffer;
}

export interface OutgoingEmail extends EmailContent {
  to: string;
  bcc?: string;
  replyTo?: string;
  attachments?: EmailAttachment[];
}
