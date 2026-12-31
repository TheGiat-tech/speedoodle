const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const sitemap = fs.readFileSync('public/sitemap.xml','utf8');
const routes = [...sitemap.matchAll(/<loc>https:\/\/www\.speedoodle\.com([^<]*)<\/loc>/g)].map(m=>m[1]);
const pagePath = u => 'public' + (u === '/' ? '/index.html' : ['/faq','/blog'].includes(u) ? u+'/index.html' : u+'.html');
test('all 29 sitemap pages exist, have one canonical heading and main navigation',()=>{
 assert.equal(routes.length,29);
 assert.equal(new Set(routes).size,routes.length);
 for(const route of routes){
  const html=fs.readFileSync(pagePath(route),'utf8');
  assert.ok(html.includes('rel="canonical" href="https://www.speedoodle.com'+route+'"'),route+' canonical');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,route+' heading');
  assert.equal((html.match(/aria-label="Main navigation"/g)||[]).length,1,route+' navigation');
  assert.ok(html.includes('href="/navigation.css"'),route+' stylesheet');
  for(const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(match[1]);
 }
});
test('FAQ has accessible native disclosures, normal body text and correct packet-loss limits',()=>{
 const s=fs.readFileSync('public/faq/index.html','utf8');
 assert.equal((s.match(/<details class="sd-faq-item">/g)||[]).length,12);
 assert.equal((s.match(/class="sd-faq-answer"/g)||[]).length,12);
 assert.doesNotMatch(s,/class="stat-card"|class="val"|Speedoodle reports persistent loss/);
 assert.match(s,/main Speedoodle test does not measure packet loss/);
});
test('shared resource styling and scrollable tables are present',()=>{
 const css=fs.readFileSync('public/site.css','utf8');
 assert.match(css,/\.sd-faq-answer\{[^}]*font-size:16px/);
 assert.match(css,/\.sd-table-scroll,\.scroll-table\{[^}]*overflow-x:auto/);
 assert.match(fs.readFileSync('public/blog/how-much-bandwidth-zoom.html','utf8'),/class="sd-table-scroll"/);
 assert.match(fs.readFileSync('public/research.html','utf8'),/class="scroll-table"/);
});
test('contact does not pretend a mailto link is a submitted contact form',()=>{
 const s=fs.readFileSync('public/contact.html','utf8');
 assert.doesNotMatch(s,/<form\b|Formspree/);
 assert.match(s,/mailto:hello@speedoodle\.com/);
 assert.match(s,/no on-site contact form/);
});

test('only the main static speed test includes the existing AdSense script',()=>{
 for(const route of routes){
  const html=fs.readFileSync(pagePath(route),'utf8');
  if(route==='/')assert.match(html,/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/);
  else assert.doesNotMatch(html,/pagead2\.googlesyndication\.com|adsbygoogle/,route);
 }
});
test('editorial guides have distinct titles and substantive source links',()=>{
 const articles=routes.filter(r=>r.startsWith('/blog/'));
 assert.equal(articles.length,15);
 const titles=new Set();
 for(const route of articles){
  const html=fs.readFileSync(pagePath(route),'utf8');
  const title=html.match(/<title>(.*?)<\/title>/s)[1];
  assert.ok(!titles.has(title),route);titles.add(title);
  const body=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  assert.match(body,/href="https:\/\//,route);
  assert.doesNotMatch(body,/many Speedoodle customers|Speedoodle reports persistent loss|verify deployments with Speedoodle/i);
 }
});
test('homepage descriptions accurately distinguish HTTP measurements and browser resource estimates',()=>{
 const s=fs.readFileSync('public/index.html','utf8');
 assert.match(s,/planning heuristic/);
 assert.match(s,/continuous parallel HTTPS requests/);
 assert.match(s,/Main-thread long-task estimate/);
 assert.doesNotMatch(s,/CPU Usage:|strategically chosen|you can confidently host|verifies your provider/);
});

test('legacy FAQ static route serves the same corrected content as the canonical source',()=>{
 const canonical=fs.readFileSync('public/faq/index.html');
 const legacy=fs.readFileSync('public/faq.html');
 assert.deepEqual(legacy,canonical,'keep both Vercel static FAQ entry points byte-identical');
 const html=legacy.toString('utf8');
 assert.match(html,/rel="canonical" href="https:\/\/www\.speedoodle\.com\/faq"/);
 assert.match(html,/main Speedoodle test does not measure packet loss/);
 assert.doesNotMatch(html,/Speedoodle reports persistent loss|pagead2\.googlesyndication\.com|adsbygoogle/);
});
