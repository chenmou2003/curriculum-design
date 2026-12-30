// 禾集前端 API 客户端：与 Rust 后端 /api/{path} 通信。
// 安卓 WebView 壳通过 HejiNative 桥转发 POST（拦截器拿不到请求体），浏览器端走标准 fetch。
const TOKEN_KEY = 'heji_token';

export function token() {
  return localStorage.getItem(TOKEN_KEY) || '';
}
export function setToken(value) {
  if (value) localStorage.setItem(TOKEN_KEY, value);
  else localStorage.removeItem(TOKEN_KEY);
}

// --- 安卓原生桥：window.HejiNative.fetch 回调 window.__hejiNativeResolve ---
let nativeSeq = 0;
const nativePending = new Map();
if (typeof window !== 'undefined') {
  window.__hejiNativeResolve = (id, res) => {
    const resolve = nativePending.get(id);
    if (resolve) { nativePending.delete(id); resolve(res); }
  };
}
function nativeRequest(path, method, data, headers) {
  return new Promise((resolve, reject) => {
    const id = 'n' + (++nativeSeq) + '_' + Date.now();
    nativePending.set(id, resolve);
    try {
      window.HejiNative.fetch(id, method, path,
        data == null ? '' : JSON.stringify(data), JSON.stringify(headers || {}));
    } catch (e) { nativePending.delete(id); reject(e); return; }
    setTimeout(() => {
      if (nativePending.has(id)) { nativePending.delete(id); reject(new Error('网络异常，请检查后端是否运行')); }
    }, 25000);
  });
}
function decodeBase64Text(b64) {
  const bin = atob(b64 || '');
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}

export async function api(path, data = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const t = token();
  if (t) headers.Authorization = t;
  // 安卓壳：经原生桥发 POST，返回 {status, contentType, bodyBase64}
  if (typeof window !== 'undefined' && window.HejiNative && window.HejiNative.fetch) {
    let raw;
    try {
      raw = await nativeRequest('/api/' + path, 'POST', data, headers);
    } catch (e) {
      throw new Error('网络异常，请检查后端是否运行');
    }
    let body;
    try {
      body = JSON.parse(decodeBase64Text(raw.bodyBase64));
    } catch {
      throw new Error('服务返回异常');
    }
    if (raw.status < 200 || raw.status >= 300) {
      if (raw.status === 401 && t && token() === t) setToken('');
      throw new Error(body.error || '请求失败');
    }
    return body;
  }
  let res;
  try {
    res = await fetch('/api/' + path, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });
  } catch (e) {
    throw new Error('网络异常，请检查后端是否运行');
  }
  let body;
  try {
    body = await res.json();
  } catch {
    throw new Error('服务返回异常');
  }
  if (!res.ok) {
    // 仅当 401 对应的仍是当前 token 时才清理，避免并发旧请求清掉刚登录的新 token
    if (res.status === 401 && t && token() === t) setToken('');
    throw new Error(body.error || '请求失败');
  }
  return body;
}

export const photoUrl = (id) => '/photo/' + id;
