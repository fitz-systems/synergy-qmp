import { issueCertificate } from "@/lib/certificate-issue";
import { getCurrentEnrollment, loadCurrentEnrollment } from "@/lib/enrollment";
import { requireUser } from "@/lib/session";
import type { SessionUser } from "@/types/auth";

export async function getStudentCertificate() {
  const [record, user] = await Promise.all([getCurrentEnrollment(), requireUser()]);
  return issueCertificate(record, user);
}

export async function getCertificateForUser(user: SessionUser) {
  return issueCertificate(await loadCurrentEnrollment(user.id), user);
}
