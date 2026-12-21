#!/usr/bin/env python3
"""Glad We Prepared: refresh the 3 news cards on the home page every day.

Run once a day by .github/workflows/gwp-news.yml, right after the AI news.
Uses only the Python standard library.

The home page shows 3 recent, real disruptions, one of each kind:
  1. a cyberattack (red shield card)
  2. a phone, internet or app outage (blue phone card)
  3. a power outage (orange lightning card)

For each kind it searches Google News, limited to well-known news outlets,
and picks the newest US story from the last week (2 weeks for power
outages) whose headline clearly matches. It then rewrites only the date, the headline and the link inside
that card in index.html (between the home-news markers). The icons and
styles stay as they are.

If nothing new is found for a kind (or Google News is unreachable), that
card keeps yesterday's story, so the page never goes blank.
"""
import datetime as dt
import email.utils
import html
import os
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
INDEX = os.path.join(ROOT, 'index.html')
UA = 'GladWePreparedNewsBot/1.0 (+https://gladweprepared.com/)'
NOW = dt.datetime.now(dt.timezone.utc)
START, END = '<!-- home-news:start -->', '<!-- home-news:end -->'

# Only established news outlets, so the cards stay trustworthy.
SITES = [
    'apnews.com', 'reuters.com', 'nbcnews.com', 'cbsnews.com', 'abcnews.go.com',
    'npr.org', 'cnn.com', 'bbc.com', 'theguardian.com', 'usatoday.com',
    'washingtonpost.com', 'nytimes.com', 'wsj.com', 'axios.com', 'foxnews.com',
    'bleepingcomputer.com', 'therecord.media', 'theverge.com', 'techcrunch.com',
    'arstechnica.com', 'wired.com', 'cnbc.com', 'bloomberg.com', 'weather.com',
]
SITE_Q = '(' + ' OR '.join('site:' + s for s in SITES) + ')'

# Headlines we never want on the home page (opinion pieces, how-tos, quizzes).
SKIP = re.compile(r'\b(opinion|how to|explainer|quiz|podcast|watch live|live updates|deals?|review)\b|\?$', re.I)

# One entry per card, in the order the cards appear on the page.
KINDS = [
    {
        'name': 'cyberattack',
        'query': '(cyberattack OR ransomware OR "data breach" OR hackers)',
        'must': re.compile(r'\b(cyber ?attacks?|cyber-attacks?|ransomware|data breach\w*|breach\w*|hack\w*)\b', re.I),
        # Court cases and settlements are old news, not a fresh attack.
        'avoid': re.compile(r'\b(hackathon|life ?hacks?|settles?|settlement|lawsuits?|sues|sued|sentenced|pleads?|charged|indicted|convicted|fined)\b', re.I),
    },
    {
        'name': 'tech outage',
        'query': '(outage OR "went down" OR "is down" OR "service disruption") (internet OR phone OR app OR cloud OR network OR wireless OR bank OR airline OR 911)',
        'must': re.compile(r'\b(outages?|went down|is down|are down|goes down|knocked offline|disrupt\w*)\b', re.I),
        'avoid': re.compile(r'\b(power|electric\w*|blackouts?|without power|storm|cyber ?attack|ransomware|hack\w*)\b', re.I),
    },
    {
        'name': 'power outage',
        'query': '("power outage" OR "power outages" OR "without power" OR "lost power" OR blackout)',
        'must': re.compile(r'\b(power outages?|without power|lost power|lose power|losing power|power (is |was )?(out|restored|cut)|(power|grid|electric\w*) blackouts?|blackouts? (hit|across|leave|leaves|left))\b', re.I),
        # Big power outages are rarer, so look back further before giving up.
        'days': 14,
        'avoid': re.compile(r'\b(tv|television|broadcast|media|movie|film|game|album|song|nfl|nba|league|club)\b', re.I),
    },
]
# US stories only (Jeff, 2026-12-21), so look back a week for each card.
MAX_AGE_DAYS = 7
STATES = ('Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|Florida|Georgia|Hawaii|Idaho|'
          'Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|'
          'Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|'
          'North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|'
          'South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming')
