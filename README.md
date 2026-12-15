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


## Private browser diagnostics

- /webcam-test and /microphone-test: local media, permission on click, no external requests after loading, no persistent results. Hidden tabs release devices. Optional microphone recording is a temporary local Blob.
- /internet-stability-test: 1/3/5-minute same-origin HTTPS probes, request failures separate from packet loss, local CSV.
- /bufferbloat-test: idle versus bounded synthetic load (up to 24 MiB each direction). Not guaranteed to saturate a fast connection. Uses existing upload handler and new GET /api/diagnostic-probe (16 bytes or 1 MiB random response). Hosting receives ordinary network metadata; no app-level results stored. Monitor serverless usage before release.
- /packet-loss-test: manually exchanged WebRTC descriptions between consenting peers, no STUN/TURN/signaling backend. Usually local/directly reachable peers only; reports round-trip application-message non-delivery, not raw IP packet loss. SDP may reveal network identifiers to the peer. No fake one-click result.
- New diagnostic pages intentionally exclude AdSense and analytics. Existing home page ad/analytics behavior is unchanged. Calculator remains local.
- Validate real media permissions, iOS Safari, Android Chrome, CSV, direct peer connections and HTTP load in a preview. No analytics or ad scripts should be injected into private tool pages.
