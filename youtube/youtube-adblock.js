// Quantumult X 网页版 YouTube 去广告脚本（JSON 接口 + 首屏 HTML）
// 仓库：https://github.com/inanepolo/QuantumultX
// 适用域名：www.youtube.com 的 /youtubei/v1/* JSON 响应与 /watch 等页面 HTML

var AD_KEYS = ["adPlacements", "adSlots", "playerAds", "adBreakHeartbeatParams", "adBreakParams", "importantAdBreakParams"];

// 递归删除对象中的广告键
function cleanJson(o) {
  if (Array.isArray(o)) {
    for (var i = 0; i < o.length; i++) cleanJson(o[i]);
    return o;
  }
  if (o && typeof o === "object") {
    for (var k in o) {
      if (o.hasOwnProperty(k) && AD_KEYS.indexOf(k) >= 0) { delete o[k]; continue; }
      cleanJson(o[k]);
    }
  }
  return o;
}

// 在 HTML 文本中把 "key": <值> 替换为 "key": []（括号配平扫描，处理嵌套与字符串）
function scrubHtmlKey(text, key) {
  var needle = '"' + key + '":';
  var idx = 0;
  var out = text;
  while (true) {
    idx = out.indexOf(needle, idx);
    if (idx < 0) break;
    var i = idx + needle.length;
    while (i < out.length && (out[i] === " " || out[i] === "\n" || out[i] === "\r" || out[i] === "\t")) i++;
    if (out[i] !== "[" && out[i] !== "{") { idx = i; continue; }
    var open = out[i];
    var close = open === "[" ? "]" : "}";
    var depth = 0;
    var inStr = false;
    var esc = false;
    for (; i < out.length; i++) {
      var c = out[i];
      if (inStr) {
        if (esc) { esc = false; }
        else if (c === "\\") { esc = true; }
        else if (c === '"') { inStr = false; }
        continue;
      }
      if (c === '"') { inStr = true; continue; }
      if (c === open) depth++;
      else if (c === close) { depth--; if (depth === 0) { i++; break; } }
    }
    out = out.slice(0, idx) + needle + "[]" + out.slice(i);
    idx = idx + needle.length + 2;
  }
  return out;
}

// 把 QX 的 body（string 或 ArrayBuffer）统一转成文本
function bodyToText(body) {
  if (typeof body === "string") return body;
  if (body instanceof ArrayBuffer || (body && body.byteLength !== undefined)) {
    var view = body instanceof ArrayBuffer ? new Uint8Array(body) : body;
    var s = "";
    for (var i = 0; i < view.length; i++) s += String.fromCharCode(view[i]);
    try { return decodeURIComponent(escape(s)); } catch (e) { return s; }
  }
  return null;
}

(function () {
  try {
    var url = $request.url || "";
    console.log("[qx-yt] exec " + url);
    var body = bodyToText($response.body);
    if (body === null) { $done({}); return; }

    if (/\/youtubei\/v1\//.test(url)) {
      var obj;
      try { obj = JSON.parse(body); } catch (e) { $done({}); return; }
      cleanJson(obj);
      $done({ body: JSON.stringify(obj) });
      return;
    }

    // 首屏 HTML（www.youtube.com/watch 等）
    if (/text\/html/.test(($response.headers && ($response.headers["Content-Type"] || $response.headers["content-type"])) || "")) {
      var text = body;
      for (var j = 0; j < AD_KEYS.length; j++) text = scrubHtmlKey(text, AD_KEYS[j]);
      if (text !== body) { $done({ body: text }); } else { $done({}); }
      return;
    }
    $done({});
  } catch (e) {
    console.log("[qx-yt] error: " + e);
    $done({});
  }
})();
