# مصفوفة أيزنهاور — نظام إدارة المهام والأولويات

نظام كامل لإدارة المهام مبني على مصفوفة أيزنهاور (عاجل/مهم)، مبني بـ **Node.js + Express + PostgreSQL** مع واجهة ويب بسيطة.

## المكونات

- `server.js` — سيرفر Express الرئيسي
- `routes/tasks.js` — API لإدارة المهام (CRUD)
- `db/schema.sql` — مخطط قاعدة البيانات
- `db/pool.js` — اتصال PostgreSQL
- `public/` — الواجهة الأمامية (HTML/CSS/JS بدون أي framework)

## التشغيل محلياً

### 1. تثبيت المتطلبات
```bash
npm install
```

### 2. إعداد قاعدة البيانات
تأكد إن PostgreSQL شغال عندك، ثم أنشئ قاعدة البيانات:
```bash
createdb eisenhower_tasks
```

### 3. إعداد متغيرات البيئة
```bash
cp .env.example .env
```
عدّل ملف `.env` وحط بيانات اتصال قاعدة البيانات عندك.

### 4. إنشاء الجداول
```bash
npm run db:init
```

### 5. تشغيل السيرفر
```bash
npm start
```
افتح المتصفح على: `http://localhost:3000`

## واجهة API

| Method | Endpoint | الوظيفة |
|--------|----------|---------|
| GET | `/api/tasks` | كل المهام (فلاتر اختيارية: `?quadrant=`, `?status=`, `?project=`) |
| GET | `/api/tasks/:id` | مهمة واحدة |
| POST | `/api/tasks` | إنشاء مهمة |
| PUT | `/api/tasks/:id` | تعديل مهمة |
| DELETE | `/api/tasks/:id` | حذف مهمة |

## رفع المشروع على GitHub

### 1. أنشئ Repository جديد
اذهب إلى [github.com/new](https://github.com/new)، واكتب اسم مثل `eisenhower-tasks`، واختر **Private** أو **Public**، **بدون** ما تضيف README أو .gitignore (عشان ما يتعارض مع الملفات الموجودة عندك).

### 2. من جهازك، داخل مجلد المشروع
```bash
git init
git add .
git commit -m "النسخة الأولى: نظام مصفوفة أيزنهاور"
git branch -M main
git remote add origin https://github.com/USERNAME/eisenhower-tasks.git
git push -u origin main
```
غيّر `USERNAME` باسم حسابك على GitHub.

### 3. الاستضافة (اختياري)
تقدر تستضيف السيرفر والقاعدة مجاناً على منصات مثل:
- **Railway** أو **Render** — يوفرون PostgreSQL مُدار + استضافة Node.js
- بعد الربط، خلي `DATABASE_URL` في متغيرات البيئة عندهم يشير لقاعدة البيانات، وشغّل `npm run db:init` مرة وحدة لإنشاء الجداول.

## ملاحظات
- كل المصفوفة والحقول بالعربي مطابقة لنفس البنية المستخدمة في قاعدة Notion.
- الكود بسيط ومباشر عمداً — مفيد كخطوة تعلم لـ Express وPostgreSQL بجانب مشروعك Life OS.
