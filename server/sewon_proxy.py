#!/usr/bin/env python3
"""세원(UbiPOS) 폰 앱 서버 — Tailscale 안에서만 열리는 중계 서버.

- 폰은 이 서버로 접속하고, 서버가 세원(www.ubipos.com)에 대신 요청한다.
- 세원 로그인은 폰에서 한 번 직접 한다. 로그인 쿠키는 서버에만 두고(폰에는 안 보냄),
  4분마다 세원에 살짝 요청해서 로그인이 풀리지 않게 유지한다.
- 세원의 로그아웃 요청은 막는다(화면을 닫거나 바꿀 때 세션이 끊기지 않게).
- 세원 매장코드·비밀번호는 저장하지 않는다.
"""
import http.client
import http.server
import json
import os
import re
import socketserver
import subprocess
import sys
import threading
import time
from http.cookies import SimpleCookie

UP_HOST = os.environ.get('SEWON_UP_HOST', 'www.ubipos.com')
UP_PORT = int(os.environ.get('SEWON_UP_PORT', '80'))
PORT = int(os.environ.get('SEWON_PORT', '8787'))
STATE = os.path.expanduser('~/.sewon_proxy_cookies.json')
KEEPALIVE_SEC = 240
APP_JS = 'https://raw.githubusercontent.com/sbg235235/sewon-bookmarks/main/phone-stock.js'

lock = threading.Lock()
jar = {}
status = {'login': None, 'checked': 0}


def load_jar():
    global jar
    try:
        with open(STATE) as f:
            jar = json.load(f)
    except Exception:
        jar = {}


def save_jar():
    try:
        tmp = STATE + '.tmp'
        with open(tmp, 'w') as f:
            json.dump(jar, f)
        os.chmod(tmp, 0o600)
        os.replace(tmp, STATE)
    except Exception as e:
        print('cookie save failed', e, flush=True)


def cookie_header():
    with lock:
        return '; '.join('%s=%s' % (k, v) for k, v in jar.items())


def take_cookies(headers):
    changed = False
    for name, val in headers:
        if name.lower() != 'set-cookie':
            continue
        c = SimpleCookie()
        try:
            c.load(val)
        except Exception:
            continue
        with lock:
            for k, m in c.items():
                exp = (m['expires'] or '') + (m['max-age'] or '')
                if m.value == '' or m['max-age'] == '0' or re.search(r'1970|Thu, 01', exp):
                    jar.pop(k, None)
                else:
                    jar[k] = m.value
                changed = True
    if changed:
        with lock:
            save_jar()


def upstream(method, path, body=None, headers=None, timeout=60):
    h = dict(headers or {})
    h['Host'] = UP_HOST
    h['Accept-Encoding'] = 'identity'
    ck = cookie_header()
    if ck:
        h['Cookie'] = ck
    conn = http.client.HTTPConnection(UP_HOST, UP_PORT, timeout=timeout)
    try:
        conn.request(method, path, body=body, headers=h)
        r = conn.getresponse()
        data = r.read()
        hdrs = r.getheaders()
        take_cookies(hdrs)
        return r.status, r.reason, hdrs, data
    finally:
        conn.close()


LOGOUT_MSG = '로그아웃 되었습니다'.encode('euc-kr')


def check_login():
    """세원 메인 화면을 받아 봐서 '로그아웃 되었습니다'가 없으면 로그인 상태"""
    try:
        st, _, _, data = upstream('GET', '/mulberry/ZZ_FRAME/Frame.asp', timeout=30)
        ok = st == 200 and LOGOUT_MSG not in data and re.search(rb'Login\.asp|loginpw', data, re.I) is None
    except Exception as e:
        print('keepalive error', e, flush=True)
        ok = None
    status['login'] = ok
    status['checked'] = time.time()
    return ok


def keepalive():
    while True:
        ok = check_login()
        print(time.strftime('%H:%M:%S'), 'keepalive', 'logged-in' if ok else ('error' if ok is None else 'LOGGED OUT'), flush=True)
        time.sleep(KEEPALIVE_SEC)


ABS = re.compile(rb'(?:https?:)?//www\.ubipos\.com', re.I)
LOGOUT = re.compile(r'log_?out', re.I)
DROP_REQ = {'host', 'cookie', 'accept-encoding', 'connection', 'keep-alive', 'proxy-connection', 'te', 'upgrade',
            'content-length', 'transfer-encoding'}
