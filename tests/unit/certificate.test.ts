import { describe, expect, it } from "vitest";
import en from "@/i18n/dictionaries/en.json";
import fr from "@/i18n/dictionaries/fr.json";
import { addMonths, certificateNumber, pdfSafeText } from "@/lib/helpers/certificate";
import { certificateEmail } from "@/lib/helpers/email";
import type { StudentCertificate } from "@/types/student";

describe("certificateNumber", () => {
  it("uses the pass year and a zero-padded enrollment id", () => {
    expect(certificateNumber(42, new Date("2026-03-15T00:00:00Z"))).toBe("SQMP-C2026-000042");
    expect(certificateNumber(1234567, new Date("2019-12-31T00:00:00Z"))).toBe("SQMP-C2019-1234567");
  });
});

describe("addMonths", () => {
  it("adds the validity period for ground (36 months) and air (24 months)", () => {
    const passed = new Date("2026-03-15T00:00:00Z");
    expect(addMonths(passed, 36).toISOString()).toBe("2029-03-15T00:00:00.000Z");
    expect(addMonths(passed, 24).toISOString()).toBe("2028-03-15T00:00:00.000Z");
  });

  it("does not change the date it was given", () => {
    const passed = new Date("2026-03-15T00:00:00Z");
    addMonths(passed, 12);
    expect(passed.toISOString()).toBe("2026-03-15T00:00:00.000Z");
  });
});

describe("pdfSafeText", () => {
  it("keeps French accents the PDF font can draw", () => {
    expect(pdfSafeText("Hélène Côté-Lefèbvre")).toBe("Hélène Côté-Lefèbvre");
  });

  it("replaces letters outside the PDF font with close equivalents", () => {
    expect(pdfSafeText("Łukasz")).toBe("Lukasz");
    expect(pdfSafeText("Đorđe")).toBe("Dorde");
  });

  it("falls back to a question mark instead of crashing the PDF", () => {
    expect(pdfSafeText("李")).toBe("?");
  });
});

describe("certificateEmail", () => {
  const certificate: StudentCertificate = {
    studentName: "Jane <Doe>",
    courseCode: "ground",
    courseLocale: "en",
    courseTitle: "TDG Class 7 Ground",
    certificateNumber: "SQMP-C2026-000042",
    referenceCode: "SQMP-2020-111",
    issuedOn: "2026-03-15T00:00:00.000Z",
    validUntil: "2029-03-15T00:00:00.000Z",
    credits: 1
  }

  it("names the course, number and expiry in English", () => {
    const email = certificateEmail(en.emails.certificate, certificate, "Jane");
    expect(email.subject).toBe("Your Synergy QMP certificate");
    expect(email.text).toContain("Hello Jane,");
    expect(email.text).toContain("passing TDG Class 7 Ground");
    expect(email.text).toContain("SQMP-C2026-000042 is valid until March 15, 2029");
  });

  it("uses French dates for a French course", () => {
    const email = certificateEmail(fr.emails.certificate, { ...certificate, courseLocale: "fr" }, "Hélène");
    expect(email.text).toContain("Bonjour Hélène,");
    expect(email.text).toContain("valide jusqu'au 15 mars 2029");
  });

  it("escapes names in the HTML and copes with a missing first name", () => {
    expect(certificateEmail(en.emails.certificate, certificate, "<b>Jane</b>").html).toContain("&lt;b&gt;Jane&lt;/b&gt;");
    expect(certificateEmail(en.emails.certificate, certificate, null).text).toMatch(/^Hello,/);
  });
});
