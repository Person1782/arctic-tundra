"""Verify published research against its transcription and check static site references."""
from collections import Counter
from dataclasses import dataclass, field
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
research = json.loads((root / 'src/research.json').read_text())
film_copy = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    'import * as copy from "./src/content.mjs"; console.log(JSON.stringify(copy));'
], cwd=root, text=True))
errors = []

def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, dict):
        for child in value.values():
            yield from strings(child)
    elif isinstance(value, list):
        for child in value:
            yield from strings(child)

def normalize(value):
    return ' '.join(value.split())

def same(actual, expected, label):
    if actual != expected:
        errors.append(f'{label}\n  expected {str(expected)[:240]}\n  found    {str(actual)[:240]}')

placeholder = re.compile(r'(?:\[[A-Z][A-Z0-9_]*\]\s*)+')
allowed_labels = set(strings(film_copy)) | set(strings(research)) | {'Research', 'Contents', 'Works Cited'}
def check_label(value, location):
    value = normalize(value or '')
    if value and value not in allowed_labels and not placeholder.fullmatch(value):
        errors.append(f'Unrecognized text in {location}: {value[:100]}')

void = set('area base br col embed hr img input link meta param source track wbr'.split())
block = set('article aside br div figure figcaption footer h1 h2 h3 h4 h5 h6 header li nav ol p section ul'.split())

@dataclass(eq=False)
class Element:
    tag: str
    attrs: dict = field(default_factory=dict)
    children: list = field(default_factory=list)

    def walk(self):
        yield self
        for child in self.children:
            if isinstance(child, Element):
                yield from child.walk()

    def raw_text(self, include_figures=False):
        if self.tag == 'img' and include_figures:
            return ' ' + f'⟦{self.attrs.get("src")}⟧' + ' '
        pieces = []
        for child in self.children:
            if isinstance(child, str):
                pieces.append(child)
            elif child.tag in block:
                pieces.extend((' ', child.raw_text(include_figures), ' '))
            else:
                pieces.append(child.raw_text(include_figures))
        return ''.join(pieces)

    def by_class(self, name):
        return [node for node in self.walk() if name in node.attrs.get('class', '').split()]

class StaticPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.document = Element('document')
        self.stack = [self.document]

    def handle_starttag(self, tag, attrs):
        node = Element(tag, dict(attrs))
        self.stack[-1].children.append(node)
        if tag not in void:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in void:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if self.stack[-1].tag == tag:
            self.stack.pop()
        elif tag not in void:
            errors.append(f'Unexpected closing tag </{tag}> inside <{self.stack[-1].tag}>')

    def handle_data(self, data):
        self.stack[-1].children.append(data)

page = StaticPage()
page.feed((dist / 'index.html').read_text().replace('<wbr>', ''))
page.close()
same(len(page.stack), 1, 'Unclosed HTML elements')
nodes = list(page.document.walk())
by_id = {}
targets = set()
for node in nodes:
    key = node.attrs.get('id')
    if key:
        if key in by_id:
            errors.append(f'Duplicate ID: {key}')
        by_id[key] = node
    for attr in ('aria-controls', 'aria-labelledby', 'aria-describedby', 'popovertarget'):
        targets.update(node.attrs.get(attr, '').split())
    for attr in ('href', 'src', 'data-src', 'data-research', 'poster'):
        value = node.attrs.get(attr)
        if not value:
            continue
        if value.startswith('#'):
            targets.add(value[1:])
        elif urlsplit(value).scheme or urlsplit(value).netloc:
            if attr != 'href' or node.tag != 'a' or value not in research['worksCited']:
                errors.append(f'Unexpected external {attr}: {value}')
        elif not (dist / urlsplit(value).path).is_file():
            errors.append(f'Missing local file: {value}')
    if node.tag == 'img' and 'alt' not in node.attrs:
        errors.append('Image without an explicit alt attribute')
for missing in sorted(targets - by_id.keys()):
    errors.append(f'Unresolved reference: {missing}')

def required_id(key):
    if key not in by_id:
        errors.append(f'Missing element #{key}')
    return by_id.get(key, Element('missing'))

article = required_id('research')
bibliography = required_id('works-cited')
source_urls = research['worksCited']
same([node.attrs.get('id') for node in article.walk() if re.fullmatch(r'research-section-\d+', node.attrs.get('id', ''))],
     [f'research-section-{i}' for i in range(1, len(research['sections']) + 1)], 'Research section order')

