// Render the group's original question-and-answer structure directly into HTML.
export function renderResearch(research, citations, esc) {
  const source = url => `<a class="source-url" href="${esc(url)}">${esc(url)}</a>`;
  const textOrLink = value => /^https?:\/\//.test(value) ? source(value) : esc(value);
  function block(entry) {
    switch (entry.type) {
      case 'p': return `<p>${textOrLink(entry.text)}</p>`;
      case 'heading': return `<h5>${esc(entry.text)}</h5>`;
      case 'figure': return `<figure class="research-diagram"><a href="${esc(entry.src)}"><img src="${esc(entry.src)}" width="${entry.width}" height="${entry.height}" alt="${esc(entry.alt)}" loading="lazy"></a></figure>`;
      case 'list': {
        const tag = entry.style === 'lower-alpha' ? 'ol' : 'ul';
        return `<${tag} class="${entry.style}">${entry.items.map(item => `<li>${textOrLink(item)}</li>`).join('')}</${tag}>`;
      }
      default: throw new Error('Unknown research block: ' + entry.type);
    }
  }
  function section(s) {
    const [number, title] = s.title.split(': ');
    const questions = s.questions.map((q, i) => `<li id="${s.id}-q${i + 1}">
      <h4 class="research-question">${esc(q.prompt)}</h4>
      <div class="research-answer">${q.blocks.map(block).join('\n')}</div>
    </li>`);
    const sourceTag = s.sourcesTitle ? 'ol' : 'ul';
    const sources = s.sources ? `<div class="research-sources">${s.sourcesTitle ? `<h4>${esc(s.sourcesTitle)}</h4>` : ''}
      <${sourceTag}>${s.sources.map(url => `<li>${source(url)}</li>`).join('')}</${sourceTag}></div>` : '';
    return `<section class="research-section" id="${s.id}" aria-labelledby="${s.id}-title">
      <h3 class="research-section-title" id="${s.id}-title"><span class="section-prefix">${esc(number)}:</span> ${esc(title)}</h3>
      <ol class="research-questions">${questions.join('\n')}</ol>${sources}</section>`;
  }
  function citation(url) {
    const entry = citations[url];
    if (!entry) throw new Error('Missing Works Cited entry for ' + url);
    const end = value => /[.!?]$/.test(value) ? esc(value) : esc(value) + '.';
    const title = entry.container ? `“${end(entry.title)}”` : `<cite>${esc(entry.title)}</cite>.`;
    const publication = entry.container ? ` <cite>${esc(entry.container)}</cite>, ` : ' ';
    const author = entry.author ? end(entry.author) + ' ' : '';
    return `<li>${author}${title}${publication}${entry.details ? esc(entry.details) + ', ' : ''}${source(url)}.</li>`;
  }
  const key = url => (citations[url].author || citations[url].title).replace(/^(a|an|the) /i, '');
  const bibliography = [...research.worksCited].sort((a,b) => key(a).localeCompare(key(b), 'en')).map(citation);
  const contents = research.sections.map(s => `<li><a href="#${s.id}">${esc(s.title.slice(s.title.indexOf(': ') + 2))}</a></li>`);
  return `<article id="research" class="research" aria-labelledby="research-title">
    <header class="research-cover"><div class="research-cover-inner">
      <h2 id="research-title">${esc(research.title)}</h2>
      <img src="assets/fauna-engraving.webp" width="1080" height="720" loading="lazy" alt="">
    </div></header>
    <div class="research-layout"><nav class="research-contents" aria-label="Contents"><details open>
      <summary>Contents</summary><ol>${contents.join('')}</ol><a class="contents-works" href="#works-cited">Works Cited</a>
    </details></nav>
    <div class="research-pages">${research.sections.map(section).join('\n')}
    <section id="works-cited" class="works-cited" aria-labelledby="works-title"><h3 id="works-title">Works Cited</h3>
    <ul>${bibliography.join('\n')}</ul></section></div></div></article>`;
}
