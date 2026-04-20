import { jsPDF } from "jspdf";
import type { ResumeData, TemplateId } from "@/types/resume";

// All templates: single column, no tables, ATS-safe.
// Sizes in points (1 inch = 72pt). Letter: 612 x 792.

type Style = {
  font: string;
  baseSize: number;
  nameSize: number;
  sectionSize: number;
  roleSize: number;
  lineHeight: number;
  sectionStyle: "underline" | "bar" | "uppercase";
};

const styles: Record<TemplateId, Style> = {
  clean:  { font: "helvetica", baseSize: 10.5, nameSize: 22, sectionSize: 11.5, roleSize: 11, lineHeight: 1.35, sectionStyle: "underline" },
  yale:   { font: "times",     baseSize: 11,   nameSize: 24, sectionSize: 12,   roleSize: 11.5, lineHeight: 1.4, sectionStyle: "uppercase" },
  modern: { font: "helvetica", baseSize: 10,   nameSize: 26, sectionSize: 11,   roleSize: 10.5, lineHeight: 1.3, sectionStyle: "bar" },
};

export const generateResumePdf = (resume: ResumeData, template: TemplateId = "clean"): jsPDF => {
  const s = styles[template];
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const pageW = 612;
  const pageH = 792;
  const margin = template === "modern" ? 48 : 54;
  const contentW = pageW - margin * 2;
  let y = margin;

  const setFont = (size: number, bold = false) => {
    doc.setFont(s.font, bold ? "bold" : "normal");
    doc.setFontSize(size);
  };

  const ensureSpace = (needed: number) => {
    if (y + needed > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeWrapped = (text: string, size: number, bold = false, indent = 0) => {
    if (!text) return;
    setFont(size, bold);
    const lines = doc.splitTextToSize(text, contentW - indent) as string[];
    const lh = size * s.lineHeight;
    for (const line of lines) {
      ensureSpace(lh);
      doc.text(line, margin + indent, y);
      y += lh;
    }
  };

  const sectionHeader = (title: string) => {
    ensureSpace(28);
    y += 6;
    setFont(s.sectionSize, true);
    const upper = title.toUpperCase();
    if (s.sectionStyle === "bar") {
      doc.setFillColor(0, 0, 0);
      doc.rect(margin, y - s.sectionSize + 2, 3, s.sectionSize, "F");
      doc.text(upper, margin + 8, y);
    } else {
      doc.text(upper, margin, y);
    }
    y += 4;
    if (s.sectionStyle === "underline") {
      doc.setDrawColor(0);
      doc.setLineWidth(0.5);
      doc.line(margin, y, margin + contentW, y);
    }
    y += 10;
  };

  // ----- Header -----
  setFont(s.nameSize, true);
  ensureSpace(s.nameSize + 6);
  doc.text(resume.name || "Your Name", template === "modern" ? margin : pageW / 2, y, {
    align: template === "modern" ? "left" : "center",
  });
  y += s.nameSize * 0.6;

  const contactBits = [resume.email, resume.phone, resume.location].filter(Boolean);
  const linkBits = (resume.links || []).map((l) => l.url || l.label).filter(Boolean);
  const contactLine = [...contactBits, ...linkBits].join("  •  ");
  if (contactLine) {
    setFont(s.baseSize - 0.5);
    ensureSpace(14);
    doc.text(contactLine, template === "modern" ? margin : pageW / 2, y + 4, {
      align: template === "modern" ? "left" : "center",
      maxWidth: contentW,
    });
    y += 16;
  }

  // ----- Summary -----
  if (resume.summary?.trim()) {
    sectionHeader("Summary");
    writeWrapped(resume.summary, s.baseSize);
  }

  // ----- Experience -----
  if (resume.experience?.length) {
    sectionHeader("Experience");
    for (const exp of resume.experience) {
      ensureSpace(40);
      setFont(s.roleSize, true);
      const head = `${exp.role}${exp.company ? ", " + exp.company : ""}`;
      doc.text(head, margin, y);
      const right = [exp.location, exp.dates].filter(Boolean).join(" • ");
      if (right) {
        setFont(s.baseSize, false);
        doc.text(right, margin + contentW, y, { align: "right" });
      }
      y += s.roleSize * 1.2;
      for (const b of exp.bullets || []) {
        const bullet = "•  " + b;
        writeWrapped(bullet, s.baseSize, false, 6);
      }
      y += 4;
    }
  }

  // ----- Projects -----
  if (resume.projects?.length) {
    sectionHeader("Projects");
    for (const p of resume.projects) {
      ensureSpace(30);
      setFont(s.roleSize, true);
      doc.text(p.name, margin, y);
      const right = [p.tech, p.link].filter(Boolean).join(" • ");
      if (right) {
        setFont(s.baseSize, false);
        doc.text(right, margin + contentW, y, { align: "right", maxWidth: contentW * 0.55 });
      }
      y += s.roleSize * 1.2;
      for (const b of p.bullets || []) writeWrapped("•  " + b, s.baseSize, false, 6);
      y += 4;
    }
  }

  // ----- Education -----
  if (resume.education?.length) {
    sectionHeader("Education");
    for (const e of resume.education) {
      ensureSpace(30);
      setFont(s.roleSize, true);
      doc.text(e.school, margin, y);
      if (e.dates) {
        setFont(s.baseSize, false);
        doc.text(e.dates, margin + contentW, y, { align: "right" });
      }
      y += s.roleSize * 1.2;
      const deg = [e.degree, e.field].filter(Boolean).join(", ");
      if (deg) writeWrapped(deg, s.baseSize);
      if (e.details) writeWrapped(e.details, s.baseSize);
      y += 4;
    }
  }

  // ----- Skills -----
  const hard = resume.skills?.hard || [];
  const soft = resume.skills?.soft || [];
  if (hard.length || soft.length) {
    sectionHeader("Skills");
    if (hard.length) {
      setFont(s.baseSize, true);
      ensureSpace(16);
      doc.text("Technical:", margin, y);
      setFont(s.baseSize, false);
      const txt = hard.join(", ");
      const lines = doc.splitTextToSize(txt, contentW - 70) as string[];
      let ly = y;
      lines.forEach((line, i) => {
        if (i > 0) {
          ly += s.baseSize * s.lineHeight;
          ensureSpace(s.baseSize * s.lineHeight);
        }
        doc.text(line, margin + 70, ly);
      });
      y = ly + s.baseSize * s.lineHeight;
    }
    if (soft.length) {
      setFont(s.baseSize, true);
      ensureSpace(16);
      doc.text("Soft:", margin, y);
      setFont(s.baseSize, false);
      const txt = soft.join(", ");
      const lines = doc.splitTextToSize(txt, contentW - 70) as string[];
      let ly = y;
      lines.forEach((line, i) => {
        if (i > 0) {
          ly += s.baseSize * s.lineHeight;
          ensureSpace(s.baseSize * s.lineHeight);
        }
        doc.text(line, margin + 70, ly);
      });
      y = ly + s.baseSize * s.lineHeight;
    }
  }

  // ----- Certifications -----
  if (resume.certifications?.length) {
    sectionHeader("Certifications");
    for (const c of resume.certifications) writeWrapped("•  " + c, s.baseSize, false, 6);
  }

  return doc;
};

export const downloadResumePdf = (resume: ResumeData, template: TemplateId, filename?: string) => {
  const doc = generateResumePdf(resume, template);
  const safe = (resume.name || "resume").replace(/[^a-z0-9]+/gi, "_");
  doc.save(filename || `${safe}_${template}.pdf`);
};
