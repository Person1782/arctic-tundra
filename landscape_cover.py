def cover_landscape():
    """Render the cloud and terrain plates cut from the credited aerial photograph."""
    return '''<div class="cover-landscape" aria-hidden="true"><div class="landscape-frame">
      <picture><source media="(min-width: 951px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)" srcset="media/aerial-clouds.webp">
        <img class="landscape-sky" src="media/aerial.webp" width="1800" height="1201" alt="" fetchpriority="high"></picture>
      <div class="landscape-horizon"><img class="landscape-ridge" src="media/aerial-terrain.webp" width="1800" height="1201" fetchpriority="high" alt="">
        <div class="landscape-valley"><img src="media/aerial-terrain.webp" width="1800" height="1201" alt=""></div>
      </div></div></div>'''