DROP_RES = {'server', 'date', 'set-cookie', 'content-length', 'transfer-encoding', 'connection', 'keep-alive', 'content-encoding',
            'strict-transport-security'}

APP_HTML = ('<!DOCTYPE html><html><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta name="apple-mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-title" content="세원">'
            '<title>세원</title></head><body style="font:16px -apple-system,sans-serif;padding:20px;color:#5b2c83">불러오는 중…'
            '<script>window.SEWON_PROXY=1;'
            'fetch("' + APP_JS + '?t="+Date.now(),{cache:"no-store"}).then(function(r){if(!r.ok)throw r.status;return r.text()})'
            '.then(function(c){(0,eval)(c)}).catch(function(e){document.body.textContent="불러오기 실패: "+e})'
            '</script></body></html>').encode('utf-8')


class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, fmt, *args):
        pass

    def send_bytes(self, code, data, ctype='text/html; charset=utf-8', extra=None):
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        for k, v in (extra or []):
            self.send_header(k, v)
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(data)

    def handle_any(self):
        path = self.path
        if path in ('/', '/app', '/app/'):
            if check_login() is False:
                # 세원 로그인이 안 돼 있으면 세원 로그인 화면으로
                return self.send_bytes(302, b'', extra=[('Location', '/mulberry/')])
            return self.send_bytes(200, APP_HTML)
        if path == '/status':
            ok = check_login()
            msg = {True: '세원 로그인 유지 중', False: '로그아웃 상태 — 폰에서 세원에 다시 로그인해 주세요', None: '세원에 연결이 안 돼요'}[ok]
            return self.send_bytes(200, ('<meta name="viewport" content="width=device-width"><p style="font:18px sans-serif">' + msg + '</p>').encode('utf-8'))
        if not path.startswith('/mulberry'):
            return self.send_bytes(404, b'not found', 'text/plain')
        if LOGOUT.search(path.split('?')[0]):
            # 세원 로그아웃 요청은 막음 (세션 유지)
            return self.send_bytes(200, b'<html><body></body></html>')
        n = int(self.headers.get('Content-Length') or 0)
        body = self.rfile.read(n) if n else None
        hdrs = {}
        for k, v in self.headers.items():
            if k.lower() in DROP_REQ:
                continue
            if k.lower() in ('referer', 'origin'):
                v = re.sub(r'^https?://[^/]+', 'http://' + UP_HOST, v)
            hdrs[k] = v
        try:
            st, reason, rh, data = upstream(self.command, path, body, hdrs)
        except Exception as e:
            return self.send_bytes(502, ('세원 연결 오류: %s' % e).encode('utf-8'), 'text/plain; charset=utf-8')
        ctype = ''
        out = []
        for k, v in rh:
            kl = k.lower()
            if kl in DROP_RES:
                continue
            if kl == 'content-type':
                ctype = v.lower()
                if 'html' in ctype and 'charset' not in ctype:
                    v = v + '; charset=euc-kr'
            if kl == 'location':
                v = re.sub(r'^https?://www\.ubipos\.com', '', v, flags=re.I)
            out.append((k, v))
        if not ctype or 'html' in ctype or 'javascript' in ctype or 'text' in ctype:
            data = ABS.sub(b'', data)
        self.send_response(st, reason)
        for k, v in out:
            self.send_header(k, v)
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(data)

    do_GET = do_POST = do_HEAD = handle_any


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def tailscale_ip():
    for _ in range(60):
        try:
            ip = subprocess.check_output(['tailscale', 'ip', '-4'], text=True, timeout=10).split()[0]
            if ip:
                return ip
        except Exception:
            pass
        time.sleep(5)
    return None


if __name__ == '__main__':
    ip = os.environ.get('SEWON_BIND') or tailscale_ip()
    if not ip:
        print('Tailscale IP를 못 찾았어요. tailscale up 을 먼저 해 주세요.', flush=True)
        sys.exit(1)
    load_jar()
    threading.Thread(target=keepalive, daemon=True).start()
    print('세원 폰 앱 서버: http://%s:%d' % (ip, PORT), flush=True)
    Server((ip, PORT), Handler).serve_forever()
