"""Check the published static page, illustration labels, and local file references."""
from html.parser import HTMLParser
from pathlib import Path
import re
import xml.etree.ElementTree as ET

dist = Path(__file__).resolve().parents[1] / 'dist'
token = re.compile(r'\[[A-Z][A-Z0-9_]*\]')
problems = []

def check_copy(value, location):
    if value and token.sub('', value).strip():
        problems.append(f'{location}: {value[:100]}')

class SiteCheck(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.hidden_code = 0
        self.ids = set()
        self.targets = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('script', 'style'):
            self.hidden_code += 1
        if 'id' in attrs:
            if attrs['id'] in self.ids:
                problems.append(f'Duplicate ID: {attrs["id"]}')
            self.ids.add(attrs['id'])
        for attr in ('alt', 'title', 'aria-label', 'aria-valuetext', 'placeholder', 'data-first', 'data-middle', 'data-last'):
            if attr in attrs:
                check_copy(attrs[attr], f'{tag} {attr}')
        for attr in ('href', 'src', 'data-src'):
            value = attrs.get(attr)
            if not value:
                continue
            if value.startswith('#'):
                self.targets.append(value[1:])
            elif '://' in value or not (dist / value).is_file():
                problems.append(f'Expected local file: {value}')
        if tag == 'img' and 'alt' not in attrs:
            problems.append('Image without an explicit alt attribute')
        self.targets.extend(attrs.get('aria-labelledby', '').split())

    def handle_endtag(self, tag):
        if tag in ('script', 'style'):
            self.hidden_code -= 1

    def handle_data(self, text):
        if not self.hidden_code:
            check_copy(text, 'HTML text')

page = SiteCheck()
page.feed((dist / 'index.html').read_text().replace('<wbr>', ''))
for missing in sorted(set(page.targets) - page.ids):
    problems.append(f'Unresolved fragment: {missing}')
for path in (dist / 'assets').glob('*.svg'):
    for element in ET.parse(path).getroot().iter():
        if element.tag.rsplit('}', 1)[-1] in ('title', 'desc', 'text', 'tspan'):
            check_copy(''.join(element.itertext()), path.name)
        for attr in ('aria-label', 'title'):
            check_copy(element.get(attr), path.name)
if problems:
    raise SystemExit('\n'.join(problems))
print('Placeholder text, image attributes, SVG labels, local assets and link targets passed.')
