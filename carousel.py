"""Photographic field gallery for the continuous Arctic tundra article."""
from html import escape


def render_carousel(photo_by_file):
    scenes = (
        ('caribou.webp', 'bank'), ('methane-ice.webp', 'lens'),
        ('eroding-coast.webp', 'shore'), ('fish-rack.webp', 'bank'),
        ('snowy-owl.webp', 'swoop'), ('rainbow.webp', 'horizon'), ('sun.webp', 'light'),
    )
    cards, selectors = [], []
    count = len(scenes)
    for index, (filename, reveal) in enumerate(scenes):
        photo = photo_by_file[filename]
        caption = escape(photo['caption'])
        alt = escape(photo.get('alt') or photo['caption'], quote=True)
        credit = escape(photo['credit'])
        source = escape(photo['source'], quote=True)
        wide_source = ('<source media="(min-width: 900px) and (min-aspect-ratio: 4/3)" '
                       'srcset="media/gallery-owl-sky.webp" width="2880" height="1260">'
                       if filename == 'snowy-owl.webp' else '')
        cards.append(f'''<div class="orbit-slot" data-reveal="{reveal}"><figure class="orbit-card" data-index="{index}" role="group"
          aria-label="Photograph {index + 1} of {count}">
          <a class="orbit-open" href="media/{filename}" data-viewer aria-label="Enlarge photograph: {alt}">
          <picture class="orbit-plane">{wide_source}<img src="media/{filename}" width="{photo['width']}" height="{photo['height']}"
          alt="{alt}" loading="lazy" decoding="async" draggable="false"></picture></a>
          <figcaption><span>{caption}</span> <a href="{source}">{credit}</a></figcaption></figure></div>''')
        selectors.append(f'''<button type="button" data-go="{index}" aria-label="{index + 1} of {count}: {alt}">
          <img src="media/{filename}" width="70" height="46" loading="lazy" decoding="async" alt=""></button>''')

    first = photo_by_file[scenes[0][0]]
    return f'''<section class="field-carousel" id="field-gallery" data-carousel aria-labelledby="orbit-title">
      <div class="orbit-head"><h2 id="orbit-title">Field <em>gallery</em></h2></div>
      <div class="orbit-stage" data-carousel-stage tabindex="0" role="group"
      aria-label="Photographs. Use the left and right arrow keys to browse.">
      <div class="orbit-room">{''.join(cards)}</div></div>
      <div class="orbit-paddles" hidden>
        <button type="button" data-step="-1" aria-label="Previous photograph"><span>Prev</span></button>
        <button type="button" data-step="1" aria-label="Next photograph"><span>Next</span></button></div>
      <div class="orbit-foot" hidden><div class="orbit-info">
      <span class="orbit-count" aria-hidden="true">01 <span>/ {count:02}</span></span>
      <div class="orbit-caption" data-carousel-caption aria-live="polite" aria-atomic="true">
      <span>{escape(first['caption'])}</span> <a href="{escape(first['source'], quote=True)}">{escape(first['credit'])}</a></div></div>
      <div class="orbit-film"><span class="orbit-hint">Drag to browse</span>
        <div class="orbit-selectors" role="group" aria-label="Choose a photograph">{''.join(selectors)}</div></div></div>
    </section>'''
