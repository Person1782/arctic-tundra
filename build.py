"""Build the Arctic Tundra field atlas from the group's transcribed research."""
from html import escape
import json
from pathlib import Path
from carousel import render_carousel
from landscape_cover import cover_landscape
from passage import passage

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'


def load(name):
    return json.loads((ROOT / 'data' / name).read_text())


research = load('research.json')
citations = load('citations.json')
photos = load('photos.json')
photo_by_file = {p['file']: p for p in photos}
sections = research['sections']
names = ['Rishab Manas', 'Harit Kenia', 'Reyansh Singh', 'Siddharth Velayutham']
# Each chapter has a separate title image and one exposure per research question.
chapter_openers = (
    'sun.webp', 'ice.webp', 'tundra.webp', 'permafrost.webp',
    'winter.webp', 'caribou.webp', 'eroding-coast.webp', 'plants.webp',
)
question_photos = {
    1: ['earth-globe.webp', 'sun.webp', 'atmosphere.webp', 'co2-model.webp', 'coal-station.webp'],
    2: ['anomaly.webp', 'air-flasks.webp', 'columbia.webp', 'observatory.webp'],
    3: ['tundra-lichens.webp', 'winter.webp', 'tundra-shrubs.webp', 'permafrost.webp', 'caribou.webp'],
    4: ['thermokarst.webp', 'albedo-rack.webp', 'plants.webp', 'methane-ice.webp'],
    5: ['co2-data.webp', 'radiation.webp', 'coastal-wetlands.webp', 'ice.webp'],
    6: ['bear-cubs.webp', 'herd.webp', 'red-fox.webp', 'snowy-owl.webp', 'arctic-fox.webp'],
    7: ['kaktovik.webp', 'selawik-camp.webp', 'fish-rack.webp', 'denali-road.webp', 'ice-survey.webp'],
    8: ['kotzebue-wind.webp', 'aerial.webp', 'ground-temperature.webp', 'eroding-coast.webp'],
}

map_source = 'https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/'
community_source = 'https://www.north-slope.org/our-communities/utqiagvik/'
ice_source = 'https://commons.wikimedia.org/wiki/File:Melting_sea_ice_positive_feedback_loop.png'
carbon_source = 'https://www.thearcticinstitute.org/global-carbon-budget-permafrost-feedback-loops-arctic/'
license_url = 'https://creativecommons.org/licenses/by-sa/4.0/'
icons = {
    'book': '<path d="M3 5.5c3.2-.8 6.3-.4 9 1.5 2.7-1.9 5.8-2.3 9-1.5v13c-3.2-.8-6.3-.4-9 1.5-2.7-1.9-5.8-2.3-9-1.5zM12 7v13"/>',
    'pin': '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
    'menu': '<path d="M3 7h18M3 12h18M3 17h18"/>',
    'expand': '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
    'close': '<path d="m6 6 12 12M18 6 6 18"/>',
    'gallery': '<path d="M5 6 2.7 7.5l3.8 11.9 3.1-.9M9 3.8 5.7 5l3.2 12 2.4-.6"/><rect x="10.2" y="5.3" width="10.7" height="13.5" rx="1.8"/><path d="m11 15 3.3-3.7 2.1 2.1 1.4-1.6 2.5 3"/>',
}


def icon(name):
    return f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">{icons[name]}</svg>'


def logo():
    return '''<svg class="brandmark" width="37" height="37" viewBox="0 0 40 40" fill="none" aria-hidden="true">
    <circle cx="20" cy="20" r="18" stroke="currentColor" stroke-width="1.5"/>
    <path d="m3.1 25.4 10.4-13 4.4 5.5 5.6-8.2 13 16.9M8.6 22.7l6.1-3.7 3 2.5 5.3-4.7 4.6 3.7 3-.6M5 29c5.8-3.2 11.5-3.9 16.8-2.2 4.6 1.4 7.6 1.5 12.4-.5M8.8 33c4.8-2.6 7.8-2.7 13.3-1.2 3.4.9 5.9.5 9.1-.3" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg>'''


def brand():
    return f'<a class="brand" href="#overview" aria-label="Arctic Tundra home">{logo()}<span>Arctic Tundra</span></a>'


