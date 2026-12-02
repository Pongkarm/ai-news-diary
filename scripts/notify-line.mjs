import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT_DIR, 'public', 'data');

function formatThaiDate(dateStr) {
  const months = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.',
  ];
  const [y, m, d] = dateStr.split('-').map(Number);
  return `${d} ${months[m - 1]} ${y + 543}`;
}

async function main() {
  const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const userId = process.env.LINE_USER_ID;
  const siteUrl = process.env.SITE_URL || 'https://pongkarm.github.io/ai-news-diary/';

  if (!token || !userId) {
    console.log('ℹ️ ยังไม่ได้ตั้งค่า LINE_CHANNEL_ACCESS_TOKEN หรือ LINE_USER_ID — ข้ามการส่งแจ้งเตือน LINE');
    return;
  }

  const indexRaw = await fs.readFile(path.join(DATA_DIR, 'index.json'), 'utf8');
  const indexData = JSON.parse(indexRaw);
  const latestDate = indexData.dates?.[0]?.date;
  if (!latestDate) {
    console.log('ℹ️ ไม่พบข้อมูลข่าวล่าสุดสำหรับส่ง LINE');
    return;
  }

  const digestRaw = await fs.readFile(path.join(DATA_DIR, `${latestDate}.json`), 'utf8');
  const digest = JSON.parse(digestRaw);

  const sortedItems = [...(digest.items || [])].sort(
    (a, b) => Number(Boolean(b.isMustRead)) - Number(Boolean(a.isMustRead))
  );
  const topFive = sortedItems.slice(0, 5);

  const headlineContents = topFive.map((item) => ({
    type: 'box',
    layout: 'horizontal',
    spacing: 'sm',
    contents: [
      {
        type: 'text',
        text: item.isMustRead ? '🔥' : item.emoji || '✨',
        size: 'sm',
        flex: 0,
      },
      {
        type: 'text',
        text: item.title,
        size: 'sm',
        color: '#3D332E',
        wrap: true,
        weight: item.isMustRead ? 'bold' : 'regular',
        flex: 1,
      },
    ],
  }));

  const flexPayload = {
    to: userId,
    messages: [
      {
        type: 'flex',
        altText: `☕ สรุปข่าว AI เช้าวันที่ ${formatThaiDate(latestDate)} (${digest.items.length} ข่าว)`,
        contents: {
          type: 'bubble',
          size: 'mega',
          header: {
            type: 'box',
            layout: 'vertical',
            backgroundColor: '#FFE7DA',
            paddingAll: '16px',
            contents: [
              {
                type: 'text',
                text: '☕ AI News Diary',
                weight: 'bold',
                size: 'lg',
                color: '#7B3A22',
              },
              {
                type: 'text',
                text: `ข่าวเช้าวันที่ ${formatThaiDate(latestDate)} • ${digest.items.length} ข่าว`,
                size: 'xs',
                color: '#8B4F39',
                margin: 'xs',
              },
            ],
          },
          body: {
            type: 'box',
            layout: 'vertical',
            backgroundColor: '#FFFBF5',
            spacing: 'md',
            paddingAll: '16px',
            contents: [
              {
                type: 'text',
                text: digest.moodNote || 'สรุปข่าว AI ยามเช้าพร้อมเสิร์ฟแล้วครับ ✨',
                size: 'xs',
                color: '#6B5E56',
                wrap: true,
              },
              {
                type: 'separator',
                color: '#ECE1D2',
              },
              ...headlineContents,
            ],
          },
          footer: {
            type: 'box',
            layout: 'vertical',
            backgroundColor: '#FFFBF5',
            paddingAll: '12px',
            contents: [
              {
                type: 'button',
                style: 'primary',
                color: '#E69A78',
                action: {
                  type: 'uri',
                  label: 'เปิดอ่านการ์ดทั้งหมด ☕',
                  uri: `${siteUrl}#date=${latestDate}`,
                },
              },
            ],
          },
        },
      },
    ],
  };

  const res = await fetch('https://api.line.me/v2/bot/message/push', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(flexPayload),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`LINE API error (${res.status}): ${errBody}`);
  }

  console.log(`✅ ส่งแจ้งเตือน LINE ประจำวันที่ ${latestDate} สำเร็จ!`);
}

main().catch((err) => {
  console.error('❌ ส่งแจ้งเตือน LINE ไม่สำเร็จ:', err);
  process.exit(1);
});
