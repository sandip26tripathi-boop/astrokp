import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { jsPDF } from 'jspdf';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import { generateMasterKundli } from '@/lib/master-kundli-engine';
import { sanitizeBirthInput, withSelfHealing } from '@/lib/system/selfHealingGuard';

export const dynamic = 'force-dynamic';

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const PDF_HEADER_TEXT = 'Vedic Wisdom — KP Astrology Research Engine (www.vedicwisdom.world)';
const PDF_DISCLAIMER_HI =
  'अस्वीकरण: यह सामग्री केवल शैक्षिक एवं आध्यात्मिक मार्गदर्शन के उद्देश्य से प्रदान की गई है।';
const PDF_DISCLAIMER_EN =
  'Disclaimer: This material is provided solely for educational and spiritual guidance.';

function readKpRules(): string {
  const candidates = [
    path.join(process.cwd(), 'kp_rules.md'),
    path.join(process.cwd(), 'lib', 'kp_rules.md'),
  ];
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        return fs.readFileSync(p, 'utf-8').slice(0, 7000);
      }
    } catch {
      // Ignore and try next
    }
  }
  return '';
}

function sanitizeForbiddenTerms(text: string): string {
  return text
    .replace(/\bastrologer(s)?\b/gi, 'KP Researcher')
    .replace(/\bconsultant(s)?\b/gi, 'Research Engine')
    .replace(/ज्योतिषी/g, 'केपी शोधकर्ता')
    .replace(/परामर्शदाता/g, 'शोध इंजन');
}

