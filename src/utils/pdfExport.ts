import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

/**
 * Export an HTML element to PDF (A4 format).
 * Uses html2canvas to capture the element, then jsPDF to create the PDF.
 */
export async function exportToPDF(
  element: HTMLElement,
  filename: string = 'invoice.pdf'
): Promise<void> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');

  // A4 dimensions in mm
  const pdfWidth = 210;
  const pdfHeight = 297;

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const imgWidth = pdfWidth;
  const imgHeight = (canvas.height * pdfWidth) / canvas.width;

  // If content is taller than one page, add multiple pages
  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
  heightLeft -= pdfHeight;

  // Menggunakan margin toleransi 1mm untuk mencegah halaman kosong ekstra akibat pembulatan
  while (heightLeft >= 1) {
    position -= pdfHeight; // Bergeser persis satu halaman ke bawah
    pdf.addPage();
    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pdfHeight;
  }

  pdf.save(filename);
}
