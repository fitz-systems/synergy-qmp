import { contactEmailCopy } from "@/constants/contact";
import { emailColors } from "@/constants/email";
import { localeNames, type Locale } from "@/i18n/config";
import type { ContactFormValues } from "@/types/contact";
import type { CertificateEmailCopy, EmailContent, LinkEmailCopy } from "@/types/email";
import type { StudentCertificate } from "@/types/student";
import { formatDate, interpolate } from "./format";

export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

const paragraphStyle = `margin:0 0 16px;font-size:16px;line-height:1.6;color:${emailColors.ink}`;

function emailShell(content: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:${emailColors.canvasAlt};font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:${emailColors.canvas};border-radius:12px">
      <tr>
        <td style="padding:32px">
${content}        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function linkEmail(copy: LinkEmailCopy, { name, url }: { name: string; url: string }): EmailContent {
  const greeting = interpolate(copy.greeting, { name }).replace(/\s+,/, ",");
  const href = escapeHtml(url);

  const html = emailShell(`          <p style="margin:0 0 24px;font-size:18px;font-weight:700;color:${emailColors.ink}">Synergy QMP</p>
          <p style="${paragraphStyle}">${escapeHtml(greeting)}</p>
          <p style="${paragraphStyle}">${escapeHtml(copy.body)}</p>
          <p style="margin:24px 0">
            <a href="${href}" style="display:inline-block;padding:12px 24px;border-radius:6px;background:${emailColors.brand};color:${emailColors.ink};font-weight:600;text-decoration:none">${escapeHtml(copy.button)}</a>
          </p>
          <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:${emailColors.inkMuted}">${escapeHtml(copy.fallback)}</p>
          <p style="margin:0 0 24px;font-size:14px;line-height:1.6;word-break:break-all"><a href="${href}" style="color:${emailColors.ink}">${href}</a></p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:${emailColors.inkMuted}">${escapeHtml(copy.ignore)}</p>
`);

  const text = [greeting, copy.body, `${copy.button}: ${url}`, copy.ignore, "Synergy QMP"].join("\n\n");

  return { subject: copy.subject, html, text }
}

export function certificateEmail(copy: CertificateEmailCopy, certificate: StudentCertificate, firstName: string | null): EmailContent {
  const greeting = interpolate(copy.greeting, { name: firstName ?? "" }).replace(/\s+,/, ",");
  const body = interpolate(copy.body, { course: certificate.courseTitle });
  const validity = interpolate(copy.validity, { date: formatDate(certificate.courseLocale, certificate.validUntil), number: certificate.certificateNumber });

  const html = emailShell(`          <p style="margin:0 0 24px;font-size:18px;font-weight:700;color:${emailColors.ink}">Synergy QMP</p>
          <p style="${paragraphStyle}">${escapeHtml(greeting)}</p>
          <p style="${paragraphStyle}">${escapeHtml(body)}</p>
          <p style="${paragraphStyle}">${escapeHtml(validity)}</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:${emailColors.inkMuted}">${escapeHtml(copy.download)}</p>
`);

  const text = [greeting, body, validity, copy.download, "Synergy QMP"].join("\n\n");

  return { subject: copy.subject, html, text }
}

export function contactEmail(values: ContactFormValues, locale: Locale): EmailContent {
  const { labels } = contactEmailCopy;
  const replyHint = interpolate(contactEmailCopy.replyHint, { name: values.name });
  const details: [string, string][] = [
    [labels.name, values.name],
    [labels.email, values.email],
    [labels.locale, localeNames[locale]],
    [labels.subject, values.subject]
  ];
  const cell = `padding:4px 0;font-size:14px;line-height:1.6;vertical-align:top;color:${emailColors.ink}`;
  const rows = details
    .map(([label, value]) => `<tr><td style="${cell};padding-right:16px;color:${emailColors.inkMuted};white-space:nowrap">${escapeHtml(label)}</td><td style="${cell}">${escapeHtml(value)}</td></tr>`)
    .join("");

  const html = emailShell(`          <p style="margin:0 0 24px;font-size:18px;font-weight:700;color:${emailColors.ink}">${escapeHtml(contactEmailCopy.heading)}</p>
          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px">${rows}</table>
          <p style="margin:0 0 8px;font-size:14px;font-weight:600;color:${emailColors.inkMuted}">${escapeHtml(labels.message)}</p>
          <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:${emailColors.ink};white-space:pre-wrap">${escapeHtml(values.message)}</p>
          <p style="margin:0;font-size:14px;line-height:1.6;color:${emailColors.inkMuted}">${escapeHtml(replyHint)}</p>
`);

  const text = [
    contactEmailCopy.heading,
    details.map(([label, value]) => `${label}: ${value}`).join("\n"),
    `${labels.message}:\n${values.message}`,
    replyHint
  ].join("\n\n");

  return { subject: interpolate(contactEmailCopy.subject, { subject: values.subject.replace(/\s+/g, " ") }), html, text }
}