def linked_urls(node):
    return [link.attrs.get('href') for link in node.walk() if link.tag == 'a' and
            link.attrs.get('href', '').startswith(('http://', 'https://'))]

for index, section in enumerate(research['sections'], 1):
    location = f'Section {index}'
    node = required_id(f'research-section-{index}')
    same([normalize(el.raw_text()) for el in node.by_class('research-section-title')],
         [normalize(section['title'])], f'{location} title')
    same([normalize(el.raw_text()) for el in node.by_class('research-question')],
         [normalize(q['prompt']) for q in section['questions']], f'{location} questions')
    answers = node.by_class('research-answer')
    same(len(answers), len(section['questions']), f'{location} answer count')
    for number, (answer, question) in enumerate(zip(answers, section['questions']), 1):
        content = []
        figures = []
        for entry in question['blocks']:
            kind = entry['type']
            if kind == 'list':
                content.extend(entry['items'])
            elif kind == 'figure':
                figures.append((entry['src'], entry['alt']))
                content.append(f'⟦{entry["src"]}⟧')
            elif kind in ('p', 'heading'):
                content.append(entry['text'])
            else:
                errors.append(f'{location}, question {number}: unknown block type {kind}')
        same(normalize(answer.raw_text(include_figures=True)), normalize(' '.join(content)),
             f'{location}, question {number} answer')
        same([(image.attrs['src'], image.attrs.get('alt')) for image in answer.walk() if image.tag == 'img'],
             figures, f'{location}, question {number} diagrams')
        same(linked_urls(answer), [text for text in content if text in source_urls],
             f'{location}, question {number} source links')
    expected_sources = ([section['sourcesTitle']] if section.get('sourcesTitle') else []) + section.get('sources', [])
    same(normalize(' '.join(el.raw_text() for el in node.by_class('research-sources'))),
         normalize(' '.join(expected_sources)), f'{location} grouped sources')
    same([href for group in node.by_class('research-sources') for href in linked_urls(group)],
         section.get('sources', []), f'{location} grouped source links')

same(Counter(linked_urls(bibliography)), Counter(source_urls), 'Works Cited source URLs')
for node in bibliography.walk():
    if node.tag == 'a' and node.attrs.get('href') in source_urls:
        same(normalize(node.raw_text()), node.attrs['href'], 'Works Cited original URL display')
if not any(el.tag in ('h2','h3') and normalize(el.raw_text()) == 'Works Cited' for el in bibliography.walk()):
    errors.append('Missing Works Cited heading')
if not any(el.tag == 'h2' and normalize(el.raw_text()) == normalize(research['title']) for el in article.walk()):
    errors.append('Research title differs from the supplied document title')
last_section = by_id.get(f'research-section-{len(research["sections"])}')
if last_section and bibliography in nodes and nodes.index(bibliography) <= nodes.index(last_section):
    errors.append('Works Cited must follow all research sections')

article_nodes = {id(el) for el in article.walk()} | {id(el) for el in bibliography.walk()}
for node in nodes:
    if id(node) in article_nodes or node.tag in ('script', 'style'):
        continue
    for item in node.children:
        if isinstance(item, str):
            check_label(item, 'film interface')
    for attr in ('alt', 'title', 'aria-label', 'aria-valuetext', 'placeholder', 'data-first', 'data-middle',
                 'data-last', 'data-play', 'data-pause', 'data-replay', 'data-label', 'data-heading', 'data-body'):
        check_label(node.attrs.get(attr), f'{node.tag} {attr}')

for path in (dist / 'assets').glob('*.svg'):
    for el in ET.parse(path).getroot().iter():
        if el.tag.rsplit('}', 1)[-1] in ('title', 'desc', 'text', 'tspan'):
            check_label(''.join(el.itertext()), path.name)
        for attr in ('aria-label', 'title'):
            check_label(el.get(attr), path.name)
for path in (dist / 'assets').glob('*.vtt'):
    cues = path.read_text().strip().split('\n\n')[1:]
    labels = []
    for cue in cues:
        lines = cue.splitlines()
        if not lines or ' --> ' not in lines[0]:
            errors.append(f'Invalid chapter cue in {path.name}')
        labels.append(' '.join(lines[1:]))
    same(labels, [chapter['heading'] for chapter in film_copy['chapters']], f'{path.name} chapter labels')

if errors:
    raise SystemExit('\n'.join(errors))
print(f'{len(research["sections"])} research sections and {len(source_urls)} Works Cited links passed. '
      'Film text, diagrams, local assets, and link targets passed.')
