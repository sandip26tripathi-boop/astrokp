import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { generateMasterKundli } from '@/lib/master-kundli-engine';
import { sanitizeBirthInput, withSelfHealing } from '@/lib/system/selfHealingGuard';
import { evaluateGochar } from '@/lib/gochar-evaluator';
import { synthesizeFastKPAnswer } from '@/lib/kp-fast-synthesizer';

export const dynamic = 'force-dynamic';

const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

function readKpRulesExcerpt(): string {
  const candidates = [
    path.join(process.cwd(), 'kp_rules.md'),
    path.join(process.cwd(), 'lib', 'kp_rules.md'),
  ];
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        return fs.readFileSync(filePath, 'utf-8').slice(0, 6500);
      }
    } catch {
      // Ignore read errors and try next
    }
  }
  return '';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || 'Visitor').trim();
    const whatsapp = String(body.whatsapp || '').trim();
    const question = String(body.question || '').trim();
    const language: 'hi' | 'en' = body.language === 'en' ? 'en' : 'hi';

    if (!question) {
      return NextResponse.json(
        { success: false, error: language === 'hi' ? 'कृपया अपना प्रश्न लिखें।' : 'Please enter your question.' },
        { status: 400 }
      );
    }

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
      { tag: 'QuickAskKundli', retries: 2, initialDelayMs: 150 }
    );

    const cuspsTable = (masterKundli.cusps || [])
      .map(
        (c: any) =>
          `Cusp ${c.houseNumber || c.cuspNumber}: ${c.signName} ${c.formattedSignDMS || ''} | SignLord=${c.signLord}, StarLord=${c.starLord}, SubLord=${c.subLord}`
      )
      .join('\n');

    const planetsTable = (masterKundli.planets || [])
      .map(
        (p: any) =>
          `${p.name}: ${p.signName} ${p.formattedSignDMS || ''} (House ${p.house || p.occupiedHouse}) | StarLord=${p.starLord}, SubLord=${p.subLord}`
      )
      .join('\n');

    const dh = masterKundli.dashaHierarchy;
    const activeDasha = dh
      ? `${dh.mahadasha?.planet} MD (${dh.mahadasha?.startDate}–${dh.mahadasha?.endDate}) -> ${dh.antardasha?.planet} AD (${dh.antardasha?.startDate}–${dh.antardasha?.endDate}) -> ${dh.pratyantardasha?.planet} PD (${dh.pratyantardasha?.startDate}–${dh.pratyantardasha?.endDate})`
      : 'Unavailable';

    const kpRules = readKpRulesExcerpt();

    let answer = '';

    if (apiKey) {
      const systemInstruction = `You are VedicWisdom KP AI Engine. Ground your answer strictly in the provided Placidus Cusps, Planetary Positions, Active Vimshottari Dasha, and kp_rules.md below.

KP RULES REFERENCE (kp_rules.md):
${kpRules}

STRICT INSTRUCTIONS:
1. Language: Reply strictly in ${language === 'hi' ? 'clear, natural Hindi (Devanagari)' : 'clear, natural Indian English'}.
2. Length: Strictly **130 to 160 words** (concise, ~150 words).
3. Calculation-First: Read the exact Cuspal Sub-Lord (CSL), Star Lord, and Sub-Lord verbatim from the Placidus Cusps table below. Never invent or guess any planet's Star Lord or Sub-Lord.
4. No Generic Filler: NEVER say "next 2-3 months" or "soon" unless the active Dasha/AD/PD actually triggers the relevant houses now. State clearly whether the event is Promised, Delayed, Conditional, or Denied, and cite the exact running MD-AD-PD.
5. End with a calm 1-line note inviting them to explore the full chart on www.vedicwisdom.world.`;

      const userPrompt = `Native: ${name} (${chartInput.dateOfBirth}, ${chartInput.timeOfBirth}, ${chartInput.placeName})
Question: ${question}

PLACIDUS CUSPS (KP NEW AYANAMSA):
${cuspsTable}

PLANETARY POSITIONS:
${planetsTable}

ACTIVE VIMSHOTTARI DASHA:
${activeDasha}`;

      try {
        const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 12000));
        const aiCall = ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          config: {
            systemInstruction,
            temperature: 0.2,
            maxOutputTokens: 512,
          },
        });
        const res: any = await Promise.race([aiCall, timeoutPromise]);
        if (res && res.text && res.text.trim().length > 20) {
          answer = res.text.trim();
        }
      } catch (aiErr) {
        console.warn('[quick-ask] Gemini fallback triggered:', aiErr);
      }
    }

    if (!answer) {
      const gochar = evaluateGochar();
      answer = synthesizeFastKPAnswer(masterKundli as any, gochar, question, language, []);
    }

    const lagnaCusp = (masterKundli.cusps || [])[0];
    const seventhCusp = (masterKundli.cusps || [])[6];
    const tenthCusp = (masterKundli.cusps || [])[9];
    const moonPlanet = (masterKundli.planets || []).find(
      (p: any) => (p.name || '').toLowerCase() === 'moon'
    );

    return NextResponse.json({
      success: true,
      answer,
      kundliSummary: {
        name,
        whatsapp,
        lagna: lagnaCusp ? `${lagnaCusp.signName} (CSL: ${lagnaCusp.subLord})` : 'Calculated',
        moonSign: moonPlanet ? `${moonPlanet.signName} (${moonPlanet.nakshatraName || ''})` : 'Calculated',
        seventhCsl: seventhCusp ? `${seventhCusp.subLord} (Star: ${seventhCusp.starLord})` : '',
        tenthCsl: tenthCusp ? `${tenthCusp.subLord} (Star: ${tenthCusp.starLord})` : '',
        activeDasha,
      },
      masterKundli: {
        planets: masterKundli.planets,
        cusps: masterKundli.cusps,
        dashaHierarchy: masterKundli.dashaHierarchy,
      },
    });
  } catch (error: any) {
    console.error('Error in /api/kp-insights/quick-ask:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Unable to process KP Quick Ask.' },
      { status: 500 }
    );
  }
}