def header():
    destinations = [('overview', 'Overview'), ('field-gallery', 'Field gallery'), ('chapters', 'Research'),
                    ('field-map', 'Field map'), ('works-cited', 'Works cited')]
    links = ''.join(f'<a href="#{anchor}">{label}</a>' for anchor, label in destinations)
    return f'''<a class="skip" href="#main">Skip to content</a>
    <header class="mast" id="top"><div class="mast-inner">{brand()}
      <nav class="desktop-nav" aria-label="Main navigation"><span class="nav-lens" aria-hidden="true"></span>{links}</nav>
      <div class="mast-actions">
      <details class="menu"><summary aria-label="Navigation menu">{icon('menu')}</summary>
      <nav aria-label="Mobile navigation">{links}</nav></details></div></div><span class="reading-progress" aria-hidden="true"></span></header>'''


def footer():
    return f'''<footer><div class="foot-inner">{brand()}<span>Climate Change Research <span aria-hidden="true">/</span> Period 6</span>
      <a href="#works-cited">Works cited</a><a href="#overview">Back to top</a></div></footer>'''


def page(title, main):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{escape(title)} | Climate Change Research</title>
    <meta name="description" content="Climate Change Research on Arctic Tundra, a Period 6 project.">
    <meta name="theme-color" content="#102c34"><link rel="icon" href="media/atlas-icon.svg" type="image/svg+xml">
    <link rel="preload" href="media/fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="atlas.css"><link rel="stylesheet" href="viewer.css">
    <link rel="stylesheet" href="cover.css"><link rel="stylesheet" href="landscape-cover.css">
    <link rel="stylesheet" href="carousel.css"><link rel="stylesheet" href="chapter-motion.css"><link rel="stylesheet" href="passage.css">
    <script src="chapter-motion.js" defer></script><script src="atlas.js" defer></script>
    <script src="cover.js" defer></script><script src="landscape-cover.js" defer></script>
    <script src="carousel.js" defer></script><script src="viewer.js" defer></script><script src="passage.js" defer></script></head><body>
    <svg class="optics-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
      <filter id="atlas-optics" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage href="media/glass-normal.png" x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="rim"/>
        <feDisplacementMap in="SourceGraphic" in2="rim" scale="15" xChannelSelector="R" yChannelSelector="G"/>
      </filter></defs></svg>
    {header()}<main id="main">{main}</main>{footer()}
    <dialog class="viewer" aria-label="Enlarged field image" aria-describedby="viewer-caption">
      <button class="viewer-close" type="button" aria-label="Close enlarged image" autofocus>{icon('close')}</button>
      <figure class="viewer-figure"><div class="viewer-stage"><img class="viewer-image" alt=""></div>
      <figcaption id="viewer-caption"></figcaption></figure></dialog></body></html>'''


def img(file, alt='', loading='lazy', cls=''):
    p = photo_by_file[file]
    return (f'<img class="{cls}" src="media/{file}" width="{p["width"]}" height="{p["height"]}" '
            f'alt="{escape(alt, quote=True)}" loading="{loading}" decoding="async">')


def field_photo(file, cls, question_number=None):
    p = photo_by_file[file]
    position = f' data-photo-at="{question_number}"' if question_number else ''
    return f'''<figure class="{cls}"{position}><a href="media/{file}" class="photo-trigger" data-viewer
      aria-label="Enlarge photograph: {escape(p['caption'], quote=True)}">{img(file, p.get('alt', p['caption']))}
      <span class="photo-zoom" aria-hidden="true">{icon('expand')}</span></a>
      <figcaption><span>{escape(p['caption'])}</span> {source_link(p['source'], p['credit'])}</figcaption></figure>'''


def source_link(url, title):
    return f'<a href="{escape(url, quote=True)}">{escape(title)}</a>'


def field_map():
    return f'''<section class="map-section" id="field-map" tabindex="-1" aria-labelledby="map-title">
      <div class="wrapper map-layout"><div class="map-copy"><p class="kicker"><i></i>Field map</p>
      <h2 id="map-title">Utqiaġvik, <em>Alaska</em></h2>
      <a class="underlink" href="{community_source}">North Slope Borough</a></div>
      <figure class="map-figure"><a href="media/field-map.webp" data-viewer aria-label="Enlarge the Arctic locator map">
      <img src="media/field-map.webp" width="2400" height="1248" loading="lazy" alt="Arctic Circle and Utqiaġvik, Alaska"><span class="map-location-ring" aria-hidden="true"></span><span class="enlarge">{icon('expand')}</span></a>
      <figcaption>Polar locator map <span>Map data · {source_link(map_source, 'Natural Earth')}</span></figcaption></figure>
      </div></section>'''


def chapter_title(section):
    return section.get('heading', section['title'])


def contents():
    links = []
    for section in sections:
        number = section['number']
        links.append(f'''<li><a href="#chapter-{number}">{img(question_photos[number][0], cls='chapter-thumb')}<span class="chapter-number">{number:02}</span>
          <span>{escape(chapter_title(section))}</span></a></li>''')
    return f'''<nav class="contents wrapper" id="chapters" tabindex="-1" aria-labelledby="contents-title">
      <div class="contents-landscape" aria-hidden="true"></div>
      <h2 id="contents-title">Contents</h2><ol class="contents-list">{''.join(links)}</ol></nav>'''


def gallery_invitation():
    return f'''<a class="gallery-invitation" href="#field-gallery" aria-label="Explore the field gallery">
      <span class="prints-rig">
        <span class="print-path path-ice"><span class="glass-print print-far">{img('ice.webp', loading='eager')}</span></span>
        <span class="print-path path-sun"><span class="glass-print print-middle">{img('sun.webp', loading='eager')}</span></span>
        <span class="print-path path-caribou"><span class="glass-print print-near">{img('caribou.webp', loading='eager')}
          <span class="print-caption">{icon('gallery')} Explore field gallery</span>
        </span></span>
      </span></a>'''


def homepage():
    place = photo_by_file['aerial.webp']['location']
    intro = sections[2]['entries'][0]['answer'][0].split('. ')[0] + '.'
    member_names = ''.join(f'<span>{escape(name)}</span>' for name in names)
    body = []
    for section in sections:
        body.append(chapter(section))
        if section['number'] == 3:
            body.append(field_map())
        elif section['number'] == 5:
            body.append(passage('eroding-coast.webp', field_photo('eroding-coast.webp', 'passage-photo')))
        elif section['number'] == 8:
            body.append(passage('rainbow.webp', field_photo('rainbow.webp', 'passage-photo')))
    return page('Arctic Tundra', f'''
    <div class="cover-journey" id="overview" tabindex="-1"><div class="cover-stage">
    <section class="hero" aria-labelledby="hero-title">{cover_landscape()}
      <div class="hero-shade"></div><div class="wrapper hero-inner"><div class="hero-copy">
        <p class="kicker light"><i></i>Climate Change Research</p><h1 id="hero-title"><span class="title-word">Arctic</span> <em class="title-word">Tundra</em></h1>
        <p class="hero-lede">{escape(intro)}</p><a class="hero-button" href="#chapter-1">{icon('book')}Read the research</a>
      </div>{gallery_invitation()}
      <span class="hero-scroll-cue"><i aria-hidden="true"></i>Scroll to explore</span>
      <div class="hero-location">{icon('pin')}{place}</div></div></section>
    <div class="byline"><div class="wrapper byline-inner"><span class="period">Period 6</span>
      <div class="group-names">{member_names}</div></div></div></div></div>
    {render_carousel(photo_by_file)}{contents()}{''.join(body)}{works_cited()}''')


# The PDF attaches citations to individual questions in the first two sections
# and groups the remaining sources. Keep grouped sources visibly at chapter level.
section_source_indices = {5: [9, 10, 11], 6: [11, 12, 13, 14, 15], 7: list(range(16, 20)), 8: list(range(20, 24))}
# Additional source placements use sources already listed in the students' PDF.
# The four loops and scenarios remain word-for-word as transcribed.
question_source_indices = {
    (3, 1): [16], (3, 4): [11], (3, 5): [12, 14],
    (5, 1): [9], (5, 2): [10], (5, 3): [10, 11],
    (6, 2): [12], (6, 4): [14],
    (7, 3): [17], (7, 4): [18], (7, 5): [19],
    (8, 1): [20], (8, 2): [21], (8, 3): [22],
}


def refs(urls):
    links = []
    for url in urls:
        c = citations[url]
        short = c.get('short') or c.get('container') or c.get('title')
        links.append(f'<a href="#ref-{research["sources"].index(url)+1}">{escape(short)}</a>')
    return '<div class="references-inline">' + ' · '.join(links) + '</div>' if links else ''


def diagram(i):
    if i == 0:
        file, title, credit, w, h = ('ice-snow-albedo-feedback.png', 'Melting sea ice positive feedback loop',
          source_link(ice_source, 'allison · Wikimedia Commons') + ' · ' + source_link(license_url, 'CC BY-SA 4.0'), 726, 423)
    else:
        file, title, credit, w, h = ('permafrost-carbon-feedback.png', 'The permafrost positive feedback loop',
          source_link(carbon_source, 'University of Edinburgh · The Arctic Institute'), 604, 470)
    alt = escape(sections[3]['entries'][3]['answer'][i], quote=True)
    return f'''<figure class="diagram"><a href="media/{file}" data-viewer aria-label="Enlarge {title.lower()}"><img src="media/{file}" width="{w}" height="{h}" style="--diagram-ratio:{w}/{h}" loading="lazy" alt="{alt}"><span class="enlarge">{icon('expand')}</span></a><figcaption>{credit}</figcaption></figure>'''


def scenarios(entry):
    rows = []
    for row in entry['scenarios']:
        def cell(kind):
            prefix, body = row[kind].split(': ', 1)
            return f'<p class="scenario {kind}"><strong>{escape(prefix)}:</strong> {escape(body)}</p>'
        rows.append(f'<section class="scenario-row"><h4>{escape(row["topic"])}</h4><div>{cell("low")}{cell("high")}</div></section>')
    return '<div class="scenarios">' + ''.join(rows) + '</div>'


def question(s, q, index):
    number = s['number']
    paragraphs = q['answer']
    if q.get('scenarios'):
        content = scenarios(q)
    elif (number, index) == (4, 4):
        content = ''.join(f'<p>{escape(p)}</p>{diagram(i)}' for i,p in enumerate(paragraphs))
    elif len(paragraphs) > 1:
        content = '<ul>' + ''.join(f'<li>{escape(p)}</li>' for p in paragraphs) + '</ul>'
    else:
        content = ''.join(f'<p>{escape(p)}</p>' for p in paragraphs)
    linked = q['sources'] or [research['sources'][i] for i in question_source_indices.get((number, index), [])]
    heading = q.get('heading', q['question'])
    return f'<section class="question" id="chapter-{number}-q{index}"><h3>{escape(heading)}</h3>{content}{refs(linked)}</section>'


def chapter(s):
    n = s['number']
    title = escape(chapter_title(s))
    source_urls = [research['sources'][idx] for idx in section_source_indices.get(n, [])]
    chapter_sources = f'<aside class="chapter-sources"><h3>Sources:</h3>{refs(source_urls)}</aside>' if source_urls else ''
    passages = []
    for i, entry in enumerate(s['entries'], 1):
        passages.append(question(s, entry, i))
        passages.append(field_photo(question_photos[n][i-1], 'story-photo', i))
    reading_side = ' read-right' if n in (2, 4, 5) else ''
    return f'''<section class="story-section{reading_side}" id="chapter-{n}" tabindex="-1" aria-labelledby="chapter-{n}-title">
      <div class="wrapper"><header class="story-heading">
        <p class="kicker"><i></i>Section {n}:</p><h2 id="chapter-{n}-title">{title}</h2></header>
        <div class="story-grid"><div class="photo-rail" data-photo-rail data-intro="media/{chapter_openers[n-1]}"></div>
          <div class="research-copy">{''.join(passages)}{chapter_sources}</div></div></div></section>'''


def entry_html(url):
    c = citations[url]
    author = c.get('author', '')
    title = c['title']
    container = c.get('container', '')
    def punct(text):
        return text if text.endswith(('.', '?', '!')) else text + '.'
    formatted = (escape(punct(author)) + ' ') if author else ''
    if container:
        formatted += '“' + escape(punct(title)) + '” <cite>' + escape(container) + '</cite>'
    else:
        formatted += '<cite>' + escape(title) + '</cite>'
    formatted += (', ' + escape(c['details'])) if c.get('details') else ''
    formatted += ', ' + source_link(url, url) + '.'
    return formatted


def works_cited():
    def sortkey(url):
        c = citations[url]
        return (c.get('author') or c['title']).lower().removeprefix('the ')
    works = ''.join(f'<li id="ref-{research["sources"].index(url)+1}">{entry_html(url)}</li>' for url in sorted(research['sources'], key=sortkey))
    resources = [
        f'allison. “Melting Sea Ice Positive Feedback Loop.” <cite>Wikimedia Commons</cite>, 7 June 2023, {source_link(ice_source, ice_source)}. {source_link(license_url,"CC BY-SA 4.0")}.',
        f'Natural Earth. “Land.” <cite>Natural Earth</cite>, 1:50m physical vectors, {source_link(map_source, map_source)}.',
        f'North Slope Borough. “Utqiagvik.” <cite>North Slope Borough</cite>, {source_link(community_source, community_source)}.',
        f'University of Edinburgh. “The Permafrost Positive Feedback Loop.” <cite>The Arctic Institute</cite>, {source_link(carbon_source, carbon_source)}.'
    ]
    def photo_credit(photo):
        license_name = escape(photo['license'])
        if photo.get('licenseURL') and photo['licenseURL'] != photo['source']:
            license_name = source_link(photo['licenseURL'], photo['license'])
        return f'<li>{source_link(photo["source"], photo["caption"])} <span>{escape(photo["credit"])} · {license_name}</span></li>'
    credit_list = ''.join(photo_credit(photo) for photo in photos)
    return f'''<section class="source-section" id="works-cited" tabindex="-1" aria-labelledby="works-title">
      <div class="wrapper source-page"><h2 id="works-title">Works <em>cited</em></h2>
      <nav class="source-nav" aria-label="Bibliography sections"><a href="#research-sources">Research sources</a><a href="#visual-sources">Map and diagrams</a><a href="#photo-credits">Photography</a></nav>
      <section id="research-sources"><h3>Research sources</h3><ul class="works-list">{works}</ul></section>
      <section id="visual-sources"><h3>Map and diagrams</h3><ul class="works-list">{''.join('<li>'+r+'</li>' for r in resources)}</ul></section>
      <section id="photo-credits"><h3>Photography</h3><ul class="photo-credits">{credit_list}</ul></section></div></section>'''


def write(name, content):
    (DIST / name).write_text(content, encoding='utf-8')


def old_link(target, title, fragments=None):
    """Route previously shared page URLs to the matching passage."""
    url = f'index.html{target}'
    script = ''
    if fragments:
        lookup = json.dumps(fragments, separators=(',', ':'))
        script = f"""<script>
          const fragments = {lookup};
          const target = fragments[location.hash] || {json.dumps(target)};
          location.replace('index.html' + target);
        </script>"""
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>{escape(title)} | Tundra Atlas</title>{script}
      <meta http-equiv="refresh" content="0;url={url}">
      <link rel="canonical" href="{url}"></head><body><a href="{url}">{escape(title)}</a></body></html>'''


if __name__ == '__main__':
    write('index.html', homepage())
    for section in sections:
        n = section['number']
        anchor = f'#chapter-{n}'
        questions = {f'#q{i}': f'{anchor}-q{i}' for i in range(1, len(section['entries']) + 1)}
        write(f'chapter-{n}.html', old_link(anchor, chapter_title(section), questions))
    sources = [f'#ref-{i}' for i in range(1, len(research['sources']) + 1)]
    sources += ['#research-sources', '#visual-sources', '#photo-credits']
    write('sources.html', old_link('#works-cited', 'Works cited', {s: s for s in sources}))
    write('present.html', old_link('#overview', 'Arctic Tundra'))
