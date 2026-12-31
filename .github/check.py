from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit

class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.ids = [], set()
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, a['id']
            self.ids.add(a['id'])
        self.links.extend(a[k] for k in ('href','src') if k in a)

pages = {}
for page in Path('.').glob('*.html'):
    parser = References()
    parser.feed(page.read_text(encoding='utf-8'))
    pages[page] = parser
for page, parser in pages.items():
    for link in parser.links:
        u = urlsplit(link)
        if u.scheme or u.netloc:
            continue
        dest = Path(u.path.lstrip('/')) if u.path else page
        assert dest.is_file(), (page, link)
        if u.fragment:
            assert u.fragment in pages[dest].ids, (page,link)
assert Path('assets/preview.png').is_file()
assert Path('Vipin_Yadav_Resume.pdf').read_bytes().startswith(b'%PDF')
print('Passed local reference checks on', len(pages), 'pages')

# Keep the entry page useful without scripts and catch stale asset URLs.
from hashlib import sha256
from urllib.parse import parse_qs
home = pages[Path('index.html')]
assert not {'packets', 'spike', 'lanes', 'metrics'} & home.ids
assert 'queue.html' not in home.links
assert 'Vipin_Yadav_Resume.pdf' in home.links
assert 'queue.html' in pages[Path('delivery.html')].links
for page, parser in pages.items():
    for link in parser.links:
        url = urlsplit(link)
        if not url.netloc and url.path.endswith(('.js', '.css')):
            data = Path(url.path.lstrip('/')).read_bytes()
            assert parse_qs(url.query).get('v') == [sha256(data).hexdigest()[:10]], (page, link)
