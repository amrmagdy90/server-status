const http = require('http');
const os = require('os');

const startedAt = Date.now();
let requests = 0;

function uptimeSeconds() {
  return Math.floor((Date.now() - startedAt) / 1000);
}

function humanUptime(sec) {
  const d = Math.floor(sec / 86400);
  const h = Math.floor((sec % 86400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return (d ? d + 'd ' : '') + h + 'h ' + m + 'm ' + s + 's';
}

const page = () => {
  const now = new Date();
  const cairo = now.toLocaleString('en-GB', { timeZone: 'Africa/Cairo' });
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>سيرفر عمرو</title>
<style>
  :root { color-scheme: dark; }
  body { margin:0; font-family: system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif;
         background:#0f1420; color:#e8edf7; display:flex; min-height:100vh; align-items:center; justify-content:center; padding:24px; }
  .card { max-width:640px; width:100%; background:#161d2e; border:1px solid #26304a; border-radius:16px; padding:28px; }
  h1 { margin:0 0 4px; font-size:24px; }
  .sub { color:#93a1c0; font-size:14px; margin-bottom:20px; }
  table { width:100%; border-collapse:collapse; font-size:15px; }
  td { padding:9px 0; border-bottom:1px solid #222b40; }
  td:first-child { color:#93a1c0; width:44%; }
  .ok { color:#3ddc97; font-weight:700; }
  .foot { margin-top:18px; font-size:13px; color:#7f8cab; line-height:1.6; }
  code { background:#0f1420; padding:2px 6px; border-radius:6px; }
</style>
</head>
<body>
  <div class="card">
    <h1>سيرفر عمرو</h1>
    <div class="sub">This is his own server, running on the free Render plan.</div>
    <table>
      <tr><td>Status</td><td class="ok">running</td></tr>
      <tr><td>Runtime</td><td>Node ${process.version} on ${process.platform}/${process.arch}</td></tr>
      <tr><td>Host</td><td>${os.hostname()}</td></tr>
      <tr><td>Uptime (this instance)</td><td>${humanUptime(uptimeSeconds())}</td></tr>
      <tr><td>Requests served</td><td>${requests}</td></tr>
      <tr><td>Time in Cairo</td><td>${cairo}</td></tr>
      <tr><td>Health check</td><td><code>/health</code></td></tr>
    </table>
    <div class="foot">
      Free plan limits: the service sleeps after 15 minutes without traffic and wakes in about a minute;
      the filesystem is wiped on every restart; there is no persistent disk.
      Nothing here costs money and no card is attached.
    </div>
  </div>
</body>
</html>`;
};

const server = http.createServer((req, res) => {
  requests += 1;
  if (req.url.startsWith('/health')) {
    const body = JSON.stringify({
      status: 'ok',
      uptime_seconds: uptimeSeconds(),
      runtime: process.version,
      platform: process.platform,
      arch: process.arch,
      requests,
      time_utc: new Date().toISOString()
    });
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
    res.end(body);
    return;
  }
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(page());
});

const port = Number(process.env.PORT) || 10000;
server.listen(port, () => console.log('listening on ' + port));
