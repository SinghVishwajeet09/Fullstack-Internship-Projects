import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { config } from '../config';

export interface CertificateData {
  certificateCode: string;
  studentName: string;
  courseTitle: string;
  completionDate: string;
  instructorName: string;
}

export class CertificateService {
  private outputDir: string;

  constructor() {
    this.outputDir = path.resolve(process.cwd(), config.uploadDir, 'certificates');
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  public async generateCertificate(data: CertificateData): Promise<string> {
    const fileName = `certificate_${data.certificateCode}.pdf`;
    const filePath = path.join(this.outputDir, fileName);

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        layout: 'landscape',
        size: 'A4',
        margins: { top: 40, bottom: 40, left: 50, right: 50 },
      });

      const writeStream = fs.createWriteStream(filePath);
      doc.pipe(writeStream);

      // Certificate Double Border
      doc.rect(20, 20, 802, 555).lineWidth(3).strokeColor('#4c1d95').stroke();
      doc.rect(26, 26, 790, 543).lineWidth(1).strokeColor('#8b5cf6').stroke();

      // Header India Branding
      doc.fontSize(14).font('Helvetica-Bold').fillColor('#7c3aed').text('LEARNOVA INDIA · NATIONAL EDTECH PLATFORM', 0, 70, { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(30).font('Helvetica-Bold').fillColor('#1e1b4b').text('CERTIFICATE OF COURSE COMPLETION', { align: 'center' });
      
      doc.moveDown(0.8);
      doc.fontSize(14).font('Helvetica').fillColor('#6b7280').text('This is to certify that', { align: 'center' });
      
      // Recipient Name
      doc.moveDown(0.6);
      doc.fontSize(28).font('Helvetica-Bold').fillColor('#4338ca').text(data.studentName, { align: 'center' });
      
      doc.moveDown(0.6);
      doc.fontSize(13).font('Helvetica').fillColor('#6b7280').text('has successfully completed the comprehensive technical curriculum for', { align: 'center' });
      
      // Course Name
      doc.moveDown(0.6);
      doc.fontSize(20).font('Helvetica-Bold').fillColor('#111827').text(data.courseTitle, { align: 'center' });

      // Footer Information
      const bottomY = 460;
      doc.fontSize(12).font('Helvetica-Bold').fillColor('#374151').text(`Faculty: ${data.instructorName}`, 80, bottomY);
      doc.fontSize(10).font('Helvetica').fillColor('#9ca3af').text('Verified Course Instructor (India)', 80, bottomY + 16);

      doc.fontSize(12).font('Helvetica-Bold').fillColor('#374151').text(`Issued: ${data.completionDate} (IST)`, 400, bottomY, { align: 'center' });
      doc.fontSize(10).font('Helvetica').fillColor('#9ca3af').text('Govt & Industry Recognized Skills', 400, bottomY + 16, { align: 'center' });

      doc.fontSize(12).font('Helvetica-Bold').fillColor('#374151').text(`ID: ${data.certificateCode}`, 560, bottomY, { align: 'right' });
      doc.fontSize(10).font('Helvetica').fillColor('#9ca3af').text('learnova.in/verify', 560, bottomY + 16, { align: 'right' });

      doc.end();

      writeStream.on('finish', () => {
        const relativeUrl = `/uploads/certificates/${fileName}`;
        resolve(relativeUrl);
      });

      writeStream.on('error', (err) => {
        reject(err);
      });
    });
  }
}

export const certificateService = new CertificateService();
