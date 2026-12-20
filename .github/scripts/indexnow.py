#!/usr/bin/env python3
"""Tell Bing (and other IndexNow search engines) which pages just changed.

Usage: python3 .github/scripts/indexnow.py <changed file> [<changed file> ...]
Only .html files are sent; index.html becomes the folder address.
IndexNow is free. The key below is public by design: the same key sits in
<key>.txt at the site root, which proves the site owns it.
Never fails the build: if the service is down, it prints a note and exits 0.
"""
import json
import sys
import urllib.request

SITE = 'https://gladweprepared.com'
HOST = 'gladweprepared.com'
KEY = '54be8c997f3a5ff2899ff044d0e35f36'


def to_url(path):
    path = path.strip().lstrip('./')
    if not path.endswith('.html') or path.startswith('.github/'):
        return None
    if path == 'index.html':
        return SITE + '/'
    if path.endswith('/index.html'):
        return SITE + '/' + path[:-len('index.html')]
    return SITE + '/' + path


def main(paths):
    urls = sorted({u for u in (to_url(p) for p in paths) if u})
    if not urls:
        print('IndexNow: no changed pages to send.')
        return
    body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': f'{SITE}/{KEY}.txt', 'urlList': urls[:10000]}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body,
                                 headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print(f'IndexNow: sent {len(urls)} page(s), status {r.status}')
    except Exception as e:  # noqa: BLE001 - a notice must never break publishing
        print(f'IndexNow: could not send ({e}). Pages will still be found through the sitemap.')


if __name__ == '__main__':
    main(sys.argv[1:])
