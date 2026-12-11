"""Photographic field gallery for the continuous Arctic tundra article."""
from html import escape


def render_carousel(photo_by_file):
    files = (
        'caribou.webp', 'methane-ice.webp', 'eroding-coast.webp', 'fish-rack.webp',
        'snowy-owl.webp', 'rainbow.webp', 'sun.webp',
    )
    cards, selectors = [], []
    count = len(files)
    for index, filename in enumerate(files):
        photo = photo_by_file[filename]
        caption = escape(photo['caption'])
        alt = escape(photo.get('alt') or photo['caption'], quote=True)
        credit = escape(photo['credit'])
        source = escape(photo['source'], quote=True)
        cards.append(f'''<div class="orbit-slot"><figure class="orbit-card" data-index="{index}" role="group"
          aria-label="Photograph {index + 1} of {count}">
          <a class="orbit-open" href="media/{filename}" data-viewer aria-label="Enlarge photograph: {alt}">
          <img src="media/{filename}" width="{photo['width']}" height="{photo['height']}"
          alt="{alt}" loading="lazy" decoding="async" draggable="false">
          <span class="orbit-coating" aria-hidden="true"></span></a>
          <figcaption><span>{caption}</span> <a href="{source}">{credit}</a></figcaption></figure></div>''')
        selectors.append(f'<button type="button" data-go="{index}" aria-label="{index + 1} of {count}: {alt}"><span></span></button>')

    first = photo_by_file[files[0]]
    return f'''<section class="field-carousel" id="field-gallery" data-carousel
      aria-labelledby="orbit-title"><div class="orbit-landscape" aria-hidden="true"></div><div class="orbit-head">
      <h2 id="orbit-title">Field <em>gallery</em></h2>
      <div class="orbit-paddles" hidden><span class="orbit-hint">Drag to rotate</span>
      <button type="button" data-step="-1" aria-label="Previous photograph"><span aria-hidden="true">‹</span></button>
      <button type="button" data-step="1" aria-label="Next photograph"><span aria-hidden="true">›</span></button></div></div>
      <div class="orbit-stage" data-carousel-stage tabindex="0" role="group"
      aria-label="Photographs. Use the left and right arrow keys to browse.">
      <div class="orbit-room">{''.join(cards)}</div></div>
      <div class="orbit-foot" hidden><div class="orbit-info">
      <span class="orbit-count" aria-hidden="true">01 <span>/ {count:02}</span></span>
      <div class="orbit-caption" data-carousel-caption aria-live="polite" aria-atomic="true">
      <span>{escape(first['caption'])}</span> <a href="{escape(first['source'], quote=True)}">{escape(first['credit'])}</a></div></div>
      <div class="orbit-selectors" role="group" aria-label="Choose a photograph">{''.join(selectors)}</div></div>
      </section>'''