US_WORDS = re.compile(r'\b(U\.S\.|US|USA|America\w*|nationwide|' + STATES + r'|Los Angeles|Chicago|Houston|Phoenix|'
                      r'Puerto Rico|Virgin Islands|Guam|Atlanta|Seattle|Boston|Dallas|Denver|Miami|Detroit|FAA|FBI|CISA|FEMA|Verizon|AT&T|T-Mobile|'
                      r'Comcast|Xfinity|Spectrum|Microsoft|Google|Amazon|AWS|Apple|Meta|Cloudflare|PG&E|Duke Energy)\b')


def fetch(url, timeout=30):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def search(query, days):
    q = f'{query} {SITE_Q} when:{days}d'
    url = 'https://news.google.com/rss/search?' + urllib.parse.urlencode(
        {'q': q, 'hl': 'en-US', 'gl': 'US', 'ceid': 'US:en'})
    root = ET.fromstring(fetch(url))
    items = []
    for it in root.iter('item'):
        title = (it.findtext('title') or '').strip()
        link = (it.findtext('link') or '').strip()
        src = it.find('source')
        outlet = (src.text or '').strip() if src is not None else ''
        try:
            when = email.utils.parsedate_to_datetime(it.findtext('pubDate') or '')
        except (TypeError, ValueError):
            continue
        if when.tzinfo is None:
            when = when.replace(tzinfo=dt.timezone.utc)
        # Google adds " - Outlet" to the end of every headline.
        if outlet and title.endswith(' - ' + outlet):
            title = title[: -len(' - ' + outlet)].strip()
        if title and link.startswith('https://') and outlet:
            items.append({'title': title, 'url': link, 'outlet': outlet, 'when': when})
    items.sort(key=lambda i: i['when'], reverse=True)
    return items


def pick(kind, used):
    matches = []
    days = kind.get('days', MAX_AGE_DAYS)
    for item in search(kind['query'], days):
        t = item['title']
        if NOW - item['when'] > dt.timedelta(days=days):
            continue
        if SKIP.search(t) or kind['avoid'].search(t) or not kind['must'].search(t):
            continue
        key = re.sub(r'\W+', ' ', t.lower())[:60]
        if key in used:
            continue
        item['key'] = key
        matches.append(item)
    # Only stories that clearly happened in the US.
    us = [i for i in matches if US_WORDS.search(i['title'])]
    if not us:
        return None
    best = us[0]
    used.add(best['key'])
    return best


def nice_date(d):
    return d.strftime('%b %-d, %Y')


def update_card(li, item):
    esc = lambda s: html.escape(s, quote=True)
    li = re.sub(r'(<strong[^>]*>).*?(</strong>)', lambda m: m.group(1) + esc(nice_date(item['when'])) + m.group(2), li, count=1, flags=re.S)
    # The headline sits in the plain span right after the date.
    li = re.sub(r'(</strong><span[^>]*>).*?(</span>)', lambda m: m.group(1) + esc(item['title']) + m.group(2), li, count=1, flags=re.S)
    li = re.sub(r'<a href="[^"]*"([^>]*)>.*?</a>', lambda m: f'<a href="{esc(item["url"])}"{m.group(1)}>{esc(item["outlet"])}</a>', li, count=1, flags=re.S)
    return li


def main():
    with open(INDEX, encoding='utf-8') as f:
        page = f.read()
    a, b = page.find(START), page.find(END)
    if a < 0 or b < a:
        print('home-news markers not found in index.html; nothing to do')
        return
    block = page[a:b]
    cards = re.findall(r'<li\b.*?</li>', block, flags=re.S)
    if len(cards) != len(KINDS):
        print(f'expected {len(KINDS)} cards, found {len(cards)}; nothing to do')
        return
    used = set()
    new_block = block
    for kind, li in zip(KINDS, cards):
        try:
            item = pick(kind, used)
        except Exception as e:  # network or feed problem: keep yesterday's card
            print(f'{kind["name"]}: search failed ({e}); keeping current card')
            continue
        if not item:
            print(f'{kind["name"]}: no new matching story; keeping current card')
            continue
        print(f'{kind["name"]}: {nice_date(item["when"])} | {item["title"]} | {item["outlet"]}')
        new_block = new_block.replace(li, update_card(li, item), 1)
    if new_block != block:
        page = page[:a] + new_block + page[b:]
        with open(INDEX, 'w', encoding='utf-8') as f:
            f.write(page)
        print('index.html updated')
    else:
        print('no change')


if __name__ == '__main__':
    try:
        main()
    except Exception as e:  # never fail the daily run
        print(f'home news skipped: {e}', file=sys.stderr)
