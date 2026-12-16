import { getDictionaryFor } from "@/i18n/dictionaries";
import { getCertificateForEnrollment } from "@/lib/certificate-issue";
import { renderCertificatePdf } from "@/lib/certificate-pdf";
import { sendEmail } from "@/lib/email";
import { certificateFileName } from "@/lib/helpers/certificate";
import { certificateEmail } from "@/lib/helpers/email";
import { prisma } from "@/lib/prisma";

export async function sendCertificateEmail(enrollmentId: number) {
  const [certificate, enrollment] = await Promise.all([
    getCertificateForEnrollment(enrollmentId),
    prisma.enrollment.findUnique({ where: { id: enrollmentId }, select: { user: { select: { email: true, firstName: true } } } })
  ]);
  if (!certificate || !enrollment) return null;

  const locale = certificate.courseLocale;
  const [dict, pdf] = await Promise.all([getDictionaryFor(locale), renderCertificatePdf(certificate)]);
  await sendEmail({
    to: enrollment.user.email,
    ...certificateEmail(dict.emails.certificate, certificate, enrollment.user.firstName),
    attachments: [{ filename: certificateFileName(certificate), content: Buffer.from(pdf) }]
  });
  return certificate.certificateNumber;
}