function toAsciiSafe(text: string): string {
  // jsPDF built-in Helvetica supports Latin-1; normalize smart punctuation for clean rendering
  return text
    .replace(/[—–]/g, '-')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/•/g, '*')
    .replace(/[^\x20-\x7E\n]/g, ' ');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || 'Native').trim();
    const email = String(body.email || '').trim();
    const whatsapp = String(body.whatsapp || '').trim();
    const question = String(body.question || 'Complete KP Kundli & Life Guidance').trim();

    const chartInput = sanitizeBirthInput({
      name,
      dateOfBirth: body.dob || body.dateOfBirth || '1990-01-01',
      timeOfBirth: body.tob || body.timeOfBirth || '12:00',
      placeName: body.placeName || 'New Delhi, India',
      latitude: Number(body.latitude) || 28.6139,
      longitude: Number(body.longitude) || 77.209,
      timezone: Number(body.timezone) || 5.5,
      ayanamsa: 'KP_NEW',
    });

    const masterKundli = await withSelfHealing(
      async () => generateMasterKundli(chartInput),
      { tag: 'KPReportGenerate', retries: 2, initialDelayMs: 150 }
    );

    const cusps = masterKundli.cusps || [];
    const planets = masterKundli.planets || [];
    const dh = masterKundli.dashaHierarchy;
    const significators = (masterKundli as any).houseSignificators || [];

    const cuspsText = cusps
      .map(
        (c: any) =>
          `Cusp ${c.houseNumber}: ${c.signName} ${c.formattedSignDMS || ''} | SignLord: ${c.signLord} | StarLord: ${c.starLord} | SubLord: ${c.subLord}`
      )
      .join('\n');

    const planetsText = planets
      .map(
        (p: any) =>
          `${p.name}: ${p.signName} ${p.formattedSignDMS || ''} (H${p.house}) | StarLord: ${p.starLord} | SubLord: ${p.subLord}`
      )
      .join('\n');

    const activeDashaText = dh
      ? `${dh.mahadasha?.planet} MD (${dh.mahadasha?.startDate} to ${dh.mahadasha?.endDate}) | ${dh.antardasha?.planet} AD (${dh.antardasha?.startDate} to ${dh.antardasha?.endDate}) | ${dh.pratyantardasha?.planet} PD (${dh.pratyantardasha?.startDate} to ${dh.pratyantardasha?.endDate})`
      : 'Unavailable';

    const kpRules = readKpRules();

    let narrativeReport = '';
    if (apiKey) {
      const systemInstruction = `You are "${PDF_HEADER_TEXT}".
Generate a thorough, structured, multi-section KP Astrology Research Report based strictly on the Placidus Cusps, Planetary Positions, 4-Fold Significators, Vimshottari Dasha, and kp_rules.md below.

KP RULES (kp_rules.md):
${kpRules}

STRICT RULES:
1. NEVER use the words "Astrologer" or "Consultant" anywhere in your output.
2. Write in clear, articulate English using plain text section headings (no markdown # or ** symbols) so it formats cleanly in a formal research PDF.
3. Cover these 5 sections:
   SECTION 1: ASCENDANT & CORE NATAL PROMISE (1st, 7th, 10th Cuspal Sub-Lords)
   SECTION 2: CAREER, WEALTH & PROPERTY INTERLINKS (2, 6, 10, 11, 4 CSL Analysis)
   SECTION 3: MARRIAGE, FAMILY & PROGENY INTERLINKS (2, 5, 7, 11 vs 1, 6, 10)
   SECTION 4: ACTIVE VIMSHOTTARI DASHA-GOCHAR & SPECIFIC QUERY ANALYSIS
   SECTION 5: GROUNDED SATTVIC REMEDIES & PRACTICAL GUIDANCE
4. Always read Star Lords and Sub-Lords verbatim from the provided tables.`;

      const userPrompt = `Native: ${name}
Birth Details: ${chartInput.dateOfBirth} at ${chartInput.timeOfBirth}, ${chartInput.placeName} (${chartInput.latitude}, ${chartInput.longitude}, TZ ${chartInput.timezone})
Primary Question: ${question}

PLACIDUS CUSPS:
${cuspsText}

PLANETS:
${planetsText}

ACTIVE VIMSHOTTARI DASHA:
${activeDashaText}`;

      try {
        const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 15000));
        const aiCall = ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          config: {
            systemInstruction,
            temperature: 0.2,
            maxOutputTokens: 2048,
          },
        });
        const res: any = await Promise.race([aiCall, timeoutPromise]);
        if (res && res.text && res.text.trim().length > 50) {
          narrativeReport = sanitizeForbiddenTerms(res.text.trim());
        }
      } catch (err) {
        console.warn('[kp-report] Gemini fallback triggered:', err);
      }
    }

    if (!narrativeReport) {
      narrativeReport = sanitizeForbiddenTerms(
        `SECTION 1: ASCENDANT & CORE NATAL PROMISE\n` +
          `1st Cusp Sub-Lord: ${cusps[0]?.subLord || 'N/A'} (Star Lord: ${cusps[0]?.starLord || 'N/A'}).\n` +
          `7th Cusp Sub-Lord: ${cusps[6]?.subLord || 'N/A'} (Star Lord: ${cusps[6]?.starLord || 'N/A'}).\n` +
          `10th Cusp Sub-Lord: ${cusps[9]?.subLord || 'N/A'} (Star Lord: ${cusps[9]?.starLord || 'N/A'}).\n\n` +
          `SECTION 2: ACTIVE VIMSHOTTARI DASHA\n` +
          `Running Period: ${activeDashaText}.\n\n` +
          `SECTION 3: QUERY FOCUS\n` +
          `Inquiry: ${question}\n` +
          `Evaluation is grounded strictly in Placidus Cuspal Interlinks and 4-Fold Significators.\n\n` +
          `SECTION 4: PRACTICAL GUIDANCE\n` +
          `Maintain disciplined daily routines, morning meditation, and clear communication aligned with your running Dasha lords.`
      );
    }

    // Build Multi-Page PDF with jsPDF
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;
    const contentWidth = pageWidth - margin * 2;
    let cursorY = 24;

    const drawPageHeader = () => {
      doc.setFillColor(250, 246, 238); // Cream #FAF6EE
      doc.rect(0, 0, pageWidth, 16, 'F');
      doc.setDrawColor(176, 137, 66);
      doc.line(0, 16, pageWidth, 16);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(36, 24, 12);
      doc.text(toAsciiSafe(PDF_HEADER_TEXT), margin, 10.5);
    };

    const ensureSpace = (neededMm: number) => {
      if (cursorY + neededMm > pageHeight - 18) {
        doc.addPage();
        drawPageHeader();
        cursorY = 24;
      }
    };

    drawPageHeader();

    // Title Banner
    doc.setFillColor(235, 245, 238); // Pastel Green #EBF5EE
    doc.setDrawColor(107, 153, 119);
    doc.roundedRect(margin, cursorY, contentWidth, 26, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(31, 77, 48);
    doc.text('COMPREHENSIVE KP KUNDLI & 4-FOLD SIGNIFICATORS DOSSIER', margin + 4, cursorY + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(36, 24, 12);
    doc.text(
      toAsciiSafe(`Native: ${name} | DOB: ${chartInput.dateOfBirth} | TOB: ${chartInput.timeOfBirth} | Place: ${chartInput.placeName}`),
      margin + 4,
      cursorY + 15
    );
    doc.text(
      toAsciiSafe(`Active Dasha: ${activeDashaText}`),
      margin + 4,
      cursorY + 21
    );
    cursorY += 32;

    // Placidus Cusps Table
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(92, 58, 22);
    doc.text('1. PLACIDUS CUSPS & SUB-LORD TABLE (1 TO 12)', margin, cursorY);
    cursorY += 5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setFillColor(254, 249, 231); // Light Yellow #FEF9E7
    doc.rect(margin, cursorY, contentWidth, 6, 'F');
    doc.text('Cusp', margin + 2, cursorY + 4);
    doc.text('Sign & Degree', margin + 18, cursorY + 4);
    doc.text('Sign Lord', margin + 62, cursorY + 4);
    doc.text('Star Lord', margin + 96, cursorY + 4);
    doc.text('Sub-Lord (CSL)', margin + 134, cursorY + 4);
    cursorY += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    for (const c of cusps as any[]) {
      ensureSpace(6);
      doc.setTextColor(36, 24, 12);
      doc.text(`Cusp ${c.houseNumber}`, margin + 2, cursorY + 3.5);
      doc.text(toAsciiSafe(`${c.signName} ${c.formattedSignDMS || ''}`), margin + 18, cursorY + 3.5);
      doc.text(String(c.signLord || ''), margin + 62, cursorY + 3.5);
      doc.text(String(c.starLord || ''), margin + 96, cursorY + 3.5);
      doc.setFont('helvetica', 'bold');
      doc.text(String(c.subLord || ''), margin + 134, cursorY + 3.5);
      doc.setFont('helvetica', 'normal');
      cursorY += 5.2;
    }
    cursorY += 6;

    // Planetary Positions Table
    ensureSpace(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(92, 58, 22);
    doc.text('2. PLANETARY POSITIONS, STAR LORDS & SUB-LORDS', margin, cursorY);
    cursorY += 5;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setFillColor(254, 249, 231);
    doc.rect(margin, cursorY, contentWidth, 6, 'F');
    doc.text('Planet', margin + 2, cursorY + 4);
    doc.text('Sign & Degree', margin + 26, cursorY + 4);
    doc.text('House', margin + 72, cursorY + 4);
    doc.text('Star Lord', margin + 92, cursorY + 4);
    doc.text('Sub-Lord', margin + 130, cursorY + 4);
    cursorY += 7;

    doc.setFont('helvetica', 'normal');
    for (const p of planets as any[]) {
      ensureSpace(6);
      doc.setTextColor(36, 24, 12);
      doc.text(String(p.name || ''), margin + 2, cursorY + 3.5);
      doc.text(toAsciiSafe(`${p.signName} ${p.formattedSignDMS || ''}`), margin + 26, cursorY + 3.5);
      doc.text(`H${p.house || ''}`, margin + 72, cursorY + 3.5);
      doc.text(String(p.starLord || ''), margin + 92, cursorY + 3.5);
      doc.text(String(p.subLord || ''), margin + 130, cursorY + 3.5);
      cursorY += 5.2;
    }
    cursorY += 6;

    // 4-Fold Significators Summary (if present)
    if (Array.isArray(significators) && significators.length > 0) {
      ensureSpace(20);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(92, 58, 22);
      doc.text('3. 4-FOLD HOUSE SIGNIFICATORS MATRIX', margin, cursorY);
      cursorY += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      for (const sig of significators.slice(0, 12)) {
        ensureSpace(6);
        const allPl = Array.isArray(sig.allSignificators)
          ? sig.allSignificators.join(', ')
          : Array.isArray(sig.planets)
          ? sig.planets.join(', ')
          : '';
        const line = toAsciiSafe(`House ${sig.house || sig.houseNumber}: ${allPl || 'None'}`);
        doc.setTextColor(36, 24, 12);
        doc.text(line, margin + 2, cursorY);
        cursorY += 5;
      }
      cursorY += 5;
    }

    // Detailed Research Narrative
    ensureSpace(18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(92, 58, 22);
    doc.text('4. DETAILED KP RESEARCH ANALYSIS, DASHA-GOCHAR & REMEDIES', margin, cursorY);
    cursorY += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(36, 24, 12);
    const cleanedNarrative = toAsciiSafe(narrativeReport.replace(/\*\*/g, '').replace(/#+\s*/g, ''));
    const wrappedLines = doc.splitTextToSize(cleanedNarrative, contentWidth);
    for (const line of wrappedLines) {
      ensureSpace(5.5);
      doc.text(line, margin, cursorY);
      cursorY += 4.8;
    }

    // Final Disclaimer Box
    ensureSpace(20);
    cursorY += 4;
    doc.setFillColor(254, 249, 231);
    doc.setDrawColor(176, 137, 66);
    doc.roundedRect(margin, cursorY, contentWidth, 16, 2, 2, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(92, 58, 22);
    doc.text(PDF_DISCLAIMER_EN, margin + 4, cursorY + 6.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text('Source: Vedic Wisdom - KP Astrology Research Engine (www.vedicwisdom.world)', margin + 4, cursorY + 12);

    const pdfArrayBuffer = doc.output('arraybuffer');
    const pdfBase64 = Buffer.from(pdfArrayBuffer).toString('base64');
    const safeName = name.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 20) || 'native';
    const fileName = `vedicwisdom_kp_report_${safeName}.pdf`;

    // Optional Email Dispatch if email and SMTP credentials are configured
    let emailDispatched = false;
    const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER || '';
    const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '';
    if (email && smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: { user: smtpUser, pass: smtpPass },
        });
        await transporter.sendMail({
          from: `"Vedic Wisdom KP Engine" <${smtpUser}>`,
          to: email,
          subject: `Your KP Astrology Research Report — ${name}`,
          text: `${PDF_HEADER_TEXT}\n\nDear ${name},\n\nAttached is your comprehensive KP Kundli, Placidus Cusps, 4-Fold Significators & Dasha-Gochar PDF report.\n\n${PDF_DISCLAIMER_HI}\n${PDF_DISCLAIMER_EN}`,
          attachments: [
            {
              filename: fileName,
              content: Buffer.from(pdfArrayBuffer),
              contentType: 'application/pdf',
            },
          ],
        });
        emailDispatched = true;
      } catch (mailErr) {
        console.warn('[kp-report] Email dispatch failed:', mailErr);
      }
    }

    const whatsappSummaryText =
      `*${PDF_HEADER_TEXT}*\n` +
      `👤 *${name}* (${chartInput.dateOfBirth}, ${chartInput.timeOfBirth})\n` +
      `📌 *1st CSL:* ${cusps[0]?.subLord || '-'} | *7th CSL:* ${cusps[6]?.subLord || '-'} | *10th CSL:* ${cusps[9]?.subLord || '-'}\n` +
      `⏳ *Active Dasha:* ${activeDashaText}\n\n` +
      `_${PDF_DISCLAIMER_HI}_`;

    return NextResponse.json({
      success: true,
      fileName,
      pdfBase64,
      emailDispatched,
      whatsapp,
      whatsappSummaryText,
      disclaimerHi: PDF_DISCLAIMER_HI,
      disclaimerEn: PDF_DISCLAIMER_EN,
    });
  } catch (error: any) {
    console.error('Error in /api/kp-report:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'KP PDF report generation failed.' },
      { status: 500 }
    );
  }
}
