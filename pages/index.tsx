import Head from 'next/head';
import Script from 'next/script';

export default function Home() {
  return (
    <>
      <Head>
        <title>Free Video Call Speed Test for Zoom, Teams &amp; Meet | Speedoodle</title>
        <meta name="description" content="Test download, upload, HTTP latency and jitter before Zoom, Microsoft Teams or Google Meet. Free, browser-based connection diagnostics." />
        <link rel="canonical" href="https://www.speedoodle.com/" />
      <link rel="stylesheet" href="/navigation.css" />
      </Head>
      <div className="container" style={{ maxWidth: '1100px', margin: '0 auto', padding: '24px', textAlign: 'center' }}>
        <nav className="sd-nav" aria-label="Main navigation"><a className="sd-brand" href="/">Speedoodle</a><div className="sd-quick"><a href="/" aria-current="page">Speed Test</a><a href="/bandwidth-calculator">Calculator</a><a href="/research">Research</a><a href="/blog">Guides</a></div><details><summary>Menu</summary><div className="sd-menu"><span className="sd-group">Tests</span><a href="/" aria-current="page">Speed Test</a><a href="/webcam-test">Webcam Test</a><a href="/microphone-test">Microphone Test</a><a href="/internet-stability-test">Internet Stability Test</a><a href="/bufferbloat-test">Bufferbloat Test</a><a href="/packet-loss-test">Peer Message Loss Test</a><span className="sd-group">Resources</span><a href="/bandwidth-calculator">Home Internet Calculator</a><a href="/research">Research Center</a><a href="/blog">Guides</a><a href="/faq">FAQ</a><a href="/contact">Contact</a></div></details></nav>
        <header style={{ marginTop: '8px' }}>
          <p className="brand" style={{ margin: 0, fontWeight: 700, fontSize: '16px', textTransform: 'uppercase', letterSpacing: '1.5px', color: '#9aa6bd' }}>
            Speedoodle <span style={{ color: '#21d0c3' }}>🚀</span>
          </p>
          <h1 style={{ fontWeight: 800, letterSpacing: '.2px', margin: '12px 0 0', fontSize: '32px', lineHeight: 1.2 }}>
            Free Video Call Speed Test for Zoom, Teams &amp; Google Meet
          </h1>
          <p className="tagline" style={{ margin: '8px 0 0', color: '#9aa6bd' }}>
            Measure download, upload, HTTP latency and jitter before your next video call.
          </p>
        </header>

        <section className="tiles" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '18px', margin: '28px 0' }}>
          <div className="tile"><h3>Download</h3><div id="dlVal" className="value">—</div><span className="unit">Mbps</span></div>
          <div className="tile"><h3>Upload</h3><div id="ulVal" className="value">—</div><span className="unit">Mbps</span><div className="unit" id="uplNote"></div></div>
          <div className="tile"><h3>Ping</h3><div id="pingVal" className="value">—</div><span className="unit">ms</span></div>
          <div className="tile"><h3>Jitter</h3><div id="jitterVal" className="value">—</div><span className="unit">ms</span></div>
        </section>

        <div className="go-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '20px 0' }}>
          <button
            className="go"
            id="startBtn"
            type="button"
            aria-label="Start speed test" aria-describedby="measurementNotice"
            style={{
              width: '140px',
              height: '140px',
              borderRadius: '50%',
              border: 'none',
              cursor: 'pointer',
              background: 'radial-gradient(ellipse at 50% 40%, #23d9cb 0%, #19a396 70%, #0e5f58 100%)',
              color: '#00100f',
              fontWeight: 800,
              fontSize: '32px',
              boxShadow: '0 0 0 6px rgba(33,208,195,.15), 0 8px 28px rgba(0,0,0,.45)',
            }}
          >
            GO
          </button>
        </div>
        <p id="measurementNotice" style={{ fontSize: 13 }}>This test can transfer up to 160 MiB of synthetic payload (plus protocol overhead). Use Wi-Fi if data is limited. Close other downloads, streams and VPNs if permitted. Download and idle HTTP latency use Cloudflare; upload uses Speedoodle hosting. Results depend on the route and server.</p>
        <div id="busy" className="busy" role="status">Testing...</div>

        <section className="card" style={{ marginTop: '14px' }}>
          <h3 style={{ margin: '0 0 10px', color: 'var(--muted)', fontSize: '14px' }}>Live Speed Graph</h3>
          <div className="chart"><canvas id="speedCanvas"></canvas><div id="speedTip"></div></div>
        </section>

        {/* Call Quality Score results area */}
        <section className="grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '18px', marginTop: '18px' }}>
          <div className="card">
            <h3 style={{ margin: '0 0 10px', color: '#9aa6bd', fontSize: '14px' }}>Call Quality Score</h3>
            <div className="gauge"><canvas id="scoreCanvas"></canvas><div id="scoreCenter" className="score">0</div></div>
            <div id="scoreBadge" className="badge">—</div>
          </div>
          <div className="card">
            <h3 style={{ margin: '0 0 10px', color: '#9aa6bd', fontSize: '14px' }}>Quality Recommendations</h3>
            <div style={{ color: '#9aa6bd', fontSize: '14px', lineHeight: 1.7 }}>
              <div><strong style={{ color: '#e6edf6' }}>Zoom 720p (1:1)</strong>: 1.2 Mbps up/down</div>
              <div><strong style={{ color: '#e6edf6' }}>Zoom 1080p</strong>: 3 Mbps down, 3.8 Mbps up</div>
              <div><strong style={{ color: '#e6edf6' }}>Zoom group 720p</strong>: 1.8 Mbps down, 2.6 Mbps up</div>
            </div>
          </div>
          <div className="card">
            <h3 style={{ margin: '0 0 10px', color: '#9aa6bd', fontSize: '14px' }}>Tips for Better Call Quality</h3>
            <ul className="tips" style={{ margin: 0, paddingLeft: '18px', color: '#9aa6bd', fontSize: '14px', lineHeight: 1.6 }}>
              <li><strong>Use wired</strong> Ethernet instead of Wi-Fi if possible.</li>
              <li>Close <strong>background downloads</strong> or heavy streaming apps.</li>
              <li>Make sure your <strong>router firmware</strong> is updated.</li>
              <li>For best results, connect from a <strong>quiet network environment</strong>.</li>
            </ul>
          </div>
          <div className="card">
            <h3 style={{ margin: '0 0 10px', color: '#9aa6bd', fontSize: '14px' }}>System Performance</h3>
            <ul className="tips" style={{ margin: 0, paddingLeft: '18px', color: '#9aa6bd', fontSize: '14px', lineHeight: 1.6 }}>
              <li>CPU Usage: <strong id="cpuVal">—</strong> <span id="cpuBadge" className="badge-mini">Idle</span></li>
              <li>Memory Usage: <strong id="memVal">—</strong> <span id="memBadge" className="badge-mini">—</span></li>
              <li>Browser: <strong id="browserVal">—</strong></li>
              <li>OS: <strong id="osVal">—</strong></li>
            </ul>
          </div>
        </section>

        <section className="card" style={{ marginTop: '18px' }} aria-live="polite">
          <h3>Connection Status</h3>
          <div id="verdict">—</div>
          <p id="measurementDetails" style={{ fontSize: 13 }} />
          <a id="resultRecommendation" href="/bandwidth-calculator.html" hidden />
        </section>
        <p>Platform requirements vary by call type. See <a href="https://support.zoom.com/hc/en/article?id=zm_kb&amp;sysparm_article=KB0066166">Zoom</a>, <a href="https://support.google.com/meet/answer/10620583?hl=en">Google Meet</a> and <a href="https://learn.microsoft.com/en-us/microsoftteams/prepare-network">Microsoft Teams</a> guidance.</p>
        <p><a href="/blog/how-much-bandwidth-zoom.html">Zoom bandwidth requirements</a> · <a href="/blog/how-to-fix-choppy-video-calls.html">Fix choppy video calls</a> · <a href="/blog/lowering-latency-hybrid-teams.html">Reduce latency for Teams</a></p>
        <p><a href="/bandwidth-calculator">Calculate home internet bandwidth for work, streaming and gaming</a></p>
        <p><a href="/research">Speedoodle Internet Research Center</a> · <a href="/blog/">US home internet and remote work guides</a></p>
        <p>Ping is median idle HTTP round-trip delay after connection warm-up. Jitter is mean absolute variation between adjacent successful probes. These are not video-provider media metrics. This test does not measure packet loss.</p>
        <section aria-labelledby="private-diagnostics"><h2 id="private-diagnostics">Private browser diagnostics</h2><p>Camera and microphone media stay on your device. Network tests use synthetic traffic.</p><ul><li><a href="/webcam-test">Webcam Test</a></li><li><a href="/microphone-test">Microphone Test</a></li><li><a href="/internet-stability-test">Internet Stability Test</a></li><li><a href="/bufferbloat-test">Bufferbloat Test</a></li><li><a href="/packet-loss-test">WebRTC Peer Message Loss Test</a></li></ul></section>
        <footer style={{ marginTop: '32px', paddingBottom: '24px', color: '#9aa6bd', fontSize: '12px' }}>
          <a
            href="https://althunt.io/compare/speedoodle-vs-speedtest"
            target="_blank"
            rel="noopener"
          >
            <img
              src="https://althunt.io/api/badge/speedoodle-vs-speedtest.svg?style=badge-one&theme=dark"
              alt="Featured on AltHunt"
              width="180"
              height="100"
            />
          </a>
        </footer>
      </div>
      <style>{`
        .chart { position: relative; height: 260px; }
        .chart canvas, .gauge canvas { width: 100%; height: 100%; }
        #speedTip { position: absolute; display: none; }
        .gauge { position: relative; height: 200px; }
        .score { position: absolute; inset: 0; display: grid; place-items: center; }
        .busy { display: none; }
        .busy.show { display: block; }
        @media (max-width: 860px) {
          .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }
          .grid-4 { grid-template-columns: 1fr !important; }
        }
      `}</style>
      <Script src="/speedtest.js" strategy="afterInteractive" />
    </>
  );
}
