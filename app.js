/* 星际战甲 · 陪玩助手
 * 纯前端、零依赖、可直接丢 GitHub Pages。
 * 数据全部存 localStorage；AI 为可选功能，Key 只保存在本机浏览器。
 */
(function () {
  'use strict';

  var STORE_KEY = 'wf_companion_v1';
  var MAX_CHAT = 200;

  var DEFAULT_STATE = {
    profile: { mr: 26, server: '国服' },
    weapons: [],
    materials: [],
    goals: [],
    chat: [],
    meta: { updatedAt: 0 },
    sync: { gistId: '', auto: true },
    settings: {
      useAI: false,
      apiBase: 'https://api.deepseek.com/v1',
      apiKey: '',
      model: 'deepseek-chat'
    }
  };

  var SYSTEM_PROMPT = [
    '你是“星际战甲陪玩助手”，用简体中文回答，语气像一起玩的朋友，简短、可执行。',
    '规则：',
    '1. 只聊《星际战甲》相关：开图、段位、材料、配卡、交易、紫卡、国服注意事项。',
    '2. 不确定就说不确定，不要编造具体掉率、价格、数值。',
    '3. 回答优先给“去哪、怎么做、注意什么”，必要时用短列表。',
    '4. 玩家在国服，物价/版本/活动可能与国际服不同，涉及价格时提醒以国服为准。',
    '5. 不主动鼓励现金交易或账号交易。',
    '6. 用户可能发游戏截图：先看图再回答，图里的武器名、MOD 名、数值要照原文，看不清就说看不清。',
    '7. 分析紫卡时，同时考虑日常清图速度与攻坚/单体，不要只看击杀效率。',
    '8. 推荐配卡要带光环、特殊槽、赋能，别只列 8 张 MOD。',
    '下面是玩家当前的记录，回答时可以直接引用：'
  ].join('\n');

  /* ---------------- 基础工具 ---------------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function icon(id) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }
  function fmtTime(ts) {
    try { return new Date(ts || Date.now()).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  }

  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2000);
  }

  /* ---------------- 状态 ---------------- */

  var state = loadState();

  function loadState() {
    var base = clone(DEFAULT_STATE);
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return base;
      var p = JSON.parse(raw);
      if (p && typeof p === 'object') {
        if (p.profile) Object.assign(base.profile, p.profile);
        if (p.settings) Object.assign(base.settings, p.settings);
        if (p.meta) Object.assign(base.meta, p.meta);
        if (p.sync) Object.assign(base.sync, p.sync);
        ['weapons', 'materials', 'goals', 'chat'].forEach(function (k) {
          if (Array.isArray(p[k])) base[k] = p[k];
        });
      }
    } catch (e) { /* 忽略损坏数据 */ }
    return base;
  }

  function pruneImages() {
    var imgs = state.chat.filter(function (m) { return m.image; });
    var MAX_IMGS = 6;
    for (var i = 0; i < imgs.length - MAX_IMGS; i++) {
      delete imgs[i].image;
      imgs[i].imageDropped = true;
    }
  }

  function normalizeState(obj) {
    var next = clone(DEFAULT_STATE);
    if (obj && typeof obj === 'object') {
      if (obj.profile) Object.assign(next.profile, obj.profile);
      if (obj.settings) Object.assign(next.settings, obj.settings);
      if (obj.meta) Object.assign(next.meta, obj.meta);
      if (obj.sync) Object.assign(next.sync, obj.sync);
      ['weapons', 'materials', 'goals', 'chat'].forEach(function (k) {
        if (Array.isArray(obj[k])) next[k] = obj[k];
      });
    }
    return next;
  }

  function saveLocal() {
    if (state.chat.length > MAX_CHAT) state.chat = state.chat.slice(-MAX_CHAT);
    pruneImages();
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
    catch (e) { toast('保存失败：浏览器存储可能已满'); }
    pushLocalData();
  }

  function save() {
    state.meta.updatedAt = Date.now();
    saveLocal();
    schedulePush();
  }

  /* ---------------- Markdown（极简） ---------------- */

  function inline(s) {
    return s
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  }

  function md(src) {
    var lines = esc(src == null ? '' : src).split('\n');
    var out = [], list = null, buf = [];
    var inCode = false, codeBuf = [];

    function flushP() {
      if (buf.length) { out.push('<p>' + buf.map(inline).join('<br>') + '</p>'); buf = []; }
    }
    function flushList() {
      if (list) { out.push('<ul>' + list.join('') + '</ul>'); list = null; }
    }

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (/^\s*```/.test(line)) {
        if (!inCode) { flushP(); flushList(); inCode = true; codeBuf = []; }
        else { out.push('<pre>' + codeBuf.join('\n') + '</pre>'); inCode = false; }
        continue;
      }
      if (inCode) { codeBuf.push(line); continue; }
      var m = line.match(/^\s*[-*]\s+(.*)$/);
      if (m) {
        flushP();
        if (!list) list = [];
        list.push('<li>' + inline(m[1]) + '</li>');
        continue;
      }
      flushList();
      if (/^\s*---+\s*$/.test(line)) { flushP(); out.push('<hr>'); continue; }
      if (!line.trim()) { flushP(); continue; }
      buf.push(line);
    }
    flushList();
    if (inCode && codeBuf.length) out.push('<pre>' + codeBuf.join('\n') + '</pre>');
    flushP();
    return out.join('');
  }

  /* ---------------- 聊天 ---------------- */

  var chatLog = $('#chatLog');
  var chatInput = $('#chatInput');
  var chatForm = $('#chatForm');
  var sendBtn = $('#sendBtn');
  var aiToggle = $('#aiToggle');

  function welcomeText() {
    return '**欢迎，Tenno。**\n\n' +
      '我是你的陪玩助手：打游戏时随手问，答案会留在聊天里。\n\n' +
      '- 默认走**内置知识库**（不用 Key），问题里带上材料名/系统名更容易命中\n' +
      '- 想自由提问：去「设置」填 AI 接口，再打开输入框下面的「AI」开关\n' +
      '- 去「武器」「材料」页记两条，之后问「我还差哪些材料 / 我水了哪些武器」我直接报给你\n\n' +
      '当前：MR' + state.profile.mr + ' · ' + state.profile.server;
  }

  function ensureWelcome() {
    if (state.chat.length === 0) {
      state.chat.push({ role: 'bot', content: welcomeText(), ts: Date.now() });
      saveLocal(); // 不推进 meta.updatedAt，避免新设备首次同步时“本地比云端新”
    }
  }

  function renderChat() {
    chatLog.innerHTML = state.chat.map(function (m) {
      if (m.role === 'user') {
        var pic = '';
        if (m.image) pic = '<img class="msg-img" src="' + m.image + '" alt="截图" />';
        else if (m.imageDropped) pic = '<div class="row-sub">（截图未保存）</div>';
        return '<div class="msg user"><div class="bubble">' + pic + esc(m.content) + '</div></div>';
      }
      return '<div class="msg bot"><div class="bubble">' + md(m.content) + '</div><time>' + fmtTime(m.ts) + '</time></div>';
    }).join('');
    chatLog.scrollTop = chatLog.scrollHeight;
  }

  function pushMsg(role, content, image) {
    var msg = { role: role, content: content, ts: Date.now() };
    if (image) msg.image = image;
    state.chat.push(msg);
    save();
    renderChat();
    return msg;
  }

  function showTyping() {
    if ($('#typingRow')) return;
    var d = document.createElement('div');
    d.className = 'msg bot typing';
    d.id = 'typingRow';
    d.innerHTML = '<div class="bubble"><i></i><i></i><i></i></div>';
    chatLog.appendChild(d);
    chatLog.scrollTop = chatLog.scrollHeight;
  }
  function hideTyping() { var el = $('#typingRow'); if (el) el.remove(); }

  function autoGrow() {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 130) + 'px';
  }

  function send() {
    var text = chatInput.value.trim();
    var img = pendingImage;
    if (!text && !img) return;
    chatInput.value = '';
    autoGrow();
    if (!text && img) text = '帮我看看这张截图。';
    pendingImage = null;
    renderImagePreview();
    pushMsg('user', text, img);
    if (aiToggle.checked) answerAI(text, img);
    else answerLocal(text, !!img);
  }

  async function answerLocal(text, hasImage) {
    showTyping();
    await sleep(160 + Math.random() * 220);
    hideTyping();
    var reply = localAnswer(text);
    if (hasImage) {
      reply = '**内置知识库读不了图片。** 要读截图，去「设置」填一个支持视觉的 AI 接口（如 gpt-4o / qwen-vl / deepseek-vl），再把聊天框下面的「AI」开关打开。\n\n' +
        '也可以在「武器」页点「从截图导入」，一次把整套装备识别进记录。\n\n---\n\n' + reply;
    }
    pushMsg('bot', reply);
  }

  /* ---------------- AI ---------------- */

  async function callAI(messages) {
    var s = state.settings;
    if (!s.apiKey) throw new Error('还没配置 API Key（去「设置」填）');
    var url = (s.apiBase || '').replace(/\/+$/, '') + '/chat/completions';
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 90000);
    try {
      var resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + s.apiKey },
        body: JSON.stringify({
          model: s.model || 'deepseek-chat',
          temperature: 0.6,
          messages: messages
        }),
        signal: ctrl.signal
      });
      if (!resp.ok) {
        var t = await resp.text().catch(function () { return ''; });
        throw new Error('HTTP ' + resp.status + ' ' + t.slice(0, 160));
      }
      var data = await resp.json();
      var reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!reply) throw new Error('接口返回里没有 content');
      return String(reply).trim();
    } finally {
      clearTimeout(timer);
    }
  }

  function extractJSON(text) {
    var t = String(text).replace(/```json/gi, '```').replace(/```/g, '');
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try { return JSON.parse(t.slice(a, b + 1)); } catch (e) { return null; }
  }

  function localAnswer(text) {
    if (/材料|库存|还有多少|缺什么|储备/.test(text)) return materialsAnswer();
    if (/已水|水过|水了|练过|满级|段位经验|武器清单|哪些武器/.test(text)) return weaponsAnswer();
    var hits = searchKB(text);
    if (!hits.length) return fallbackAnswer(text);
    return hits.map(kbCard).join('\n\n---\n\n');
  }

  function kbCard(e) {
    var s = '**' + e.title + '**\n\n' + e.body;
    if (e.links && e.links.length) {
      s += '\n\n' + e.links.map(function (l) { return '[' + l[0] + '](' + l[1] + ')'; }).join(' · ');
    }
    return s;
  }

  function searchKB(text) {
    var raw = text.toLowerCase();
    var terms = raw.split(/[\s,，。、?？!！:：/]+/).filter(function (t) { return t.length > 0; });
    var kb = window.WF_KNOWLEDGE || [];
    return kb.map(function (e) {
      var title = e.title.toLowerCase();
      var tags = (e.tags || []).join(' ').toLowerCase();
      var body = e.body.toLowerCase();
      var score = 0;
      terms.forEach(function (t) {
        if (title.indexOf(t) >= 0) score += 4;
        if (tags.indexOf(t) >= 0) score += 3;
        if (body.indexOf(t) >= 0) score += 1;
      });
      (e.tags || []).forEach(function (tag) {
        var tg = String(tag).toLowerCase();
        if (tg && raw.indexOf(tg) >= 0) score += 3;
      });
      return { e: e, score: score };
    }).filter(function (x) { return x.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 3)
      .map(function (x) { return x.e; });
  }

  function materialsAnswer() {
    if (!state.materials.length) {
      return '你还没记录材料。去「材料」页加几条（名字 + 数量 + 警戒线），之后我就能直接报库存和缺口。';
    }
    var lines = state.materials.map(function (m) {
      var low = m.low && m.qty < m.low;
      return '- ' + m.name + '：' + m.qty + (m.low ? (low ? '（低于警戒线 ' + m.low + '）' : '（警戒线 ' + m.low + '）') : '');
    });
    var lowList = state.materials.filter(function (m) { return m.low && m.qty < m.low; }).map(function (m) { return m.name; });
    return '**当前材料库存**\n' + lines.join('\n') + '\n\n' +
      (lowList.length ? '⚠️ 低于警戒线：' + lowList.join('、') : '都在警戒线以上。') +
      '\n\n刷完记得回「材料」页更新数量。';
  }

  function weaponsAnswer() {
    if (!state.weapons.length) {
      return '你还没记录武器。去「武器」页加，或者直接问「四段怎么水经验」我给路线。';
    }
    var order = ['已水', '在造', '想要', '已卖'];
    var parts = [];
    order.forEach(function (st) {
      var arr = state.weapons.filter(function (w) { return w.status === st; });
      if (!arr.length) return;
      parts.push('**' + st + '**\n' + arr.slice(0, 40).map(function (w) {
        return '- ' + w.name + (w.mr ? '（需 MR' + w.mr + '）' : '') + (w.note ? '：' + w.note : '');
      }).join('\n') + (arr.length > 40 ? '\n- …等 ' + arr.length + ' 件' : ''));
    });
    var leveled = state.weapons.filter(function (w) { return w.status === '已水'; }).length;
    return '**你的武器清单**\n\n' + parts.join('\n\n') + '\n\n已水 ' + leveled + ' 把。';
  }

  function fallbackAnswer(text) {
    return '内置知识库里没找到「' + text + '」的直接答案。可以试试：\n' +
      '- 电池 / 神经元 / 控制模块 去哪刷\n' +
      '- 圣装鹦鹉螺能交易吗\n' +
      '- 四段怎么水经验\n' +
      '- 钢铁之路怎么开\n' +
      '- 槽位买多少\n\n' +
      '也可以去「设置」接一个 AI 接口，就能问任意问题。';
  }

  /* ---------------- AI ---------------- */

  function memorySummary() {
    var p = state.profile;
    function names(st) {
      var arr = state.weapons.filter(function (w) { return w.status === st; }).map(function (w) { return w.name; });
      return arr.length ? arr.join('、') : '无';
    }
    var mats = state.materials.map(function (m) { return m.name + '×' + m.qty; }).join('、');
    var goals = state.goals.filter(function (g) { return !g.done; }).map(function (g) { return g.text; }).join('、');
    return [
      '段位：MR' + p.mr + '（' + p.server + '）',
      '已水武器：' + names('已水'),
      '在造：' + names('在造'),
      '想要：' + names('想要'),
      '材料库存：' + (mats || '未记录'),
      '目标：' + (goals || '未记录')
    ].join('\n');
  }

  async function answerAI(text, img) {
    var s = state.settings;
    if (!s.apiKey) {
      pushMsg('bot', '还没配置 AI Key。去「设置」填 API Base、Key、模型；不想配就关掉「AI」开关，用内置知识库。');
      return;
    }
    showTyping();
    sendBtn.disabled = true;
    try {
      var history = state.chat.slice(-12);
      var messages = [{ role: 'system', content: SYSTEM_PROMPT + '\n' + memorySummary() }];
      history.forEach(function (m, idx) {
        var last = idx === history.length - 1;
        if (m.image && last) {
          messages.push({
            role: 'user',
            content: [
              { type: 'text', text: m.content },
              { type: 'image_url', image_url: { url: m.image } }
            ]
          });
        } else {
          messages.push({ role: m.role === 'bot' ? 'assistant' : 'user', content: m.content });
        }
      });
      var reply = await callAI(messages);
      pushMsg('bot', reply);
    } catch (err) {
      var msg = err && err.name === 'AbortError' ? '请求超时（90s）' : (err && err.message ? err.message : String(err));
      pushMsg('bot', 'AI 调用失败：' + msg + '\n\n检查「设置」里的 API Base / Key / 模型；如果刚发了截图，确认该模型支持视觉输入。');
    } finally {
      hideTyping();
      sendBtn.disabled = false;
    }
  }

  /* ---------------- 图片（截图） ---------------- */

  var pendingImage = null;

  function renderImagePreview() {
    var box = $('#imgPreview');
    if (!box) return;
    if (pendingImage) {
      $('#imgPreviewImg').src = pendingImage;
      box.hidden = false;
    } else {
      box.hidden = true;
      $('#imgPreviewImg').removeAttribute('src');
    }
  }

  function downscaleImage(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = reject;
      reader.onload = function () {
        var img = new Image();
        img.onerror = reject;
        img.onload = function () {
          var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
          var cw = Math.max(1, Math.round(img.width * scale));
          var ch = Math.max(1, Math.round(img.height * scale));
          var canvas = document.createElement('canvas');
          canvas.width = cw; canvas.height = ch;
          canvas.getContext('2d').drawImage(img, 0, 0, cw, ch);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  async function handleImageFile(file) {
    if (!file || !/^image\//.test(file.type || '')) return;
    try {
      pendingImage = await downscaleImage(file, 1100, 0.82);
      renderImagePreview();
      toast('截图已添加，可以再配一句问题一起发');
    } catch (e) { toast('图片处理失败'); }
  }

  async function importFromScreenshot(file) {
    if (!state.settings.apiKey) { toast('需要先在「设置」配置支持视觉的 AI 接口'); return; }
    var data;
    try { data = await downscaleImage(file, 1100, 0.82); } catch (e) { toast('图片处理失败'); return; }
    toast('正在识别截图…');
    var prompt = '请识别这张《星际战甲》截图里的武器 / 战甲 / 守护清单。\n' +
      '只输出 JSON，不要任何解释，格式：\n' +
      '{"items":[{"name":"名称","category":"主武器|副武器|近战|战甲|守护|未知","rank":30}]}\n' +
      '看不出等级就省略 rank。名称保持截图里的原文。';
    try {
      var reply = await callAI([{
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: data } }
        ]
      }]);
      var obj = extractJSON(reply);
      if (!obj || !Array.isArray(obj.items)) throw new Error('返回格式不对');
      var added = [];
      obj.items.forEach(function (it) {
        if (!it || !it.name) return;
        var cat = ['主武器', '副武器', '近战', '战甲', '守护'].indexOf(it.category) >= 0 ? it.category : '主武器';
        var rank = Number(it.rank || 0);
        state.weapons.unshift({
          id: uid(),
          name: String(it.name).slice(0, 40),
          category: cat,
          mr: 0,
          status: rank >= 30 ? '已水' : '在造',
          note: '截图导入',
          updatedAt: Date.now()
        });
        added.push(it.name + (rank ? '（' + rank + '级）' : ''));
      });
      save(); renderWeapons(); renderStats(); renderSuggest();
      if (!added.length) { toast('没识别到条目'); return; }
      pushMsg('bot', '**从截图导入了 ' + added.length + ' 条**\n' + added.map(function (x) { return '- ' + x; }).join('\n') +
        '\n\n去「武器」页核对一下，名字/状态不对可以直接改。');
      switchTab('weapons');
    } catch (err) {
      toast('识别失败：' + (err && err.message ? err.message : err));
    }
  }

  /* 本地 OCR（可选，不需要 Key；首次会下载中文识别数据） */

  var tesseractPromise = null;

  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (tesseractPromise) return tesseractPromise;
    tesseractPromise = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
      s.onload = function () {
        if (window.Tesseract) resolve(window.Tesseract);
        else { tesseractPromise = null; reject(new Error('OCR 脚本加载失败')); }
      };
      s.onerror = function () { tesseractPromise = null; reject(new Error('OCR 脚本加载失败（检查网络或 CDN）')); };
      document.head.appendChild(s);
    });
    return tesseractPromise;
  }

  async function ocrPendingImage() {
    if (!pendingImage) return;
    var btn = $('#btnOcr');
    var label = $('#btnOcrLabel');
    btn.disabled = true;
    if (label) label.textContent = '识别中…';
    try {
      var T = await loadTesseract();
      toast('首次使用要下载中文识别数据，可能要等十几秒');
      var worker = await T.createWorker('chi_sim+eng');
      var ret = await worker.recognize(pendingImage);
      try { await worker.terminate(); } catch (e2) { /* ignore */ }
      var text = (ret && ret.data && ret.data.text ? ret.data.text : '')
        .replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
      if (!text) { toast('没识别到文字'); return; }
      pushMsg('bot', '**OCR 识别结果**（本地 Tesseract，可能有错字）\n\n```\n' + text.slice(0, 4000) + '\n```');
      switchTab('chat');
    } catch (e) {
      toast('OCR 失败：' + (e && e.message ? e.message : e) + '；也可以改用 AI 视觉模型');
    } finally {
      btn.disabled = false;
      if (label) label.textContent = '识别文字';
    }
  }

  /* 让 AI 给未分类装备打分类 */
  async function classifyAI() {
    if (!state.settings.apiKey) {
      toast('先在「设置」配好 AI 接口，才能自动分类；也可以直接点卡片上的分类下拉手动改');
      return;
    }
    var todo = state.weapons.filter(function (w) { return !w.category || w.category === '未分类'; });
    if (!todo.length) { toast('没有未分类的装备了'); return; }
    var btn = $('#btnClassify');
    btn.disabled = true; btn.textContent = '分类中…';
    var updated = 0;
    try {
      for (var i = 0; i < todo.length; i += 60) {
        var batch = todo.slice(i, i + 60);
        var names = batch.map(function (w) { return w.name; });
        var prompt = '你是 Warframe 数据助手。给下面每个装备名分类，只能从这些里选：战甲、主武器、副武器、近战、空战、宠物、同伴、未分类。\n' +
          '只输出 JSON，不要解释：{"items":[{"name":"原名","category":"分类"}]}\n装备列表：\n' + names.join('\n');
        var reply = await callAI([{ role: 'user', content: prompt }]);
        var obj = extractJSON(reply);
        if (!obj || !Array.isArray(obj.items)) continue;
        obj.items.forEach(function (it) {
          var w = batch.filter(function (x) { return x.name === it.name; })[0];
          if (w && CATS.indexOf(it.category) >= 0) { w.category = it.category; updated++; }
        });
        save();
      }
      renderWeapons(); renderStats();
      toast('已分类 ' + updated + ' 条');
    } catch (e) {
      toast('分类失败：' + (e && e.message ? e.message : e));
    } finally {
      btn.disabled = false; btn.textContent = 'AI 分类';
    }
  }

  /* ---------------- 紫卡 ---------------- */

  var RV = window.WF_RIVEN || null;
  var rvState = {
    cat: 'rifle',
    disp: 1.2,
    tag: null,
    showAll: false,
    rows: []
  };

  function rvOrder(cat) { return cat === 'melee' ? RV.order.melee : RV.order.gun; }
  function rvLabel(tag) { return RV.labels[tag] || tag; }
  function rvStatsOf(cat) { return RV.categories[cat].stats; }

  function rvNominal(cat, tag, nBuff, nCurse, disp, isCurse) {
    var base = rvStatsOf(cat)[tag];
    if (base == null) return 0;
    var buffAtten = [0, 1, 0.66, 0.5, 0.4, 0.35][nBuff] || 0.35;
    var curseForBuff = [0, 1, 0.33, 0.5, 1.25, 1.5][nBuff] || 1.5;
    var buffAttenForCurse = [0, 1, 0.66, 0.5, 0.4, 0.35][nCurse] || 1;
    var f = 15 * disp * 9;
    if (isCurse) return -base * f * curseForBuff * buffAttenForCurse;
    return base * f * buffAtten * Math.pow(1.25, nCurse);
  }

  function rvDisplay(cat, tag, internal) {
    if (tag === 'WeaponMeleeComboInitialBonusMod') return internal;
    if (tag === 'ComboDurationMod') return internal; // 按“秒”显示
    return internal * 100;
  }

  function rvRange(cat, tag, nBuff, nCurse, disp, isCurse) {
    var nom = rvNominal(cat, tag, nBuff, nCurse, disp, isCurse);
    var a = rvDisplay(cat, tag, nom * 0.9);
    var b = rvDisplay(cat, tag, nom * 1.1);
    var d = rvDisplay(cat, tag, nom);
    return { lo: Math.min(a, b), hi: Math.max(a, b), magNom: Math.abs(d) };
  }

  function rvFmt(v, tag) {
    if (tag === 'WeaponMeleeComboInitialBonusMod') return (v >= 0 ? '+' : '') + v.toFixed(1);
    if (tag === 'ComboDurationMod') return (v >= 0 ? '+' : '') + v.toFixed(2) + ' 秒';
    return (v >= 0 ? '+' : '') + v.toFixed(1) + '%';
  }

  function rvFillCats() {
    var sel = $('#rvCat');
    if (!sel || !RV) return;
    sel.innerHTML = Object.keys(RV.categories).map(function (k) {
      return '<option value="' + k + '">' + RV.categories[k].label + '</option>';
    }).join('');
    sel.value = rvState.cat;
  }

  function rvFillTags() {
    var sel = $('#rvTag');
    if (!sel || !RV) return;
    var order = rvOrder(rvState.cat).filter(function (t) { return rvStatsOf(rvState.cat)[t] != null; });
    sel.innerHTML = order.map(function (t) { return '<option value="' + t + '">' + rvLabel(t) + '</option>'; }).join('');
    if (!rvState.tag || order.indexOf(rvState.tag) < 0) rvState.tag = order[0];
    sel.value = rvState.tag;
  }

  function renderRvRange() {
    var el = $('#rvRange');
    if (!el || !RV) return;
    var cat = rvState.cat, tag = rvState.tag, disp = rvState.disp;
    var items = [
      { label: '2 正 + 1 负 · 正词条', nb: 2, nc: 1, curse: false },
      { label: '2 正 + 1 负 · 负词条', nb: 2, nc: 1, curse: true },
      { label: '3 正 + 1 负 · 正词条', nb: 3, nc: 1, curse: false },
      { label: '3 正 + 1 负 · 负词条', nb: 3, nc: 1, curse: true }
    ];
    el.innerHTML = items.map(function (it) {
      var r = rvRange(cat, tag, it.nb, it.nc, disp, it.curse);
      var mid = (r.lo + r.hi) / 2;
      return '<div class="range-item"><div class="rl">' + it.label + '</div>' +
        '<div class="rv">' + rvFmt(r.lo, tag) + ' ~ ' + rvFmt(r.hi, tag) + '</div>' +
        '<div class="rn">中点 ' + rvFmt(mid, tag) + ' · 上下 ±10% 随机</div></div>';
    }).join('');
  }

  function renderRvAll() {
    var el = $('#rvAllTable');
    if (!el || !RV) return;
    if (!rvState.showAll) { el.hidden = true; el.innerHTML = ''; return; }
    var cat = rvState.cat, disp = rvState.disp;
    var order = rvOrder(cat).filter(function (t) { return rvStatsOf(cat)[t] != null; });
    var head = '<tr><th>词条</th><th>2+1 正</th><th>2+1 负</th><th>3+1 正</th><th>3+1 负</th></tr>';
    var body = order.map(function (tag) {
      function rng(nb, nc, curse) {
        var r = rvRange(cat, tag, nb, nc, disp, curse);
        return rvFmt(r.lo, tag) + ' ~ ' + rvFmt(r.hi, tag);
      }
      return '<tr><td>' + rvLabel(tag) + '</td><td>' + rng(2, 1, false) + '</td><td>' + rng(2, 1, true) +
        '</td><td>' + rng(3, 1, false) + '</td><td>' + rng(3, 1, true) + '</td></tr>';
    }).join('');
    el.innerHTML = '<table class="rv-table">' + head + body + '</table>';
    el.hidden = false;
  }

  function rvTagOptions(selected) {
    var order = rvOrder(rvState.cat).filter(function (t) { return rvStatsOf(rvState.cat)[t] != null; });
    return order.map(function (t) {
      return '<option value="' + t + '"' + (t === selected ? ' selected' : '') + '>' + rvLabel(t) + '</option>';
    }).join('');
  }

  function renderRvRows() {
    var box = $('#rvStats');
    if (!box || !RV) return;
    box.innerHTML = rvState.rows.map(function (row, i) {
      return '<div class="rv-stat" data-i="' + i + '">' +
        '<select class="rv-type">' +
        '<option value="pos"' + (row.type === 'pos' ? ' selected' : '') + '>正</option>' +
        '<option value="neg"' + (row.type === 'neg' ? ' selected' : '') + '>负</option>' +
        '</select>' +
        '<select class="rv-tag">' + rvTagOptions(row.tag) + '</select>' +
        '<input class="rv-val" type="number" step="0.1" placeholder="数值%" value="' + (row.value === '' || row.value == null ? '' : row.value) + '" />' +
        '<button class="tiny-btn danger" data-act="del" type="button">✕</button>' +
        '</div>';
    }).join('');
  }

  function rvRowIndex(el) {
    var box = el.closest('.rv-stat');
    return box ? Number(box.dataset.i) : -1;
  }

  function rvScore() {
    if (!RV) return;
    var cat = rvState.cat, disp = rvState.disp;
    var profile = $('#rvProfile').value;
    var scene = $('#rvScene').value;
    var rows = rvState.rows.filter(function (r) {
      return r.tag && r.value !== '' && r.value != null && !isNaN(Number(r.value));
    });
    if (!rows.length) { toast('先填至少一条词条数值'); return; }

    var nPos = rows.filter(function (r) { return r.type === 'pos'; }).length;
    var nNeg = rows.filter(function (r) { return r.type === 'neg'; }).length;

    var W = cat === 'melee' ? RV.weights.melee : RV.weights.gun;
    var prof = RV.profiles[profile] || {};
    var sc = RV.scenes[scene] || {};

    var total = 0, maxTotal = 0, lines = [], outOfRange = 0;

    rows.forEach(function (r) {
      var d = W[r.tag];
      if (d == null) d = 0.5;
      d = d * (prof[r.tag] || 1) * (sc[r.tag] || 1);
      var range = rvRange(cat, r.tag, nPos, nNeg, disp, r.type === 'neg');
      var mag = range.magNom || 1;
      var raw = Math.abs(Number(r.value));
      if (raw < range.lo - 0.6 || raw > range.hi + 0.6) outOfRange++;
      var p = (raw - mag * 0.9) / (mag * 0.2);
      p = Math.max(0, Math.min(1, p));
      total += d * (r.type === 'neg' ? -p : p);
      maxTotal += Math.abs(d);
      lines.push({ tag: r.tag, value: Number(r.value), p: p, d: d, range: range, type: r.type });
    });

    var score = maxTotal ? Math.round(50 + 50 * (total / maxTotal)) : 50;
    score = Math.max(0, Math.min(100, score));

    rvRenderResult(score, lines, cat, profile, scene, disp, nPos, nNeg, outOfRange);
  }

  function rvGrade(score) {
    if (score >= 75) return { g: 'S', cls: 'grade-S' };
    if (score >= 65) return { g: 'A', cls: 'grade-A' };
    if (score >= 55) return { g: 'B', cls: 'grade-B' };
    if (score >= 45) return { g: 'C', cls: 'grade-C' };
    return { g: 'D', cls: 'grade-D' };
  }

  function rvRenderResult(score, lines, cat, profile, scene, disp, nPos, nNeg, outOfRange) {
    var box = $('#rvResult');
    if (!box) return;
    var grade = rvGrade(score);
    var profileName = { crit: '暴击流', status: '触发流', hybrid: '混合流' }[profile] || profile;
    var sceneName = { clear: '日常清图', boss: '攻坚 BOSS', endless: '钢铁持久' }[scene] || scene;

    var html = '<div class="score-head"><div class="score-num">' + score + '</div><div>' +
      '<div class="score-grade ' + grade.cls + '">' + grade.g + '</div>' +
      '<div class="score-meta">' + profileName + ' · ' + sceneName + ' · 倾向 ' + disp.toFixed(2) +
      ' · ' + nPos + ' 正 ' + nNeg + ' 负</div></div></div>';

    html += '<div class="stat-lines">' + lines.map(function (l) {
      var effective = l.d * (l.type === 'neg' ? -1 : 1);
      var cls = effective > 0 ? 'good' : 'bad';
      var tag = l.tag;
      var mid = (l.range.lo + l.range.hi) / 2;
      var dev = Math.abs(mid) > 0.001 ? ((Math.abs(l.value) - Math.abs(mid)) / Math.abs(mid)) * 100 : 0;
      var devTxt = (dev >= 0 ? '高于中点 ' : '低于中点 ') + Math.abs(dev).toFixed(1) + '%';
      return '<div class="stat-line ' + cls + '">' +
        '<span class="sl-name">' + rvLabel(tag) + ' ' + rvFmt(l.value, tag) + '</span>' +
        '<span class="sl-val">' + rvFmt(l.range.lo, tag) + ' ~ ' + rvFmt(l.range.hi, tag) + ' · ' + devTxt + '</span></div>';
    }).join('') + '</div>';

    // 结论
    var verdict;
    if (score >= 88) verdict = '**极品**，可以直接留、上土豆。';
    else if (score >= 78) verdict = '**好用**，可以留；想追极限还能再洗。';
    else if (score >= 66) verdict = '**能用**，但不是最优词条组合，建议再洗几手。';
    else if (score >= 52) verdict = '**一般**，词条或数值偏弱，建议继续洗。';
    else verdict = '**不建议留**，直接重洗。';

    var W = cat === 'melee' ? RV.weights.melee : RV.weights.gun;
    var ideal = Object.keys(W).filter(function (k) { return rvStatsOf(cat)[k] != null; })
      .sort(function (a, b) { return W[b] - W[a]; }).slice(0, 3).map(rvLabel);
    var safeNeg = Object.keys(W).filter(function (k) { return rvStatsOf(cat)[k] != null && W[k] < 0; })
      .sort(function (a, b) { return W[a] - W[b]; }).slice(0, 2).map(rvLabel);

    html += '<div class="build-box"><h3>结论</h3><div class="row2">' + verdict + '</div>' +
      '<div class="row2">理想正词条：<b>' + ideal.join(' / ') + '</b></div>' +
      (safeNeg.length ? '<div class="row2">安全的负词条：<b>' + safeNeg.join(' / ') + '</b></div>' : '') +
      '</div>';

    if (outOfRange) {
      html += '<div class="build-box"><div class="row2">⚠️ 有 ' + outOfRange +
        ' 条词条不在理论区间内：检查一下倾向、词条条数（2+1 / 3+1）或数值是否填错。</div></div>';
    }

    var build = (RV.builds[cat] && RV.builds[cat][profile]) || null;
    if (build) {
      html += '<div class="build-box"><h3>推荐配卡（' + (RV.categories[cat] ? RV.categories[cat].label : cat) + ' · ' + profileName + '）</h3>' +
        '<div class="row2">光环：<b>' + build.aura + '</b></div>' +
        '<div class="row2">特殊槽：<b>' + build.exilus + '</b></div>' +
        '<div class="row2">赋能：<b>' + build.arcane + '</b></div>' +
        '<div class="mods">' + build.mods.map(function (m) { return '<span class="mod-chip">' + m + '</span>'; }).join('') + '</div>' +
        '<div class="build-note">' + build.note + '</div></div>';
    }

    box.innerHTML = html;
  }

  function initRiven() {
    if (!RV) return;
    rvFillCats();
    rvFillTags();
    rvState.rows = [
      { type: 'pos', tag: 'WeaponFireIterationsMod', value: '' },
      { type: 'pos', tag: 'WeaponCritDamageMod', value: '' },
      { type: 'neg', tag: 'WeaponZoomFovMod', value: '' }
    ];
    renderRvRows();
    renderRvRange();
    renderRvAll();

    $('#rvCat').addEventListener('change', function () {
      rvState.cat = this.value;
      rvState.tag = null;
      rvFillTags();
      renderRvRange(); renderRvAll();
      // 切换类别后，把默认词条换成新类别里存在的
      rvState.rows.forEach(function (r) {
        if (rvStatsOf(rvState.cat)[r.tag] == null) r.tag = rvOrder(rvState.cat)[0];
      });
      renderRvRows();
    });

    $('#rvTag').addEventListener('change', function () {
      rvState.tag = this.value;
      renderRvRange();
    });

    $('#rvAllToggle').addEventListener('click', function () {
      rvState.showAll = !rvState.showAll;
      this.textContent = rvState.showAll ? '收起全部词条范围' : '展开全部词条范围';
      renderRvAll();
    });

    $('#rvStats').addEventListener('change', function (e) {
      var i = rvRowIndex(e.target);
      if (i < 0 || !rvState.rows[i]) return;
      if (e.target.classList.contains('rv-type')) rvState.rows[i].type = e.target.value;
      if (e.target.classList.contains('rv-tag')) rvState.rows[i].tag = e.target.value;
    });

    $('#rvStats').addEventListener('input', function (e) {
      var i = rvRowIndex(e.target);
      if (i < 0 || !rvState.rows[i]) return;
      if (e.target.classList.contains('rv-val')) rvState.rows[i].value = e.target.value;
    });

    $('#rvStats').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-act="del"]');
      if (!btn) return;
      var i = rvRowIndex(btn);
      if (i < 0) return;
      rvState.rows.splice(i, 1);
      renderRvRows();
    });

    $('#rvAddStat').addEventListener('click', function () {
      if (rvState.rows.length >= 4) { toast('最多 3 正 + 1 负'); return; }
      var tag = rvOrder(rvState.cat)[0];
      rvState.rows.push({ type: rvState.rows.length >= 3 ? 'neg' : 'pos', tag: tag, value: '' });
      renderRvRows();
    });

    $('#rvScore').addEventListener('click', rvScore);
  }

  /* ---------------- 头部 / 标签页 ---------------- */

  function renderStats() {
    var leveled = state.weapons.filter(function (w) { return w.status === '已水'; }).length;
    var el = $('#headerStats');
    if (el) el.textContent = 'MR' + state.profile.mr + ' · ' + state.profile.server + ' · 已水 ' + leveled + ' 把 · 材料 ' + state.materials.length + ' 种';
  }

  function switchTab(name) {
    $$('#tabs .tab').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === name); });
    $$('.panel').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + name); });
    if (name === 'chat') chatLog.scrollTop = chatLog.scrollHeight;
  }

  /* ---------------- 武器 ---------------- */

  var CATS = ['战甲', '主武器', '副武器', '近战', '载具', '增幅器', '机器', '同伴', '未分类'];
  var weaponFilter = 'all';
  var weaponCat = 'all';

  function renderWeapons() {
    var list = $('#weaponList');
    if (!list) return;
    var items = state.weapons.filter(function (w) {
      if (weaponFilter !== 'all' && w.status !== weaponFilter) return false;
      var c = w.category || '未分类';
      if (weaponCat !== 'all' && c !== weaponCat) return false;
      return true;
    });
    list.innerHTML = items.map(function (w) {
      var cls = w.status === '已水' ? 'ok' : w.status === '想要' ? 'want' : w.status === '在造' ? 'build' : 'gone';
      var cat = w.category || '未分类';
      var opts = CATS.map(function (c) {
        return '<option value="' + c + '"' + (c === cat ? ' selected' : '') + '>' + c + '</option>';
      }).join('');
      return '<li class="row" data-id="' + esc(w.id) + '">' +
        '<div class="row-main">' +
        '<div class="row-title">' + esc(w.name) +
        ' <span class="badge ' + cls + '">' + esc(w.status) + '</span>' +
        (w.mr ? ' <span class="badge">MR' + Number(w.mr) + '</span>' : '') +
        '</div>' +
        (w.note ? '<div class="row-sub">' + esc(w.note) + '</div>' : '') +
        '<select class="w-cat" data-act="cat" title="分类">' + opts + '</select>' +
        '</div>' +
        '<div class="row-actions">' +
        '<button class="tiny-btn" data-act="cycle" title="切换状态">' + icon('swap') + '</button>' +
        '<button class="tiny-btn danger" data-act="del" title="删除">' + icon('trash') + '</button>' +
        '</div></li>';
    }).join('');
  }

  /* ---------------- 材料 ---------------- */

  var lowOnly = false;

  function renderMaterials() {
    var list = $('#materialList');
    if (!list) return;
    var items = state.materials.slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), 'zh'); });
    if (lowOnly) items = items.filter(function (m) { return m.low && m.qty < m.low; });
    list.innerHTML = items.map(function (m) {
      var low = m.low && m.qty < m.low;
      return '<li class="row" data-id="' + esc(m.id) + '">' +
        '<div class="row-main">' +
        '<div class="row-title material-name">' + esc(m.name) + (low ? ' <span class="badge gone">缺</span>' : '') + '</div>' +
        '<div class="row-sub">警戒线 ' + (Number(m.low) || 0) + '</div>' +
        '</div>' +
        '<input class="qty-input' + (low ? ' low' : '') + '" type="number" min="0" step="1" value="' + (Number(m.qty) || 0) + '" data-act="qty" />' +
        '<div class="row-actions"><button class="tiny-btn danger" data-act="del" title="删除">' + icon('trash') + '</button></div>' +
        '</li>';
    }).join('');
  }

  /* ---------------- 计划 ---------------- */

  function renderGoals() {
    var list = $('#goalList');
    if (!list) return;
    list.innerHTML = state.goals.map(function (g) {
      return '<li class="row ' + (g.done ? 'goal-done' : '') + '" data-id="' + esc(g.id) + '">' +
        '<input class="check" type="checkbox" data-act="toggle" ' + (g.done ? 'checked' : '') + ' />' +
        '<div class="row-main"><div class="row-title">' + esc(g.text) + '</div></div>' +
        '<div class="row-actions"><button class="tiny-btn danger" data-act="del" title="删除">' + icon('trash') + '</button></div>' +
        '</li>';
    }).join('');
  }

  var farmHide = true;

  function farmStatusOf(name, en) {
    var hit = null, k = normName(name), ke = en ? normEn(en) : '';
    for (var i = 0; i < state.weapons.length; i++) {
      var w = state.weapons[i];
      if (ke && w.en && normEn(w.en) === ke) { hit = w; break; }
      if (w.name === name) { hit = w; break; }
      if (!hit && normName(w.name) === k) hit = w;
    }
    if (!hit) return { label: '未掌握', cls: 'want', owned: false };
    if (hit.status === '已水') return { label: '已掌握', cls: 'ok', owned: true };
    if (hit.status === '在造') return { label: '已制造', cls: 'build', owned: true };
    return { label: '未掌握', cls: 'want', owned: false };
  }

  function renderFarm() {
    var intro = $('#farmIntro');

    var mine = $('#farmMine');
    if (mine) {
      var list = state.weapons.filter(function (w) { return w.status === '在造' || w.status === '想要'; });
      mine.innerHTML = list.slice(0, 30).map(function (w) {
        return '<span class="farm-chip"><b>' + esc(w.name) + '</b> · ' + esc(w.status) + '</span>';
      }).join('') + (list.length > 30 ? '<span class="farm-chip">…等 ' + list.length + ' 条</span>' : '');
    }

    var box = $('#farmList');
    if (!box || !window.WF_FARM) return;
    var idx = 0, total = 0, mastered = 0;
    box.innerHTML = window.WF_FARM.groups.map(function (g) {
      var rows = (g.items || []).map(function (it) {
        return { it: it, st: farmStatusOf(it.name, it.en) };
      });
      total += rows.length;
      mastered += rows.filter(function (x) { return x.st.label === '已掌握'; }).length;
      if (farmHide) rows = rows.filter(function (x) { return x.st.label !== '已掌握'; });
      if (!rows.length) {
        return '<div class="farm-group"><h3>' + esc(g.title) + '</h3><p class="farm-note">这一组都掌握了 ✅</p></div>';
      }
      var html = '<div class="farm-group"><h3>' + esc(g.title) + '</h3><p class="farm-note">' + esc(g.note) + '</p><div class="farm-grid">';
      rows.forEach(function (x) {
        var it = x.it;
        idx++;
        html += '<div class="farm-item">' +
          '<div class="farm-rank">' + idx + '</div>' +
          '<div class="farm-main">' +
          '<div class="farm-title">' + esc(it.name) +
          ' <span class="badge ' + x.st.cls + '">' + x.st.label + '</span>' +
          ' <span class="badge">' + esc(it.type) + '</span>' +
          (it.mr ? ' <span class="badge">MR' + it.mr + '</span>' : '') +
          '</div>' +
          '<div class="farm-sub">' + esc(it.where) + ' · ' + esc(it.mission) + '</div>' +
          '<div class="farm-sub">材料：' + esc(it.mats) + ' · 建造 ' + esc(it.time) + '</div>' +
          '</div>' +
          (x.st.owned ? '' : '<button class="tiny-btn" type="button" data-add="' + esc(it.name) + '" data-cat="' + esc(it.type) + '" title="加入清单">' + icon('plus') + '</button>') +
          '</div>';
      });
      html += '</div></div>';
      return html;
    }).join('');

    if (intro) {
      intro.textContent = (window.WF_FARM.intro || '') +
        '　（共 ' + total + ' 条，已掌握 ' + mastered + ' 条' + (farmHide ? '，已隐藏' : '') + '）';
    }
  }

  /* ---------------- 图鉴 ---------------- */

  var catType = 'all', catStatus = 'all', catSub = 'all', catQuery = '';

  /* catalog.js 由 Mac 端脚本生成，这里只做兼容读取：
   * 支持 {version, generatedAt, source, items:[...]}、{extra:[...]}、裸数组
   * 条目字段：{ name, en, type, sub, where, mission, mats, note }
   */
  var _catCache = null, _catRef = null, _catRef2 = null;

  /* 游戏里「载具」一栏包含曲翼/空战枪/空战近战/悬浮板/殁世机甲；
   * 图鉴数据里叫「空战」，这里统一成「载具」 */
  var TYPE_ALIAS = { '空战': '载具' };

  /* 游戏里的「机器 / 同伴」分法：
   *   机器 = 守护 + 守护武器 + 恐鸟 + 猎犬
   *   同伴 = 库狛 + 库娃（+ 感染宠）
   */
  function gameType(t, sub) {
    // 先按二级分类判定，保证重复调用结果不变（幂等）
    if (sub === '库狛' || sub === '库娃' || sub === '感染宠') return '同伴';
    if (sub === '恐鸟' || sub === '猎犬') return '机器';
    if (t === '同伴') return '机器';   // 图鉴原始值：守护 / 守护武器
    if (t === '宠物') return '机器';
    return t;
  }

  var MOD_TYPE = { amp: '增幅器', zaw: '近战', kitgun: '副武器', kdrive: '载具' };
  var MOD_SUB = { amp: '增幅器', zaw: '天工造武', kitgun: '组件枪', kdrive: '悬浮板' };

  function catalogSource() {
    if (_catRef === window.WF_CATALOG && _catRef2 === window.WF_MODULAR && _catCache) return _catCache;
    var c = window.WF_CATALOG;
    var arr = [];
    if (Array.isArray(c)) arr = c;
    else if (c && Array.isArray(c.items)) arr = c.items;
    else if (c && Array.isArray(c.extra)) arr = c.extra;

    var names = (window.WF_OVERRIDES && window.WF_OVERRIDES.names) || {};
    var keys = Object.keys(names);

    function normalize(e) {
      if (!e || !e.name) return null;
      var n = null;
      if (e.en) {
        n = names[e.en];
        if (!n) {
          for (var i = 0; i < keys.length; i++) {
            if (normEn(keys[i]) === normEn(e.en)) { n = names[keys[i]]; break; }
          }
        }
      }
      var out = Object.assign({}, e);
      if (n) out.name = n;
      if (out.sub === '殁世机甲') out.type = '载具';   // 游戏里殁世机甲在「载具」栏
      if (TYPE_ALIAS[out.type]) out.type = TYPE_ALIAS[out.type];
      out.type = gameType(out.type, out.sub);
      var force = ((window.WF_OVERRIDES && window.WF_OVERRIDES.types) || {})[out.name];
      if (force) {
        if (force.type) out.type = force.type;
        if (force.sub) out.sub = force.sub;
      }
      return out;
    }

    var out = [];
    arr.forEach(function (e) { var x = normalize(e); if (x) out.push(x); });

    /* 模块化装备并入主图鉴（不再单独开页） */
    var M = window.WF_MODULAR;
    if (M && Array.isArray(M.groups)) {
      M.groups.forEach(function (g) {
        (g.items || []).forEach(function (it) {
          if (!it || !it.name) return;
          out.push({
            name: it.name,
            en: it.en || '',
            type: MOD_TYPE[g.id] || '未分类',
            sub: MOD_SUB[g.id] || '',
            where: it.where || '',
            mission: it.mission || '',
            mats: it.mats || '',
            note: it.note || ''
          });
        });
      });
    }

    _catCache = out;
    _catRef = window.WF_CATALOG;
    _catRef2 = window.WF_MODULAR;
    return out;
  }

  function catalogMeta() {
    var c = window.WF_CATALOG || {};
    return { version: c.version || '', generatedAt: c.generatedAt || '', source: c.source || '' };
  }

  /* 中文名归一化：只在没有 en 时兜底用 */
  function normName(n) {
    var s = String(n || '').replace(/\s+/g, '').replace(/[·・]/g, '').replace(/鐮/g, '镰').toLowerCase();
    if (s.indexOf('圣装') === 0) s = s.slice(2) + 'prime';
    return s;
  }

  /* 英文名归一化：合并主键（唯一、跨服一致） */
  function normEn(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  }

  function catalogIndex() {
    var byEn = {}, byZh = {};
    catalogSource().forEach(function (e) {
      if (!e || !e.name) return;
      if (e.en) byEn[normEn(e.en)] = e;
      byZh[normName(e.name)] = e;
    });
    return { byEn: byEn, byZh: byZh };
  }

  /* en 优先，中文名兜底 */
  function findCatalogFor(w, idx) {
    if (!w) return null;
    if (w.en) {
      var a = idx.byEn[normEn(w.en)];
      if (a) return a;
    }
    return idx.byZh[normName(w.name)] || null;
  }

  /* 一次性把老记录补上 en（之后全部走 en join） */
  function syncEnglishNames() {
    if (!window.WF_CATALOG) return 0;
    var idx = catalogIndex();
    var changed = 0;
    state.weapons.forEach(function (w) {
      if (w.en) return;
      var e = idx.byZh[normName(w.name)];
      if (e && e.en) { w.en = e.en; changed++; }
    });
    if (changed) saveLocal();
    return changed;
  }

  /* 用图鉴数据把用户清单里「未分类」的装备补上类型（只补空值，不覆盖手动分类） */
  function syncCategoriesFromCatalog() {
    if (!window.WF_CATALOG) return 0;
    var idx = catalogIndex();
    var changed = 0;
    state.weapons.forEach(function (w) {
      if (!w.category || w.category === '未分类') {
        var e = findCatalogFor(w, idx);
        if (e && e.type) { w.category = e.type; changed++; }
      }
    });
    if (changed) saveLocal();
    return changed;
  }

  function catalogList() {
    var list = [];
    var idx = catalogIndex();
    var usedEn = {}, usedZh = {};
    state.weapons.forEach(function (w) {
      var st = w.status === '已水' ? '已掌握' : w.status === '在造' ? '已制造' : w.status === '已卖' ? '已掌握' : '未掌握';
      var row = {
        name: w.name, en: w.en || '', type: w.category || '未分类', sub: '',
        status: st, where: '', mission: '', mats: '', note: w.note || '', owned: true
      };
      var e = findCatalogFor(w, idx);
      if (e) {
        row.en = row.en || e.en || '';
        if (!row.type || row.type === '未分类') row.type = e.type || '未分类';
        row.sub = e.sub || '';
        row.where = e.where || '';
        row.mission = e.mission || '';
        row.mats = e.mats || '';
        if (!row.note) row.note = e.note || '';
      }
      list.push(row);
      if (row.en) usedEn[normEn(row.en)] = row;
      usedZh[normName(row.name)] = row;
    });
    catalogSource().forEach(function (e) {
      if (!e || !e.name) return;
      var hit = (e.en && usedEn[normEn(e.en)]) || usedZh[normName(e.name)] || null;
      if (hit) return;
      var row = {
        name: e.name, en: e.en || '', type: e.type || '未分类', sub: e.sub || '',
        status: '未掌握', where: e.where || '', mission: e.mission || '', mats: e.mats || '', note: e.note || '', owned: false
      };
      list.push(row);
      if (row.en) usedEn[normEn(row.en)] = row;
      usedZh[normName(row.name)] = row;
    });
    return list;
  }

  function renderCatalog() {
    var grid = $('#catGrid');
    if (!grid) return;
    var all = catalogList();

    /* 二级筛选：当前 type 下有 sub 才显示（空战 / 同伴 / 宠物 / 战甲 都有） */
    var subRow = $('#catSubFilters');
    var subs = [];
    if (catType !== 'all') {
      all.forEach(function (it) {
        if (it.type !== catType) return;
        if (it.sub && subs.indexOf(it.sub) < 0) subs.push(it.sub);
      });
    }
    if (subRow) {
      if (subs.length) {
        if (subs.indexOf(catSub) < 0) catSub = 'all';
        subRow.innerHTML = ['all'].concat(subs).map(function (s) {
          return '<button class="seg-btn' + (catSub === s ? ' active' : '') + '" data-sub="' + esc(s) + '" type="button">' +
            (s === 'all' ? '全部子类' : esc(s)) + '</button>';
        }).join('');
        subRow.hidden = false;
      } else {
        catSub = 'all';
        subRow.hidden = true;
        subRow.innerHTML = '';
      }
    }

    var q = catQuery.trim().toLowerCase();
    var items = all.filter(function (it) {
      if (catType !== 'all' && it.type !== catType) return false;
      if (catSub !== 'all' && it.sub !== catSub) return false;
      if (catStatus !== 'all' && it.status !== catStatus) return false;
      if (q && it.name.toLowerCase().indexOf(q) < 0 && String(it.en || '').toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var cnt = $('#catCount');
    if (cnt) {
      var owned = all.filter(function (x) { return x.status === '已掌握'; }).length;
      var made = all.filter(function (x) { return x.status === '已制造'; }).length;
      var meta = catalogMeta();
      var metaTxt = (meta.version || meta.generatedAt)
        ? '　数据：' + (meta.version ? 'v' + meta.version : '') + (meta.generatedAt ? ' · ' + String(meta.generatedAt).slice(0, 10) : '') + (meta.source ? ' · ' + meta.source : '')
        : '';
      cnt.textContent = '共 ' + all.length + ' 件 · 已掌握 ' + owned + ' · 已制造 ' + made +
        ' · 未掌握 ' + (all.length - owned - made) + '（当前筛选 ' + items.length + ' 件）' + metaTxt;
    }
    if (!items.length) {
      grid.innerHTML = '<div class="cat-empty">图鉴里没有「' + esc(catQuery || '这个筛选') + '」。<br>' +
        '<span>可能是 OCR 漏了、或这件还没录进图鉴。</span><br>' +
        '<button class="mini-btn" id="catAddMissing" type="button">把它加入清单</button></div>';
      var addBtn = $('#catAddMissing');
      if (addBtn) addBtn.addEventListener('click', function () {
        var nm = catQuery.trim();
        if (!nm) return;
        if (state.weapons.some(function (w) { return w.name === nm; })) { toast('清单里已经有这件'); return; }
        state.weapons.unshift({ id: uid(), name: nm, category: '未分类', mr: 0, status: '想要', note: '图鉴补录', updatedAt: Date.now() });
        save(); renderWeapons(); renderStats(); renderCatalog(); renderSuggest();
        toast('已加入清单');
      });
      return;
    }
    grid.innerHTML = items.slice(0, 4000).map(function (it) {
      var cls = it.status === '已掌握' ? 'ok' : it.status === '已制造' ? 'build' : 'want';
      return '<div class="cat-card" data-name="' + esc(it.name) + '">' +
        '<div class="cat-name">' + esc(it.name) + '</div>' +
        (it.en ? '<div class="cat-en">' + esc(it.en) + '</div>' : '') +
        '<div class="cat-meta"><span class="badge ' + cls + '">' + it.status + '</span>' +
        (it.type && it.type !== '未分类' ? '<span class="badge">' + esc(it.type) + '</span>' : '') +
        '</div></div>';
    }).join('');
  }

  function showCatDetail(name) {
    var box = $('#catDetail');
    if (!box) return;
    var it = null;
    catalogList().forEach(function (x) { if (x.name === name) it = x; });
    if (!it) return;
    var cls = it.status === '已掌握' ? 'ok' : it.status === '已制造' ? 'build' : 'want';
    box.hidden = false;
    box.innerHTML = '<h3>' + esc(it.name) + ' <span class="badge ' + cls + '">' + it.status + '</span></h3>' +
      '<div class="cat-detail-row">类型：<b>' + esc(it.type || '未分类') + (it.sub ? ' · ' + esc(it.sub) : '') + '</b></div>' +
      (it.en ? '<div class="cat-detail-row">英文名：<b>' + esc(it.en) + '</b></div>' : '') +
      (it.where ? '<div class="cat-detail-row">获取：<b>' + esc(it.where) + (it.mission ? ' · ' + esc(it.mission) : '') + '</b></div>' : '') +
      (it.mats ? '<div class="cat-detail-row">材料：<b>' + esc(it.mats) + '</b></div>' : '') +
      (it.note ? '<div class="cat-detail-row">备注：' + esc(it.note) + '</div>' : '') +
      (!it.where && !it.mats ? '<div class="cat-detail-row">这件还没录获取途径，告诉我名字我可以补进图鉴数据。</div>' : '') +
      '<div class="cat-detail-row" style="margin-top:10px">手动修正状态：</div>' +
      '<div class="btn-row">' +
      '<button class="mini-btn" data-cat-set="已掌握" data-name="' + esc(it.name) + '" data-en="' + esc(it.en || '') + '" type="button">已掌握（水满）</button>' +
      '<button class="mini-btn" data-cat-set="已制造" data-name="' + esc(it.name) + '" data-en="' + esc(it.en || '') + '" type="button">已拥有（没水满）</button>' +
      '<button class="mini-btn" data-cat-set="想要" data-name="' + esc(it.name) + '" data-en="' + esc(it.en || '') + '" type="button">未掌握 / 想要</button>' +
      (it.owned ? '<button class="mini-btn danger" data-cat-set="remove" data-name="' + esc(it.name) + '" type="button">从清单移除</button>' : '') +
      '</div>';
  }

  /* 图鉴里手动改状态：写回武器清单（未掌握 = 想要） */
  function setCatalogStatus(name, en, act) {
    var map = { '已掌握': '已水', '已制造': '在造', '想要': '想要' };
    var w = null;
    for (var i = 0; i < state.weapons.length; i++) {
      if (state.weapons[i].name === name) { w = state.weapons[i]; break; }
    }
    if (!w && en) {
      var k = normEn(en);
      for (var j = 0; j < state.weapons.length; j++) {
        if (state.weapons[j].en && normEn(state.weapons[j].en) === k) { w = state.weapons[j]; break; }
      }
    }
    if (act === 'remove') {
      if (!w) { toast('这件本来就不在清单里'); return; }
      state.weapons = state.weapons.filter(function (x) { return x !== w; });
      save(); renderWeapons(); renderStats(); renderCatalog(); renderSuggest();
      showCatDetail(name);
      toast('已从清单移除');
      return;
    }
    var st = map[act];
    if (!st) return;
    if (w) {
      w.status = st;
      w.updatedAt = Date.now();
    } else {
      state.weapons.unshift({
        id: uid(), name: name, en: en || '', category: '未分类', mr: 0,
        status: st, note: '图鉴手动', updatedAt: Date.now()
      });
    }
    save(); renderWeapons(); renderStats(); renderCatalog(); renderSuggest();
    showCatDetail(name);
    toast('已标记为「' + act + '」');
  }

  /* 模块化装备（增幅器/天工/组件枪/滑板），数据来自 window.WF_MODULAR */
  function renderModular() {
    var box = $('#catModular');
    if (!box) return;
    var M = window.WF_MODULAR;
    if (!M || !Array.isArray(M.groups)) {
      box.innerHTML = '<h2>模块化装备</h2><p class="hint">还没有 WF_MODULAR 数据（等待 Mac 端生成 data/modular.js）。</p>';
      box.hidden = false;
      return;
    }
    var total = 0;
    var html = '<h2>模块化装备</h2><p class="hint">增幅器 / 天工造武 / 组件枪 / 滑板。数据由 Mac 端维护' +
      (M.source ? ' · ' + esc(M.source) : '') + (M.version ? ' · v' + esc(String(M.version)) : '') + '</p>';
    M.groups.forEach(function (g) {
      var items = g.items || [];
      total += items.length;
      html += '<div class="farm-group"><h3>' + esc(g.name) + ' <span class="badge">' + items.length + ' 项</span></h3>' +
        '<p class="farm-note">' + esc(g.desc || '') + '</p>';
      if (!items.length) {
        html += '<p class="hint">待补数据，槽位：' + esc((g.slots || []).join(' / ')) + '</p>';
      } else {
        var bySlot = {};
        items.forEach(function (it) { (bySlot[it.slot] = bySlot[it.slot] || []).push(it); });
        (g.slots || Object.keys(bySlot)).forEach(function (slot) {
          var arr = bySlot[slot] || [];
          html += '<p class="farm-note" style="margin-top:10px">' + esc(slot) + '（' + arr.length + '）</p>';
          if (!arr.length) {
            html += '<p class="hint">待补</p>';
            return;
          }
          html += '<div class="cat-grid">';
          arr.forEach(function (it) {
            html += '<div class="cat-card"><div class="cat-name">' + esc(it.name) + '</div>' +
              (it.en ? '<div class="cat-en">' + esc(it.en) + '</div>' : '') +
              (it.where ? '<div class="farm-sub">' + esc(it.where) + '</div>' : '') +
              (it.mats ? '<div class="farm-sub">材料：' + esc(it.mats) + '</div>' : '') +
              '</div>';
          });
          html += '</div>';
        });
      }
      html += '</div>';
    });
    box.innerHTML = html;
    box.hidden = false;
  }

  /* 掌握进度条：分母来自 WF_PROGRESS（游戏内总数），分子按清单统计 */
  function renderProgress() {
    var box = $('#progressCard');
    if (!box) return;
    var P = window.WF_PROGRESS;
    if (!P || !Array.isArray(P.rows)) { box.hidden = true; return; }

    var idx = catalogIndex();
    var rows = P.rows;
    var counts = rows.map(function () { return 0; });

    state.weapons.forEach(function (w) {
      if (w.status !== '已水') return;
      var e = findCatalogFor(w, idx);
      var t = e ? e.type : (w.category || '未分类');
      var s = e ? (e.sub || '') : '';
      if (t === '空战') t = '载具';
      rows.forEach(function (r, i) {
        var m = r.match || {};
        if (m.type && t !== m.type) return;
        if (m.sub && s !== m.sub) return;
        if (m.subIn && m.subIn.indexOf(s) < 0) return;
        counts[i]++;
      });
    });

    var doneAll = 0, totalAll = 0, html = '';
    rows.forEach(function (r, i) {
      var done = Math.min(counts[i], r.total);
      doneAll += done;
      totalAll += r.total;
      var pct = r.total ? Math.round(done / r.total * 100) : 0;
      html += '<div class="prog-row">' +
        '<div class="prog-top"><span>' + esc(r.label) + '</span><span>' + done + ' / ' + r.total + ' · ' + pct + '%</span></div>' +
        '<div class="prog-bar"><i style="width:' + pct + '%"></i></div>' +
        '</div>';
    });
    var tp = totalAll ? Math.round(doneAll / totalAll * 100) : 0;
    box.innerHTML = '<h2>掌握进度</h2>' +
      '<div class="prog-head">总计 ' + doneAll + ' / ' + totalAll + ' · ' + tp + '%　<span style="color:var(--muted);font-weight:400">（分母为游戏内总数，分子按你的清单统计）</span></div>' +
      html;
    box.hidden = false;
  }

  function renderSuggest() {
    var el = $('#suggest');
    if (!el) return;
    var tips = [];
    var low = state.materials.filter(function (m) { return m.low && m.qty < m.low; });
    if (low.length) tips.push('<div class="sg"><b>材料缺口</b>：' + esc(low.map(function (m) { return m.name; }).join('、')) + ' 已低于警戒线，先去刷。</div>');
    var want = state.weapons.filter(function (w) { return w.status === '想要'; });
    if (want.length) tips.push('<div class="sg"><b>想拿的武器</b>：' + esc(want.map(function (w) { return w.name; }).join('、')) + '。先确认段位够不够，不够就继续水段位。</div>');
    if (state.profile.mr < 8) tips.push('<div class="sg"><b>段位</b>：MR' + state.profile.mr + ' 偏低，很多圣装武器要 8 段以上，优先多换武器水经验。</div>');
    if (!state.weapons.some(function (w) { return w.status === '已水'; })) tips.push('<div class="sg"><b>起步</b>：去「武器」页把已经水满的记上，之后才能判断你缺什么。</div>');
    if (!state.materials.length) tips.push('<div class="sg"><b>起步</b>：去「材料」页记 3~5 种常用材料（电池、神经元、控制模块…）。</div>');
    if (!tips.length) tips.push('<div class="sg">目前没有明显缺口，继续按计划推图就行。</div>');
    el.innerHTML = tips.join('');
    renderFarm();
    renderProgress();
  }

  /* ---------------- 设置 / 备份 ---------------- */

  function syncSettingsInputs() {
    var mr = $('#setMr'), server = $('#setServer'), base = $('#setApiBase'), key = $('#setApiKey'), model = $('#setModel');
    if (mr) mr.value = state.profile.mr;
    if (server) server.value = state.profile.server;
    if (base) base.value = state.settings.apiBase;
    if (key) key.value = state.settings.apiKey;
    if (model) model.value = state.settings.model;
    var gistEl = $('#setGistId');
    if (gistEl) gistEl.value = state.sync.gistId || '';
    var autoEl = $('#setSyncAuto');
    if (autoEl) autoEl.checked = state.sync.auto !== false;
  }

  function bindSettings() {
    var mr = $('#setMr'), server = $('#setServer'), base = $('#setApiBase'), key = $('#setApiKey'), model = $('#setModel');
    syncSettingsInputs();
    if (mr) {
      mr.addEventListener('change', function () {
        state.profile.mr = Math.max(0, Math.min(40, Number(mr.value) || 0));
        save(); renderStats(); renderSuggest();
      });
    }
    if (server) {
      server.value = state.profile.server;
      server.addEventListener('change', function () { state.profile.server = server.value; save(); renderStats(); });
    }
    if (base) {
      base.value = state.settings.apiBase;
      base.addEventListener('change', function () { state.settings.apiBase = base.value.trim(); save(); });
    }
    if (key) {
      key.value = state.settings.apiKey;
      key.addEventListener('change', function () { state.settings.apiKey = key.value.trim(); save(); });
    }
    if (model) {
      model.value = state.settings.model;
      model.addEventListener('change', function () { state.settings.model = model.value.trim(); save(); });
    }

    var st = $('#setSyncToken'), sg = $('#setGistId'), sa = $('#setSyncAuto');
    if (st) st.addEventListener('change', function () {
      setToken(st.value.trim());
      toast(st.value.trim() ? 'Token 已保存到本机' : '已清除 Token');
    });
    if (sg) sg.addEventListener('change', function () { state.sync.gistId = sg.value.trim(); saveLocal(); });
    if (sa) sa.addEventListener('change', function () { state.sync.auto = sa.checked; saveLocal(); });
  }

  function exportJSON() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'warframe-companion-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    toast('已导出');
  }

  function importJSON(obj) {
    var base = clone(DEFAULT_STATE);
    if (obj && typeof obj === 'object') {
      if (obj.profile) Object.assign(base.profile, obj.profile);
      if (obj.settings) Object.assign(base.settings, obj.settings);
      ['weapons', 'materials', 'goals', 'chat'].forEach(function (k) {
        if (Array.isArray(obj[k])) base[k] = obj[k];
      });
    }
    state = base;
    save();
    renderAll();
    syncSettingsInputs();
    aiToggle.checked = !!state.settings.useAI;
  }

  /* ---------------- 云同步（GitHub Gist） ---------------- */

  var TOKEN_KEY = 'wf_companion_token';
  var GIST_FILE = 'warframe-companion.json';
  var syncTimer = null;
  var syncing = false;

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setToken(t) {
    try { if (t) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); }
    catch (e) { /* ignore */ }
  }

  function setSyncStatus(text, cls) {
    var el = $('#syncStatus');
    if (!el) return;
    el.textContent = text;
    el.className = 'hint' + (cls ? ' ' + cls : '');
  }

  function syncPayload() {
    var copy = JSON.parse(JSON.stringify(state));
    delete copy.sync;
    copy.chat = (copy.chat || []).slice(-100).map(function (m) {
      var x = { role: m.role, content: m.content, ts: m.ts };
      if (m.image) x.imageDropped = true;
      return x;
    });
    return copy;
  }

  async function ghApi(path, opts) {
    var token = getToken();
    if (!token) throw new Error('还没填 GitHub Token');
    var res = await fetch('https://api.github.com' + path, Object.assign({
      headers: {
        'Authorization': 'Bearer ' + token,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      }
    }, opts || {}));
    if (!res.ok) {
      var txt = await res.text().catch(function () { return ''; });
      throw new Error('GitHub ' + res.status + '：' + txt.replace(/\s+/g, ' ').slice(0, 140));
    }
    return res.json();
  }

  async function pushCloud() {
    if (syncing) return;
    syncing = true;
    try {
      state.meta.updatedAt = Date.now();
      saveLocal();
      var body = { description: 'warframe companion data', files: {} };
      body.files[GIST_FILE] = { content: JSON.stringify(syncPayload(), null, 1) };
      var gist;
      if (state.sync.gistId) {
        gist = await ghApi('/gists/' + state.sync.gistId, { method: 'PATCH', body: JSON.stringify(body) });
      } else {
        body.public = false;
        gist = await ghApi('/gists', { method: 'POST', body: JSON.stringify(body) });
        state.sync.gistId = gist.id;
        saveLocal();
        syncSettingsInputs();
      }
      setSyncStatus('已上传 ' + new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }));
      return gist;
    } finally {
      syncing = false;
    }
  }

  async function pullCloud(force) {
    if (!state.sync.gistId) throw new Error('还没有 Gist ID：先点「上传到云端」创建一次');
    var gist = await ghApi('/gists/' + state.sync.gistId);
    var file = gist.files && gist.files[GIST_FILE];
    if (!file) throw new Error('这个 Gist 里没有 ' + GIST_FILE);
    var content = file.content;
    if (file.truncated && file.raw_url) {
      var r = await fetch(file.raw_url);
      content = await r.text();
    }
    var remote = JSON.parse(content);
    var remoteAt = (remote.meta && remote.meta.updatedAt) || 0;
    var localAt = state.meta.updatedAt || 0;
    if (!force && remoteAt <= localAt) {
      setSyncStatus('云端不比自己新，跳过拉取');
      return false;
    }
    var keepSync = state.sync;
    var next = normalizeState(remote);
    next.sync = keepSync;
    state = next;
    saveLocal();
    renderAll();
    syncSettingsInputs();
    if (aiToggle) aiToggle.checked = !!state.settings.useAI;
    setSyncStatus('已拉取云端数据（' + new Date(remoteAt || Date.now()).toLocaleString('zh-CN') + '）');
    return true;
  }

  function schedulePush() {
    if (!state.sync.auto) return;
    if (!getToken() || !state.sync.gistId) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () {
      pushCloud().catch(function (e) { setSyncStatus('自动上传失败：' + e.message, 'danger'); });
    }, 4000);
  }

  function quickSync() {
    if (!getToken() || !state.sync.gistId) {
      switchTab('settings');
      toast('先去「设置 → 云同步」填 GitHub Token');
      return;
    }
    var btn = $('#btnQuickSync');
    if (btn) { btn.disabled = true; btn.classList.add('busy'); }
    setSyncStatus('同步中…');
    pullCloud().then(function (pulled) {
      if (pulled) { toast('已拉取云端更新'); return null; }
      return pushCloud().then(function () { toast('已上传到云端'); });
    }).catch(function (e) {
      toast('同步失败：' + e.message);
      setSyncStatus('同步失败：' + e.message, 'danger');
    })['finally'](function () {
      if (btn) { btn.disabled = false; btn.classList.remove('busy'); }
    });
  }

  function initSync() {
    var tokenEl = $('#setSyncToken');
    if (tokenEl) tokenEl.value = getToken();
    var gistEl = $('#setGistId');
    if (gistEl) gistEl.value = state.sync.gistId || '';
    var autoEl = $('#setSyncAuto');
    if (autoEl) autoEl.checked = state.sync.auto !== false;

    if (getToken() && state.sync.gistId && state.sync.auto) {
      setSyncStatus('正在拉取云端…');
      pullCloud().catch(function (e) { setSyncStatus('拉取失败：' + e.message, 'danger'); });
    } else if (getToken() && state.sync.gistId) {
      setSyncStatus('已配置，可手动上传 / 拉取');
    } else {
      setSyncStatus('未开启云同步');
    }
  }

  function showFileHint() {
    if (document.getElementById('fileHint')) return;
    var d = document.createElement('div');
    d.id = 'fileHint';
    d.className = 'file-hint';
    d.innerHTML = '<div class="file-hint-box">' +
      '<h2>请用「启动助手」打开</h2>' +
      '<p>直接打开 <code>index.html</code> 时，浏览器读不到本地数据。</p>' +
      '<ol><li>回到 <b>星际战甲</b> 文件夹</li>' +
      '<li>双击 <b>启动助手</b>（或桌面快捷方式）</li>' +
      '<li>会自动打开 <code>http://127.0.0.1:8787/</code></li></ol>' +
      '<button type="button" id="fileHintRetry">已启动，重新检测</button>' +
      '</div>';
    document.body.appendChild(d);
    var btn = document.getElementById('fileHintRetry');
    if (btn) btn.addEventListener('click', function () { location.reload(); });
  }

  function handleFileProtocol() {
    if (location.protocol !== 'file:') return;
    fetch('http://127.0.0.1:8787/api/ping', { cache: 'no-store' })
      .then(function (r) {
        if (r.ok) location.replace('http://127.0.0.1:8787/');
        else showFileHint();
      })
      .catch(showFileHint);
  }

  /* ---------------- 本地文件存储（配合本地 server.js） ---------------- */

  var localMode = false;
  var localSaveTimer = null;

  function setStoreBadge(on) {
    var el = $('#storeBadge');
    if (el) el.hidden = !on;
  }

  async function initLocalStore() {
    try {
      var res = await fetch('api/ping', { cache: 'no-store' });
      if (!res.ok) return;
      localMode = true;
      setStoreBadge(true);
      var localCard = $('#localCard');
      if (localCard) localCard.hidden = false;
      var r2 = await fetch('api/data', { cache: 'no-store' });
      if (r2.ok) {
        var data = await r2.json();
        var at = (data && data.meta && data.meta.updatedAt) || 0;
        if (at > (state.meta.updatedAt || 0)) {
          var keepSync = state.sync;
          state = normalizeState(data);
          state.sync = keepSync;
          saveLocal();
          renderAll();
          syncSettingsInputs();
          if (aiToggle) aiToggle.checked = !!state.settings.useAI;
        }
      } else {
        pushLocalData();
      }
      setSyncStatus('本地模式：数据保存在 data.json（云端同步可继续用）');
    } catch (e) { /* 线上模式 */ }
  }

  function pushLocalData() {
    if (!localMode) return;
    clearTimeout(localSaveTimer);
    localSaveTimer = setTimeout(function () {
      fetch('api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state)
      }).catch(function () { /* 忽略写入失败 */ });
    }, 800);
  }

  /* ---------------- 渲染全部 ---------------- */
  /* 旧分类迁移：空战→载具、守护/守护武器→机器、库狛/库娃→同伴、恐鸟/猎犬→机器 */
  function migrateCategories() {
    var idx = catalogIndex();
    var changed = 0;
    state.weapons.forEach(function (w) {
      var e = findCatalogFor(w, idx);
      var t = e ? e.type : (w.category || '未分类');
      var sub = e ? (e.sub || '') : '';
      var nt = gameType(t, sub);
      if (nt && nt !== w.category) { w.category = nt; changed++; }
    });
    if (changed) saveLocal();
    return changed;
  }

  function renderAll() {
    migrateCategories();
    syncEnglishNames();
    syncCategoriesFromCatalog();
    renderStats();
    renderChat();
    renderWeapons();
    renderMaterials();
    renderGoals();
    renderFarm();
    renderCatalog();
    renderSuggest();
  }

  /* ---------------- 事件绑定 ---------------- */

  function bindEvents() {
    $$('#tabs .tab').forEach(function (btn) {
      btn.addEventListener('click', function () { switchTab(btn.dataset.tab); });
    });

    chatForm.addEventListener('submit', function (e) { e.preventDefault(); send(); });

    /* 图片：选择 / 拖拽 / 粘贴 */
    $('#btnImage').addEventListener('click', function () { $('#fileImage').click(); });
    $('#fileImage').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) handleImageFile(f);
      e.target.value = '';
    });
    $('#btnImgClear').addEventListener('click', function () {
      pendingImage = null;
      renderImagePreview();
    });
    $('#btnOcr').addEventListener('click', ocrPendingImage);

    var chatTab = $('#tab-chat');
    ['dragenter', 'dragover'].forEach(function (ev) {
      chatTab.addEventListener(ev, function (e) {
        e.preventDefault();
        chatLog.classList.add('dragover');
      });
    });
    ['dragleave', 'dragend'].forEach(function (ev) {
      chatTab.addEventListener(ev, function () { chatLog.classList.remove('dragover'); });
    });
    chatTab.addEventListener('drop', function (e) {
      e.preventDefault();
      chatLog.classList.remove('dragover');
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) handleImageFile(f);
    });

    document.addEventListener('paste', function (e) {
      if (!chatTab.classList.contains('active')) return;
      var items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (var i = 0; i < items.length; i++) {
        if (items[i].type && items[i].type.indexOf('image') === 0) {
          var f = items[i].getAsFile();
          if (f) { e.preventDefault(); handleImageFile(f); }
          break;
        }
      }
    });

    /* 截图导入武器 */
    $('#btnImportShot').addEventListener('click', function () { $('#fileImportShot').click(); });
    $('#fileImportShot').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (f) importFromScreenshot(f);
      e.target.value = '';
    });
    chatInput.addEventListener('input', autoGrow);
    chatInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); }
    });

    aiToggle.checked = !!state.settings.useAI;
    aiToggle.addEventListener('change', function () {
      state.settings.useAI = aiToggle.checked;
      save();
      toast(aiToggle.checked ? '已切到 AI 模式' : '已切到内置知识库');
    });

    $$('#chips .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        chatInput.value = c.textContent.trim();
        autoGrow();
        chatInput.focus();
      });
    });

    $('#btnQuickSync').addEventListener('click', quickSync);

    $('#btnSummary').addEventListener('click', function () {      pushMsg('user', '总结一下我的进度');
      var report = '**进度总结**\n\n' + memorySummary() +
        '\n\n**建议**\n- 低于警戒线的材料优先补\n- 段位不够就继续换武器水\n- 缺什么再针对性去刷，别提前囤';
      pushMsg('bot', report);
      switchTab('chat');
    });

    /* 武器 */
    $('#weaponForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var name = String(fd.get('name') || '').trim();
      if (!name) return;
      state.weapons.unshift({
        id: uid(),
        name: name,
        category: String(fd.get('category') || '主武器'),
        mr: Number(fd.get('mr') || 0),
        status: String(fd.get('status') || '想要'),
        note: String(fd.get('note') || '').trim(),
        updatedAt: Date.now()
      });
      save();
      e.target.reset();
      renderWeapons(); renderStats(); renderSuggest();
      toast('已添加');
    });

    $('#weaponList').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-act]');
      if (!btn) return;
      var li = btn.closest('li[data-id]');
      if (!li) return;
      var w = state.weapons.filter(function (x) { return x.id === li.dataset.id; })[0];
      if (!w) return;
      if (btn.dataset.act === 'del') {
        state.weapons = state.weapons.filter(function (x) { return x.id !== li.dataset.id; });
      } else {
        var order = ['想要', '在造', '已水', '已卖'];
        w.status = order[(order.indexOf(w.status) + 1) % order.length];
        w.updatedAt = Date.now();
      }
      save(); renderWeapons(); renderStats(); renderSuggest();
    });

    $('#weaponFilters').addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      weaponFilter = b.dataset.filter;
      $$('#weaponFilters .seg-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderWeapons();
    });

    $('#weaponCatFilters').addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      weaponCat = b.dataset.cat;
      $$('#weaponCatFilters .seg-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderWeapons();
    });

    $('#weaponList').addEventListener('change', function (e) {
      var sel = e.target.closest('select[data-act="cat"]');
      if (!sel) return;
      var li = sel.closest('li[data-id]');
      if (!li) return;
      var w = state.weapons.filter(function (x) { return x.id === li.dataset.id; })[0];
      if (!w) return;
      w.category = sel.value;
      w.updatedAt = Date.now();
      save(); renderStats();
    });

    $('#btnClassify').addEventListener('click', classifyAI);

    /* 材料 */
    $('#materialForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var name = String(fd.get('name') || '').trim();
      if (!name) return;
      var qty = Math.max(0, Number(fd.get('qty')) || 0);
      var low = Math.max(0, Number(fd.get('low')) || 0);
      var exist = state.materials.filter(function (m) { return m.name === name; })[0];
      if (exist) { exist.qty = qty; exist.low = low; exist.updatedAt = Date.now(); }
      else state.materials.push({ id: uid(), name: name, qty: qty, low: low, updatedAt: Date.now() });
      save();
      e.target.reset();
      renderMaterials(); renderStats(); renderSuggest();
      toast('已保存');
    });

    $('#materialList').addEventListener('change', function (e) {
      var inp = e.target.closest('input[data-act="qty"]');
      if (!inp) return;
      var li = inp.closest('li[data-id]');
      var m = state.materials.filter(function (x) { return x.id === li.dataset.id; })[0];
      if (!m) return;
      m.qty = Math.max(0, Number(inp.value) || 0);
      m.updatedAt = Date.now();
      save(); renderMaterials(); renderStats(); renderSuggest();
    });

    $('#materialList').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-act="del"]');
      if (!btn) return;
      var li = btn.closest('li[data-id]');
      state.materials = state.materials.filter(function (x) { return x.id !== li.dataset.id; });
      save(); renderMaterials(); renderStats(); renderSuggest();
    });

    $('#btnLowOnly').addEventListener('click', function () {
      lowOnly = !lowOnly;
      this.classList.toggle('active', lowOnly);
      this.textContent = lowOnly ? '显示全部' : '只看缺的';
      renderMaterials();
    });

    /* 计划 */
    $('#goalForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(e.target);
      var text = String(fd.get('text') || '').trim();
      if (!text) return;
      state.goals.push({ id: uid(), text: text, done: false });
      save();
      e.target.reset();
      renderGoals(); renderSuggest();
      toast('已添加');
    });

    $('#goalList').addEventListener('change', function (e) {
      var cb = e.target.closest('input[data-act="toggle"]');
      if (!cb) return;
      var li = cb.closest('li[data-id]');
      var g = state.goals.filter(function (x) { return x.id === li.dataset.id; })[0];
      if (!g) return;
      g.done = cb.checked;
      save(); renderGoals(); renderSuggest();
    });

    $('#goalList').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-act="del"]');
      if (!btn) return;
      var li = btn.closest('li[data-id]');
      state.goals = state.goals.filter(function (x) { return x.id !== li.dataset.id; });
      save(); renderGoals(); renderSuggest();
    });

    var farmToggle = $('#farmToggle');
    if (farmToggle) farmToggle.addEventListener('click', function () {
      farmHide = !farmHide;
      farmToggle.textContent = farmHide ? '显示已掌握' : '只看没掌握';
      renderFarm();
    });

    var farmBox = $('#farmList');
    if (farmBox) farmBox.addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-add]');
      if (!btn) return;
      var name = btn.getAttribute('data-add');
      if (state.weapons.some(function (w) { return w.name === name; })) {
        toast('清单里已经有「' + name + '」');
        return;
      }
      state.weapons.unshift({
        id: uid(), name: name, category: btn.getAttribute('data-cat') || '未分类',
        mr: 0, status: '想要', note: '速成推荐', updatedAt: Date.now()
      });
      save(); renderWeapons(); renderStats(); renderSuggest(); renderFarm();
      toast('已加入清单');
    });

    /* 图鉴 */
    var catSearchEl = $('#catSearch');
    if (catSearchEl) catSearchEl.addEventListener('input', function () { catQuery = catSearchEl.value; renderCatalog(); });
    $('#catTypeFilters').addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      catType = b.dataset.type;
      $$('#catTypeFilters .seg-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderCatalog();
    });
    $('#catStatusFilters').addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      catStatus = b.dataset.status;
      $$('#catStatusFilters .seg-btn').forEach(function (x) { x.classList.toggle('active', x === b); });
      renderCatalog();
    });
    $('#catSubFilters').addEventListener('click', function (e) {
      var b = e.target.closest('.seg-btn');
      if (!b) return;
      catSub = b.dataset.sub;
      renderCatalog();
    });
    var bm = $('#btnModular');
    if (bm) bm.addEventListener('click', function () {
      var box = $('#catModular');
      if (!box) return;
      if (!box.hidden) { box.hidden = true; return; }
      renderModular();
      box.scrollIntoView({ block: 'nearest' });
    });

    $('#catGrid').addEventListener('click', function (e) {
      var card = e.target.closest('.cat-card');
      if (card) showCatDetail(card.dataset.name);
    });
    $('#catDetail').addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat-set]');
      if (!b) return;
      setCatalogStatus(b.dataset.name, b.dataset.en || '', b.dataset.catSet);
    });

    /* 设置 / 备份 */
    $('#btnExport').addEventListener('click', exportJSON);

    $('#btnPasteImport').addEventListener('click', async function () {
      var text = '';
      try {
        if (navigator.clipboard && navigator.clipboard.readText) text = await navigator.clipboard.readText();
      } catch (e) { /* 需要用户授权，退回手动粘贴 */ }
      if (!text) text = window.prompt('把之前「复制到剪贴板」得到的 JSON 粘贴进来：') || '';
      if (!text) return;
      try { importJSON(JSON.parse(text)); toast('已导入'); }
      catch (e) { toast('导入失败：不是有效 JSON'); }
    });

    var quitBtn = $('#btnQuitLocal');
    if (quitBtn) quitBtn.addEventListener('click', function () {
      if (!window.confirm('停止本地服务？数据已经保存，下次双击「启动助手」即可再开。')) return;
      fetch('api/quit', { method: 'POST' }).catch(function () {});
      setTimeout(function () {
        document.body.innerHTML = '<div class="file-hint"><div class="file-hint-box">' +
          '<h2>本地服务已停止</h2><p>数据已保存在 <code>data.json</code>，下次双击「启动助手」重新打开。</p></div></div>';
      }, 500);
    });

    $('#btnSyncUp').addEventListener('click', function () {
      setSyncStatus('上传中…');
      pushCloud().then(function () { toast('已上传到云端'); })
        .catch(function (e) { setSyncStatus('上传失败：' + e.message, 'danger'); });
    });

    $('#btnSyncDown').addEventListener('click', function () {
      setSyncStatus('拉取中…');
      pullCloud(true).then(function (ok) { toast(ok ? '已拉取云端数据' : '无需拉取'); })
        .catch(function (e) { setSyncStatus('拉取失败：' + e.message, 'danger'); });
    });

    $('#btnSyncOff').addEventListener('click', function () {
      if (!window.confirm('断开云同步？本机数据保留，Token 会从这台设备删除。')) return;
      setToken('');
      state.sync.gistId = '';
      saveLocal();
      syncSettingsInputs();
      var t = $('#setSyncToken');
      if (t) t.value = '';
      setSyncStatus('已断开云同步');
    });

    $('#btnCopy').addEventListener('click', function () {
      var text = JSON.stringify(state);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast('已复制到剪贴板'); }, function () { toast('复制失败'); });
      } else {
        toast('当前浏览器不支持剪贴板');
      }
    });

    $('#fileImport').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try { importJSON(JSON.parse(reader.result)); toast('已导入'); }
        catch (err) { toast('导入失败：不是有效 JSON'); }
      };
      reader.readAsText(f);
      e.target.value = '';
    });

    $('#btnReset').addEventListener('click', function () {
      var cloud = getToken() && state.sync.gistId;
      var msg = cloud
        ? '确定清空所有记录？\n\n注意：已开启云同步，清空后会自动把空数据上传，云端也会被覆盖。'
        : '确定清空所有记录？（建议先导出备份）';
      if (!window.confirm(msg)) return;
      var keepSync = state.sync;
      state = clone(DEFAULT_STATE);
      state.sync = keepSync;
      try { localStorage.removeItem(STORE_KEY); } catch (e) { /* ignore */ }
      save();
      ensureWelcome();
      renderAll();
      syncSettingsInputs();
      aiToggle.checked = false;
      toast('已清空');
    });
  }

  /* ---------------- 启动 ---------------- */

  function init() {
    handleFileProtocol();
    if (!window.WF_KNOWLEDGE) {
      console.warn('knowledge.js 未加载，内置知识库为空');
      window.WF_KNOWLEDGE = [];
    }
    ensureWelcome();
    bindSettings();
    bindEvents();
    initRiven();
    renderAll();
    initSync();
    initLocalStore();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
