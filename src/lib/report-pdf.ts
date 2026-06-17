import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export interface MonthlyReportInput {
  periodLabel: string;            // e.g. "October 2026"
  project: {
    name: string;
    location: string;
    country: string | null;
    size_acres: number;
    status: string;
    progress: number;
    objective: string | null;
  };
  updates: Array<{
    update_date: string;
    title: string;
    category: string;
    description: string | null;
  }>;
  summary: string;
}

// Brand colors (matched to design system)
const FOREST: [number, number, number] = [22, 60, 44];
const INK: [number, number, number] = [22, 26, 38];
const BONE: [number, number, number] = [245, 243, 235];
const GOLD: [number, number, number] = [184, 142, 60];
const MUTED: [number, number, number] = [120, 124, 138];

export function generateMonthlyReport(input: MonthlyReportInput): { blob: Blob; filename: string } {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;

  // Cover header band
  doc.setFillColor(...FOREST);
  doc.rect(0, 0, W, 110, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 110, W, 2, "F");

  doc.setTextColor(...BONE);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("FARM 360 LTD", M, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("AGRICULTURAL ASSET DEVELOPMENT · MONTHLY REPORT", M, 58);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(input.periodLabel.toUpperCase(), M, 90);

  // Project block
  let y = 150;
  doc.setTextColor(...MUTED);
  doc.setFontSize(8);
  doc.text("PROJECT", M, y);
  y += 14;
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(input.project.name, M, y);
  y += 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...MUTED);
  doc.text(`${input.project.location}${input.project.country ? " · " + input.project.country : ""}`, M, y);

  // Spec table
  y += 24;
  autoTable(doc, {
    startY: y,
    theme: "grid",
    margin: { left: M, right: M },
    styles: { font: "helvetica", fontSize: 9, cellPadding: 8, lineColor: [220, 218, 210], lineWidth: 0.5 },
    headStyles: { fillColor: BONE, textColor: MUTED, fontStyle: "bold" },
    head: [["Size", "Status", "Progress", "Reporting Period"]],
    body: [[
      `${input.project.size_acres.toLocaleString()} acres`,
      input.project.status.toUpperCase(),
      `${input.project.progress}%`,
      input.periodLabel,
    ]],
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 28;

  // Summary
  doc.setTextColor(...MUTED);
  doc.setFontSize(8);
  doc.text("EXECUTIVE SUMMARY", M, y);
  y += 14;
  doc.setTextColor(...INK);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10.5);
  const wrapped = doc.splitTextToSize(input.summary || "No summary provided.", W - M * 2);
  doc.text(wrapped, M, y);
  y += wrapped.length * 14 + 24;

  if (y > H - 200) { doc.addPage(); y = M; }

  // Updates table
  doc.setTextColor(...MUTED);
  doc.setFontSize(8);
  doc.text(`FIELD UPDATES · ${input.updates.length} ENTRIES`, M, y);
  y += 10;

  if (input.updates.length === 0) {
    doc.setTextColor(...MUTED);
    doc.setFont("helvetica", "italic");
    doc.setFontSize(10);
    doc.text("No field updates recorded in this period.", M, y + 18);
  } else {
    autoTable(doc, {
      startY: y + 6,
      theme: "striped",
      margin: { left: M, right: M },
      styles: { font: "helvetica", fontSize: 9, cellPadding: 8 },
      headStyles: { fillColor: FOREST, textColor: BONE, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [250, 249, 245] },
      head: [["Date", "Category", "Update", "Detail"]],
      body: input.updates.map((u) => [
        new Date(u.update_date).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }),
        u.category.toUpperCase(),
        u.title,
        (u.description || "").slice(0, 180),
      ]),
      columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 80 }, 2: { cellWidth: 140 } },
    });
  }

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(220, 218, 210);
    doc.line(M, H - 40, W - M, H - 40);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text("Farm 360 Ltd · Lagos, Nigeria · info@farm360.com", M, H - 24);
    doc.text(`Page ${i} of ${pageCount}`, W - M, H - 24, { align: "right" });
  }

  const blob = doc.output("blob");
  const safeName = input.project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const safePeriod = input.periodLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const filename = `farm360-${safeName}-${safePeriod}.pdf`;
  return { blob, filename };
}
