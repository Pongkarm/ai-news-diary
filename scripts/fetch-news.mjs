import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Parser from 'rss-parser';
import { GoogleGenAI } from '@google/genai';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'public', 'data');

const PASTEL_THEMES = ['peach', 'mint', 'lavender', 'sky', 'butter'];

const RSS_FEEDS = [
  { name: 'TechCrunch AI', url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
  { name: 'The Verge AI', url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' },
  { name: 'MIT Technology Review', url: 'https://www.technologyreview.com/topic/artificial-intelligence/feed' },
  { name: 'Ars Technica AI', url: 'https://arstechnica.com/ai/feed/' },
  { name: 'OpenAI News', url: 'https://openai.com/news/rss.xml' },
  { name: 'Google AI Blog', url: 'https://blog.google/technology/ai/rss/' },
  { name: 'Hugging Face Blog', url: 'https://huggingface.co/blog/feed.xml' },
  { name: 'VentureBeat AI', url: 'https://venturebeat.com/category/ai/feed/' },
];

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    moodNote: {
      type: 'string',
      description: 'Short warm Thai morning greeting summarizing today AI news vibe with 1-2 cute emojis.',
    },
    items: {
      type: 'array',
      minItems: 8,
      maxItems: 12,
      items: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Concise, engaging Thai headline.',
          },
          summary: {
            type: 'string',
            description: '2 short sentences in natural Thai for 10-second quick reading.',
          },
          deepDive: {
            type: 'string',
            description: '3-4 sentences in natural Thai explaining deeper context, technical/industry details, and impact.',
          },
          keyTakeaway: {
            type: 'string',
            description: '1 short Thai sentence highlighting why this matters.',
          },
          category: {
            type: 'string',
            enum: ['Model', 'Tools', 'Research', 'Business', 'Policy'],
          },
          emoji: {
            type: 'string',
            description: 'Single cute relevant emoji.',
          },
          isMustRead: {
            type: 'boolean',
            description: 'True ONLY for the top 1-2 biggest/most impactful stories of the day.',
          },
          sourceName: {
            type: 'string',
            description: 'Exact sourceName from the input list.',
          },
          sourceUrl: {
            type: 'string',
            description: 'Exact sourceUrl from the input list. Do not modify or invent URLs.',
          },
          publishedAt: {
            type: 'string',
            description: 'ISO 8601 timestamp from the input list.',
          },
        },
        required: [
          'title',
          'summary',
          'deepDive',
          'keyTakeaway',
          'category',
          'emoji',
          'isMustRead',
          'sourceName',
          'sourceUrl',
          'publishedAt',
        ],
      },
    },
  },
  required: ['moodNote', 'items'],
};

function getBangkokDateString() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function stripHtml(text = '') {
  return text
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 420);
}

async function fetchSingleFeed(parser, feed) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'AI-News-Diary-Bot/1.0 (+https://github.com)',
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const xml = await res.text();
    const parsed = await parser.parseString(xml);
    return (parsed.items || [])
      .filter((item) => item.title && item.link)
      .map((item) => ({
        title: String(item.title).trim(),
        snippet: stripHtml(item.contentSnippet || item.content || item.summary || ''),
        sourceName: feed.name,
        sourceUrl: String(item.link).trim(),
        publishedAt: item.isoDate || item.pubDate || new Date().toISOString(),
      }));
  } catch (err) {
    console.warn(`⚠️  ข้ามฟีด ${feed.name}: ${err.message}`);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchAllFeeds() {
  const parser = new Parser();
  const results = await Promise.all(RSS_FEEDS.map((feed) => fetchSingleFeed(parser, feed)));
  const merged = results.flat();

  const seen = new Set();
  const unique = [];
  for (const item of merged) {
    if (!seen.has(item.sourceUrl)) {
      seen.add(item.sourceUrl);
      unique.push(item);
    }
  }

  unique.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const cutoff = Date.now() - 48 * 60 * 60 * 1000;
  const recent = unique.filter((item) => {
    const ts = new Date(item.publishedAt).getTime();
    return !Number.isNaN(ts) && ts >= cutoff;
  });

  return (recent.length >= 12 ? recent : unique).slice(0, 35);
}

async function summarizeWithGemini(candidates, todayStr) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    console.error('❌ ไม่พบ GEMINI_API_KEY ใน Environment Variables');
    console.error('   กรุณาตั้งค่า GEMINI_API_KEY (หรือใส่ใน GitHub Secrets) แล้วลองใหม่อีกครั้ง');
    process.exit(1);
  }

  const ai = new GoogleGenAI({ apiKey });
  const primaryModel = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
  const modelsToTry =
    primaryModel === 'gemini-3.5-flash-lite'
      ? [primaryModel]
      : [primaryModel, 'gemini-3.5-flash-lite'];

  const prompt = `คุณคือบรรณาธิการข่าว AI ประจำ "AI News Diary" ที่สรุปข่าวเช้าเวลา 05:30 น.
จากรายการข่าว AI ด้านล่าง (ประจำวันที่ ${todayStr}) ให้คัดเลือก 8 ถึง 12 ข่าวที่สำคัญ น่าสนใจ และหลากหลายหมวดหมู่ที่สุด (Model, Tools, Research, Business, Policy)

ข้อกำหนด:
1. เขียนเป็นภาษาไทยที่เป็นธรรมชาติ อ่านง่าย น่าอ่านยามเช้า:
   - title: หัวข้อข่าวกระชับน่าสนใจ
   - summary: สรุปสั้น 10 วินาที (2 ประโยค)
   - deepDive: อธิบายเจาะลึกเพิ่มเติม 3-4 ประโยค ทั้งบริบทและผลกระทบต่อผู้ใช้หรือวงการ
   - keyTakeaway: ประโยคสั้น 1 ประโยคสรุปว่าเรื่องนี้สำคัญยังไง
2. ตั้งค่า isMustRead: true เฉพาะข่าวที่ใหญ่และสำคัญที่สุดเพียง 1-2 ข่าวของวันนี้เท่านั้น (ข่าวอื่นเป็น false)
3. ห้ามเปลี่ยนหรือแต่ง URL ใหม่เด็ดขาด ต้องใช้ sourceUrl และ sourceName ตรงตามรายการที่ให้เท่านั้น
4. moodNote ให้เขียนทักทายยามเช้าสั้นๆ เป็นภาษาไทย 1 ประโยคพร้อมอิโมจิน่ารัก 1-2 ตัว

รายการข่าวต้นฉบับ:
${JSON.stringify(candidates, null, 2)}`;

  let lastError = null;
  for (const model of modelsToTry) {
    try {
      console.log(`🤖 กำลังสรุปข่าวด้วย Gemini (${model})...`);
      const response = await ai.interactions.create({
        model,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: RESPONSE_SCHEMA,
        },
      });

      const rawText = response.output_text;
      if (!rawText) {
        throw new Error('Gemini returned empty output_text');
      }
      return JSON.parse(rawText);
    } catch (err) {
      lastError = err;
      console.warn(`⚠️  โมเดล ${model} ไม่สำเร็จ: ${err.message}`);
    }
  }

  throw lastError || new Error('Failed to summarize news with Gemini');
}

