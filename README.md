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

## Main speed test measurement

Cloudflare download/idle HTTP probes and the existing same-origin upload endpoint are unchanged. Three warm-up probes precede 20 measured probes; median delay and adjacent absolute variation are calculated only from successful samples. At least 16 successes and 12 adjacent pairs are required. Adaptive parallel batches discard a calibration batch, measure only completed payload bytes and elapsed batch time, and cap scheduled payload at 128 MiB downstream + 32 MiB upstream. Upload chunks never exceed 4 MiB (below the existing handler limit). Errors are not silently counted as successful bytes. A bounded HTTP test can still underestimate capacity; endpoints differ from Google/M-Lab and from video provider media paths. No numerical correction factor or automatic result upload. Browser/hosting limits, concurrent advertising traffic and route differences may affect results. Validate preview on stable wired and mobile links, alternate runs with a reference test, and monitor hosting transfer/function quotas before merge.

### Sustained upload measurement

The main test now warms the same-origin upload endpoint with a small excluded calibration request, then maintains three independent upload workers with adaptive payloads. Each completed request must be acknowledged with the exact received byte count. The reported throughput is confirmed payload bytes divided by elapsed wall-clock time from the start of the measured phase through the last receipt, including acknowledgement and scheduling overhead; it is not peak ISP line rate. Failed attempts count toward the existing 32 MiB upload budget, not confirmed bytes. Workers stop scheduling after the bounded measurement window and drain outstanding requests. The same Vercel route remains in use; no new provider, telemetry or paid infrastructure is introduced. Compare repeated real-browser results before release.
