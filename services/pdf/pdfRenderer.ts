/**
 * Client-side PDF export. Per docs/DESIGN_SYSTEM_Dashboard.md section 14
 * point 6 (Print Styles): only the generated text, 1-inch margins, black
 * text, Times New Roman fallback for printer compatibility — overridden via
 * html2canvas's onclone so the on-screen warm-slate theme doesn't leak into
 * the exported document.
 *
 * html2pdf.js references browser globals (`self`) at module-evaluation time,
 * which crashes Next.js's server-side prerendering of the Client Component
 * that calls this — so it's dynamically imported here rather than statically,
 * deferring evaluation until this function actually runs in the browser.
 */
export async function exportElementToPdf(elementId: string, filename: string): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) {
    throw new Error(`Element #${elementId} not found for PDF export.`);
  }

  const html2pdf = (await import('html2pdf.js')).default;

  await html2pdf()
    .set({
      margin: 25.4, // 1 inch in mm
      filename,
      html2canvas: {
        scale: 2,
        onclone: (clonedDoc: Document) => {
          const cloned = clonedDoc.getElementById(elementId);
          if (cloned) {
            cloned.style.color = '#000000';
            cloned.style.fontFamily = '"Times New Roman", Times, serif';
          }
        },
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
    })
    .from(element)
    .save();
}
