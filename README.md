# Speedoodle 🚀 — בדיקת מהירות אינטרנט

אתר קטן בסגנון Fast.com לבדיקת מהירות (הורדה, העלאה ופינג) מול Cloudflare.

## הרצה מקומית
```bash
npm install
npm run build
npx next start
```
ואז לפתוח את [http://localhost:3000](http://localhost:3000). בדיקת ההעלאה דורשת את נקודת הקצה `/api/upload` ואינה פועלת באמצעות שרת קבצים סטטיים בלבד.

בדיקת הווידאו מודדת מהירות ו־HTTP latency/jitter לשרת הבדיקה, ולא packet loss או את החיבור לשרתי Zoom/Meet. מחשבון רוחב הפס מציג הערכה בלבד.

## מודעות
סקריפט AdSense נטען בדפים; מודעות אוטומטיות תלויות בהגדרות ובאישור בחשבון AdSense. יחידות ידניות בדפים המשניים מושבתות כברירת מחדל: כדי להפעילן יש להגדיר בזמן הבנייה `NEXT_PUBLIC_ADSENSE_SLOT` עם מזהה יחידה אמיתי. יש לוודא הצגה, מרחק מכפתורים ויציבות פריסה בפריסה בפועל.

## פריסה ל-Vercel
1. היכנס ל-[Vercel](https://vercel.com) → Import Project
2. בחר את הריפו `speedoodle`
3. Framework = **Next.js**
4. השתמש בהגדרות הבנייה והפלט של Next.js
5. הגדר את משתני הסביבה הנדרשים ב-Vercel
6. Deploy 🚀

## חיבור דומיין
- הוסף את `speedoodle.com` תחת Settings → Domains ב-Vercel
- ב-DNS של הדומיין:
  - רשומת A ל-`76.76.21.21`
  - רשומת CNAME (www) ל-`cname.vercel-dns.com`

