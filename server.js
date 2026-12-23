// Basitovich: static website + Telegram booking API (Node.js 18+)
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
const PORT = Number(process.env.PORT || 3000);
const BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const CHAT_ID = (process.env.TELEGRAM_CHAT_ID || '').trim();
const MIME = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml'};

function sendJson(res, status, data) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8', 'Cache-Control':'no-store'});
  res.end(JSON.stringify(data));
}
const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && (req.url === '/api/bookings' || req.url === '/.netlify/functions/bookings')) {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
      if (body.length > 12000) { sendJson(res, 413, {ok:false,error:'So‘rov hajmi juda katta.'}); req.destroy(); }
    });
    req.on('end', async () => {
      try {
        const data = JSON.parse(body || '{}');
        const property = String(data.property || '').trim();
        const date = String(data.date || '').trim();
        const time = String(data.time || '').trim();
        const phone = String(data.phone || '').trim();
        const price = String(data.price || '-').trim();
        if (!property || !date || !time || !phone) return sendJson(res, 400, {ok:false,error:'Barcha maydonlarni to‘ldiring.'});
        if (!BOT_TOKEN || !CHAT_ID || BOT_TOKEN.includes('PASTE_')) {
          return sendJson(res, 503, {ok:false,error:'.env faylida Telegram bot tokenini kiriting.'});
        }
        const message = ['🏡 YANGI BRON SO‘ROVI','',`🏠 Uy: ${property}`,`💵 Narx: ${price}`,`📅 Sana: ${date}`,`🕒 Vaqt: ${time}`,`📞 Telefon: ${phone}`].join('\n');
        const tgResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
          method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({chat_id:CHAT_ID,text:message})
        });
        const tgResult = await tgResponse.json().catch(() => ({}));
        if (!tgResponse.ok || !tgResult.ok) {
          console.error('Telegram API error:', tgResult);
          return sendJson(res, 502, {ok:false,error:tgResult.description || 'Telegram xabarni yubormadi. Token, kanal ID va bot adminligini tekshiring.'});
        }
        console.log('Booking sent to Telegram:', property);
        return sendJson(res, 200, {ok:true});
      } catch (err) {
        console.error('Booking API error:', err);
        return sendJson(res, 500, {ok:false,error:'Server xatosi: ' + (err.message || 'noma’lum xato')});
      }
    });
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, {ok:false,error:'Method not allowed'});
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); return res.end('Bad request'); }
  if (pathname === '/') pathname = '/index.html';
  const file = path.resolve(ROOT, '.' + pathname);
  if (!file.startsWith(ROOT + path.sep) && file !== ROOT) { res.writeHead(403); return res.end('Forbidden'); }
  fs.readFile(file, (err, content) => {
    if (err) { res.writeHead(404, {'Content-Type':'text/plain; charset=utf-8'}); return res.end('Sahifa topilmadi'); }
    res.writeHead(200, {'Content-Type':MIME[path.extname(file).toLowerCase()] || 'application/octet-stream'});
    if (req.method === 'HEAD') return res.end();
    res.end(content);
  });
});
server.listen(PORT, () => {
  console.log(`Basitovich running at http://localhost:${PORT}`);
  if (!BOT_TOKEN || !CHAT_ID) console.log('Telegram sozlanmagan: .env fayliga bot tokeni va chat ID kiriting.');
  else console.log('Telegram sozlamalari topildi. Test bron yuborishga tayyor.');
});
