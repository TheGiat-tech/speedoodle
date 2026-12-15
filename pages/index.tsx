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
      <link rel="stylesheet" href="/live-meter.css" />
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

        <section id="liveMeter" className="sd-live" data-phase="latency" aria-labelledby="liveTitle" hidden>
  <h2 id="liveTitle">Live connection test</h2>
  <ol className="sd-live-steps" aria-label="Test stages"><li id="liveStep0">Latency</li><li id="liveStep1">Download</li><li id="liveStep2">Upload</li><li id="liveStep3">Results</li></ol>
  <svg className="sd-live-svg" viewBox="0 -8 360 258" aria-hidden="true"><path className="sd-live-track" d="M 106.46 216.54 A 104 104 0 1 1 253.54 216.54"/><path id="liveArc" className="sd-live-arc" d="M 106.46 216.54 A 104 104 0 1 1 253.54 216.54" pathLength="100" strokeDasharray="100 100" strokeDashoffset="100" visibility="hidden"/><line className="sd-live-tick" x1="97.98" y1="225.02" x2="94.44" y2="228.56"/><text id="liveTick0" className="sd-live-label" x="81.71" y="241.29">0</text><line className="sd-live-tick" x1="66.23" y1="165.63" x2="61.32" y2="166.61"/><text id="liveTick1" className="sd-live-label" x="43.67" y="170.12">1</text><line className="sd-live-tick" x1="72.83" y1="98.61" x2="68.21" y2="96.70"/><text id="liveTick2" className="sd-live-label" x="51.58" y="89.81">5</text><line className="sd-live-tick" x1="115.55" y1="46.55" x2="112.78" y2="42.39"/><text id="liveTick3" className="sd-live-label" x="102.78" y="27.43">10</text><line className="sd-live-tick" x1="180.00" y1="27.00" x2="180.00" y2="22.00"/><text id="liveTick4" className="sd-live-label" x="180.00" y="4.00">25</text><line className="sd-live-tick" x1="244.45" y1="46.55" x2="247.22" y2="42.39"/><text id="liveTick5" className="sd-live-label" x="257.22" y="27.43">100</text><line className="sd-live-tick" x1="287.17" y1="98.61" x2="291.79" y2="96.70"/><text id="liveTick6" className="sd-live-label" x="308.42" y="89.81">250</text><line className="sd-live-tick" x1="293.77" y1="165.63" x2="298.68" y2="166.61"/><text id="liveTick7" className="sd-live-label" x="316.33" y="170.12">500</text><line className="sd-live-tick" x1="262.02" y1="225.02" x2="265.56" y2="228.56"/><text id="liveTick8" className="sd-live-label" x="278.29" y="241.29">1000</text><text id="liveValue" className="sd-live-number" x="180" y="141">—</text><text id="liveUnit" className="sd-live-unit" x="180" y="166">ms</text></svg>
  <p id="liveStatus" className="sd-live-status" role="status">Preparing test</p><p id="liveDetail" className="sd-live-detail">Waiting for measurements</p>
  <button id="liveCancel" type="button">Cancel test</button>
</section>
        <div id="sdGoWrap" className="go-wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '20px 0' }}>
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
        <p><a href="/blog/how-much-bandwidth-zoom">Zoom bandwidth requirements</a> · <a href="/blog/how-to-fix-choppy-video-calls">Fix choppy video calls</a> · <a href="/blog/lowering-latency-hybrid-teams">Reduce latency for Teams</a></p>
        <p><a href="/bandwidth-calculator">Calculate home internet bandwidth for work, streaming and gaming</a></p>
        <p><a href="/research">Speedoodle Internet Research Center</a> · <a href="/blog/">US home internet and remote work guides</a></p>
        <p>Ping is median idle HTTP round-trip delay after connection warm-up. Jitter is mean absolute variation between adjacent successful probes. These are not video-provider media metrics. This test does not measure packet loss. The call quality score is a planning heuristic, not a guarantee of actual meeting performance.</p>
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
        @media(max-width:760px){.tiles{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}.grid-4{grid-template-columns:1fr!important}.container{padding:16px!important}.tile{min-width:0}.value{overflow-wrap:anywhere}}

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
