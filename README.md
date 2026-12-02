# ☕ AI News Diary — เว็บสรุปข่าว AI ยามเช้า

เว็บแอปพลิเคชันสไตล์ **Soft Pastel & Cozy Stationery** ที่ดึงข่าว AI จากแหล่งข่าวชั้นนำทั่วโลกมาสรุปเป็นภาษาไทยให้อ่านง่ายๆ ทุกเช้าเวลา **05:30 น.** (ตามเวลาประเทศไทย)

## ✨ ฟีเจอร์หลัก
- **ดึงข่าวอัตโนมัติทุกเช้า 05:30 น.**: ใช้ GitHub Actions รันสคริปต์ดึง RSS Feed และให้ **Google Gemini** สรุปข่าวเด่นวันละ 8–12 ข่าว
- **🔥 แท็กข่าวใหญ่ & โหมดอ่าน 2 ระดับ**: ติดป้าย `🔥 ข่าวใหญ่ห้ามพลาด` บนการ์ดเด่นสุด 1–2 ใบ พร้อมปุ่มสลับอ่านแบบ **สรุป 10 วิ** และ **เจาะลึก**
- **🗓️ สรุปรายสัปดาห์ทุกวันอาทิตย์ (Weekly Recap)**: แท็บสรุปภาพรวมและเทรนด์ประจำสัปดาห์ใน Sidebar ด้านซ้าย
- **🎨 เปลี่ยนโทนสีได้ 4 โทน + Cozy Night Mode**: เลือกได้ทั้ง ครีมอุ่น, ซากุระ, มัทฉะ และโหมดกลางคืน
- **📱 ติดตั้งเป็นแอปมือถือ (PWA)**: กด *Add to Home Screen* บน iPhone (Safari) หรือ Android (Chrome) เพื่อเปิดใช้งานเต็มจอเหมือนแอปจริง
- **ซ่อนลิงก์ต้นทางแบบเนียนๆ**: ปกติจะซ่อนชื่อเว็บและลิงก์ต้นทางไว้ ถ้าอยากอ่านต่อค่อยกดปุ่ม **"แง้มดูลิงก์ต้นทาง"** ใต้การ์ดเพื่อเปิดลิ้นชัก
- **💬 แจ้งเตือนเข้า LINE ตอนเช้า (ทางเลือก)**: ส่งการ์ดสรุปหัวข้อเด่นเข้า LINE OA ส่วนตัวอัตโนมัติหลังอัปเดตเว็บเสร็จ

---

## 🚀 วิธีใช้งานบนเครื่อง (Local Development)

1. ติดตั้งแพ็กเกจ:
   ```bash
   npm install
   ```

2. เปิดหน้าเว็บเพื่อดูตัวอย่าง:
   ```bash
   npm run dev
   ```

3. ทดลองดึงข่าวจริง / สร้างสรุปรายสัปดาห์:
   ```bash
   node --env-file=.env scripts/fetch-news.mjs
   node --env-file=.env scripts/generate-weekly.mjs
   ```

---

## 💬 วิธีตั้งค่าแจ้งเตือนเข้า LINE (ฟรี 200 ข้อความ/เดือน)

1. ไปที่ [LINE Developers Console](https://developers.line.biz/console/) > สร้าง **Provider** และสร้าง Channel ประเภท **Messaging API**
2. ในแท็บ **Messaging API**:
   - กด Issue ตรง **Channel access token (long-lived)** เพื่อคัดลอก Token
   - สแกน QR Code เพื่อแอดบอท LINE OA ของตัวเองเป็นเพื่อน
3. ในแท็บ **Basic settings**:
   - คัดลอก **Your user ID** (ขึ้นต้นด้วย `U...`)
4. นำทั้ง 2 ค่าไปใส่ใน GitHub Repo > **Settings > Secrets and variables > Actions**:
   - `LINE_CHANNEL_ACCESS_TOKEN`
   - `LINE_USER_ID`
5. หลังจากนี้ทุกเช้าหลังเว็บอัปเดตเสร็จ ระบบจะส่งการ์ดข่าวเด่นเข้า LINE ให้อัตโนมัติครับ

---

## 🌐 วิธีนำขึ้น GitHub Pages (ให้ดึงข่าวเองทุกเช้า 05:30 น.)

1. ไปที่ **Settings > Secrets and variables > Actions** แล้วเพิ่ม Secret:
   - `GEMINI_API_KEY`: ใส่ Google Gemini API Key
2. ไปที่ **Settings > Pages** ตรง **Source** เลือก **GitHub Actions**
3. ระบบจะทำงานอัตโนมัติทุกวันเวลา **05:30 น.** (`30 22 * * *` UTC) และสร้าง Weekly Recap ทุกเช้าวันอาทิตย์
