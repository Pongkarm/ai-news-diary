import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'public', 'data');
const WEEKLY_DIR = path.join(DATA_DIR, 'weekly');

const PASTEL_THEMES = ['peach', 'mint', 'lavender', 'sky', 'butter'];

const WEEKLY_SCHEMA = {
  type: 'object',
  properties: {
    overview: {
      type: 'string',
      description: '3-4 sentence Thai executive overview of the week in AI.',
    },
    trends: {
      type: 'array',
      minItems: 3,
      maxItems: 5,
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          description: { type: 'string' },
          emoji: { type: 'string' },
        },
        required: ['title', 'description', 'emoji'],
      },
    },
    topStories: {
      type: 'array',
      minItems: 3,
      maxItems: 4,
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          whyItMatters: { type: 'string' },
          sourceName: { type: 'string' },
          sourceUrl: { type: 'string' },
          date: { type: 'string' },
          emoji: { type: 'string' },
        },
        required: ['title', 'whyItMatters', 'sourceName', 'sourceUrl', 'date', 'emoji'],
      },
    },
    watchNextWeek: {
      type: 'string',
      description: '1-2 sentences in Thai on what to watch next week.',
    },
  },
  required: ['overview', 'trends', 'topStories', 'watchNextWeek'],
};

function getBangkokDateStr() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getIsoWeekId(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function formatThaiRange(dates) {
  const months = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ];
  const sorted = [...dates].sort();
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const [y1, m1, d1] = first.split('-').map(Number);
  const [y2, m2, d2] = last.split('-').map(Number);
  if (first === last) {
    return `${d1} ${months[m1 - 1]} ${y1 + 543}`;
  }
  return `${d1} ${months[m1 - 1]} – ${d2} ${months[m2 - 1]} ${y2 + 543}`;
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    console.error('❌ ไม่พบ GEMINI_API_KEY สำหรับสร้างสรุปรายสัปดาห์');
    process.exit(1);
  }

  const indexRaw = await fs.readFile(path.join(DATA_DIR, 'index.json'), 'utf8');
  const indexData = JSON.parse(indexRaw);
  const recentDates = (indexData.dates || []).slice(0, 7).map((d) => d.date);

  if (recentDates.length === 0) {
    console.error('❌ ไม่มีข้อมูลข่าวรายวันสำหรับสรุปรายสัปดาห์');
    process.exit(1);
  }

  const digests = [];
  for (const date of recentDates) {
    const raw = await fs.readFile(path.join(DATA_DIR, `${date}.json`), 'utf8');
    digests.push(JSON.parse(raw));
  }

  const compactStories = digests.flatMap((d) =>
    (d.items || []).map((item) => ({
      date: d.date,
      title: item.title,
      summary: item.summary,
      category: item.category,
      isMustRead: Boolean(item.isMustRead),
      sourceName: item.sourceName,
      sourceUrl: item.sourceUrl,
      emoji: item.emoji,
    }))
  );

  const validUrlMap = new Map(compactStories.map((s) => [s.sourceUrl, s]));
  const weekId = getIsoWeekId(getBangkokDateStr());
  const dateRangeLabel = formatThaiRange(recentDates);

  const ai = new GoogleGenAI({ apiKey });
  const primaryModel = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
  const modelsToTry =
    primaryModel === 'gemini-3.5-flash-lite'
      ? [primaryModel]
      : [primaryModel, 'gemini-3.5-flash-lite'];

  const prompt = `คุณคือบรรณาธิการข่าว AI ประจำ "AI News Diary"
จากข่าว AI ตลอดสัปดาห์ (${dateRangeLabel}) ด้านล่าง ให้สรุปเป็นรายงาน "สรุปข่าว AI ประจำสัปดาห์" ภาษาไทยที่อ่านสนุก เห็นภาพรวมชัดเจน:
1. overview: ภาพรวมวงการ AI สัปดาห์นี้ 3-4 ประโยค
2. trends: จับกลุ่ม 3-5 เทรนด์หลักที่เกิดขึ้นในสัปดาห์นี้
3. topStories: คัด 3-4 ข่าวเด่นที่สุดของสัปดาห์ พร้อมระบุ whyItMatters และใช้ sourceUrl, sourceName, date ตรงตามข้อมูลที่ให้เท่านั้น (ห้ามแต่ง URL ใหม่)
4. watchNextWeek: สิ่งที่น่าจับตาต่อในสัปดาห์หน้า 1-2 ประโยค

ข้อมูลข่าวในสัปดาห์นี้:
${JSON.stringify(compactStories, null, 2)}`;

  let parsed = null;
  let lastError = null;
  for (const model of modelsToTry) {
    try {
      console.log(`🗓️ กำลังสร้างสรุปรายสัปดาห์ ${weekId} ด้วย Gemini (${model})...`);
      const response = await ai.interactions.create({
        model,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: WEEKLY_SCHEMA,
        },
      });
      if (!response.output_text) {
        throw new Error('Empty response from Gemini');
      }
      parsed = JSON.parse(response.output_text);
      break;
    } catch (err) {
      lastError = err;
      console.warn(`⚠️  โมเดล ${model} ไม่สำเร็จ: ${err.message}`);
    }
  }

  if (!parsed) {
    throw lastError || new Error('Failed to generate weekly recap');
  }

  const recap = {
    weekId,
    dateRangeLabel,
    generatedAt: new Date().toISOString(),
    overview: parsed.overview,
    trends: (parsed.trends || []).map((t, idx) => ({
      title: t.title,
      description: t.description,
      emoji: t.emoji || '✨',
      colorTheme: PASTEL_THEMES[idx % PASTEL_THEMES.length],
    })),
    topStories: (parsed.topStories || [])
      .filter((s) => validUrlMap.has(s.sourceUrl))
      .map((s) => {
        const orig = validUrlMap.get(s.sourceUrl);
        return {
          title: s.title,
          whyItMatters: s.whyItMatters,
          sourceName: orig.sourceName,
          sourceUrl: orig.sourceUrl,
          date: orig.date,
          emoji: s.emoji || orig.emoji || '🏆',
        };
      }),
    watchNextWeek: parsed.watchNextWeek,
  };

  await fs.mkdir(WEEKLY_DIR, { recursive: true });
  const weekPath = path.join(WEEKLY_DIR, `${weekId}.json`);
  await fs.writeFile(weekPath, JSON.stringify(recap, null, 2) + '\n', 'utf8');

  const weeklyIndexPath = path.join(WEEKLY_DIR, 'index.json');
  let weeklyIndex = { updatedAt: new Date().toISOString(), weeks: [] };
  try {
    weeklyIndex = JSON.parse(await fs.readFile(weeklyIndexPath, 'utf8'));
  } catch {
    // New weekly index
  }

  const filtered = (weeklyIndex.weeks || []).filter((w) => w.weekId !== weekId);
  filtered.unshift({
    weekId,
    dateRangeLabel,
    trendCount: recap.trends.length,
  });
  filtered.sort((a, b) => b.weekId.localeCompare(a.weekId));

  await fs.writeFile(
    weeklyIndexPath,
    JSON.stringify({ updatedAt: new Date().toISOString(), weeks: filtered }, null, 2) + '\n',
    'utf8'
  );

  console.log(`✅ สร้างสรุปรายสัปดาห์ ${weekId} ลง ${weekPath} เรียบร้อยแล้ว!`);
}

main().catch((err) => {
  console.error('❌ เกิดข้อผิดพลาด:', err);
  process.exit(1);
});