async function main() {
  const todayStr = getBangkokDateString();
  console.log(`☕ เริ่มดึงข่าว AI ประจำวันที่ ${todayStr} (Asia/Bangkok)...`);

  const candidates = await fetchAllFeeds();
  if (candidates.length === 0) {
    console.error('❌ ไม่สามารถดึงข่าวจาก RSS Feed ได้เลย');
    process.exit(1);
  }
  console.log(`📰 ดึงข่าวตั้งต้นได้ ${candidates.length} รายการ`);

  const aiResult = await summarizeWithGemini(candidates, todayStr);

  const validUrls = new Map(candidates.map((c) => [c.sourceUrl, c]));
  let mustReadCount = 0;

  const validItems = (aiResult.items || [])
    .filter((item) => validUrls.has(item.sourceUrl))
    .slice(0, 12)
    .map((item, idx) => {
      const original = validUrls.get(item.sourceUrl);
      const seq = String(idx + 1).padStart(2, '0');
      const allowMustRead = Boolean(item.isMustRead) && mustReadCount < 2;
      if (allowMustRead) mustReadCount += 1;

      return {
        id: `${todayStr}-${seq}`,
        title: item.title,
        summary: item.summary,
        deepDive: item.deepDive || '',
        keyTakeaway: item.keyTakeaway,
        category: item.category,
        emoji: item.emoji || '✨',
        sourceName: original.sourceName,
        sourceUrl: original.sourceUrl,
        publishedAt: original.publishedAt,
        colorTheme: PASTEL_THEMES[idx % PASTEL_THEMES.length],
        isMustRead: allowMustRead,
      };
    });

  if (validItems.length === 0) {
    console.error('❌ ไม่พบรายการข่าวที่ผ่านการตรวจสอบ URL ต้นทาง');
    process.exit(1);
  }

  const digest = {
    date: todayStr,
    generatedAt: new Date().toISOString(),
    moodNote: aiResult.moodNote || 'สรุปข่าว AI ยามเช้า คัดมาให้อ่านเพลินๆ ☕✨',
    items: validItems,
  };

  await fs.mkdir(DATA_DIR, { recursive: true });
  const digestPath = path.join(DATA_DIR, `${todayStr}.json`);
  await fs.writeFile(digestPath, JSON.stringify(digest, null, 2) + '\n', 'utf8');

  const indexPath = path.join(DATA_DIR, 'index.json');
  let indexData = { updatedAt: new Date().toISOString(), dates: [] };
  try {
    const existing = await fs.readFile(indexPath, 'utf8');
    indexData = JSON.parse(existing);
  } catch {
    // First time creating index.json
  }

  const filteredDates = (indexData.dates || []).filter((d) => d.date !== todayStr);
  filteredDates.unshift({
    date: todayStr,
    count: validItems.length,
    moodNote: digest.moodNote,
  });
  filteredDates.sort((a, b) => b.date.localeCompare(a.date));

  const updatedIndex = {
    updatedAt: new Date().toISOString(),
    dates: filteredDates,
  };
  await fs.writeFile(indexPath, JSON.stringify(updatedIndex, null, 2) + '\n', 'utf8');

  console.log(`✅ บันทึกข่าว ${validItems.length} การ์ด (🔥 ${mustReadCount} ข่าวใหญ่) ลง ${digestPath} เรียบร้อยแล้ว!`);
}

main().catch((err) => {
  console.error('❌ เกิดข้อผิดพลาด:', err);
  process.exit(1);
});
