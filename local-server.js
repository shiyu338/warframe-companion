/**
 * 星际战甲·陪玩助手 —— 本地服务
 * 作用：把网页跑起来，并把数据自动存到同目录的 data.json
 * 启动：双击「启动助手」（vbs / bat / 桌面快捷方式），或命令行 node local-server.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const ROOT = __dirname;
const DATA = path.join(ROOT, 'data.json');
const PORT = Number(process.env.PORT || 8787);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function baseHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Cache-Control', 'no-store');
}

function send(res, code, body, type) {
  res.writeHead(code, { 'Content-Type': type || 'text/plain; charset=utf-8' });
  res.end(body);
}

function openBrowser() {
  if (process.env.NO_BROWSER) return;
  exec('start "" http://127.0.0.1:' + PORT + '/');
}

const server = http.createServer((req, res) => {
  baseHeaders(res);
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }

  const url = (req.url || '/').split('?')[0];

  if (url === '/api/ping') {
    return send(res, 200, JSON.stringify({ ok: true, mode: 'local', port: PORT }), 'application/json; charset=utf-8');
  }

  if (url === '/api/quit') {
    send(res, 200, JSON.stringify({ ok: true }), 'application/json; charset=utf-8');
    setTimeout(() => process.exit(0), 300);
    return;
  }

  if (url === '/api/data') {
    if (req.method === 'GET') {
      fs.readFile(DATA, 'utf8', (err, text) => {
        if (err) return send(res, 200, 'null', 'application/json; charset=utf-8');
        send(res, 200, text, 'application/json; charset=utf-8');
      });
      return;
    }
    if (req.method === 'POST') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
        if (body.length > 20 * 1024 * 1024) req.destroy();
      });
      req.on('end', () => {
        try {
          const obj = JSON.parse(body || '{}');
          const tmp = DATA + '.tmp';
          fs.writeFileSync(tmp, JSON.stringify(obj, null, 1), 'utf8');
          if (fs.existsSync(DATA)) fs.copyFileSync(DATA, DATA + '.bak');
          fs.renameSync(tmp, DATA);
          send(res, 200, JSON.stringify({ ok: true }), 'application/json; charset=utf-8');
        } catch (e) {
          send(res, 400, JSON.stringify({ ok: false, error: String(e) }), 'application/json; charset=utf-8');
        }
      });
      return;
    }
    return send(res, 405, 'method not allowed');
  }

  let p = decodeURIComponent(url || '/');
  if (p === '/') p = '/index.html';
  const file = path.join(ROOT, p);
  if (!file.startsWith(ROOT)) return send(res, 403, 'forbidden');

  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, 'not found');
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    res.end(buf);
  });
});

server.on('error', (e) => {
  if (e.code === 'EADDRINUSE') {
    console.log('端口 ' + PORT + ' 已在运行，直接打开浏览器。');
    openBrowser();
    setTimeout(() => process.exit(0), 800);
  } else {
    console.error(e);
    process.exit(1);
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log('==============================================');
  console.log('  星际战甲 · 陪玩助手（本地）');
  console.log('  地址：http://127.0.0.1:' + PORT + '/');
  console.log('  数据：' + DATA);
  console.log('  关掉这个窗口或点网页里的「停止本地服务」即可退出');
  console.log('==============================================');
  openBrowser();
});
