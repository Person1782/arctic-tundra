/**
 * Field illustrations are rendered into the static document by the site builder.
 * Empty hosts can also be populated by mountPlates() in other page templates.
 */
const plant = `
  <figure class="fp-specimen fp-botanical">
    <div class="fp-specimen-drawing">
      <img src="./assets/willow-engraving.svg" width="490" height="340" loading="lazy" decoding="async" alt="[PLANT_ILLUSTRATION_ALT]">
      <svg class="fp-annotation" aria-hidden="true" viewBox="0 0 490 340" preserveAspectRatio="none">
        <path d="M304 201l40 48h102"/><circle cx="304" cy="201" r="2.7"/>
      </svg>
    </div>
    <figcaption><span class="fp-name">[PLANT_NAME]</span><span class="fp-note">[PLANT_ADAPTATION_LABEL]</span></figcaption>
  </figure>`;

const animal = `
  <figure class="fp-specimen fp-zoological">
    <div class="fp-specimen-drawing">
      <img src="./assets/fauna-engraving.webp" width="1080" height="720" loading="lazy" decoding="async" alt="[ANIMAL_ILLUSTRATION_ALT]">
    </div>
    <figcaption><span class="fp-name">[ANIMAL_NAME]</span><span class="fp-note">[ANIMAL_ADAPTATION_LABEL]</span></figcaption>
  </figure>`;

const web = `
  <figure class="fp-web" aria-label="[ECOLOGICAL_DIAGRAM_LABEL]">
    <div class="fp-web-stage">
      <svg viewBox="0 0 480 288" aria-hidden="true">
        <defs>
          <pattern id="fp-node-hatch" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(35)"><path d="M0 0v5" stroke="currentColor" stroke-width="1.4"/></pattern>
        </defs>
        <g fill="none" stroke="currentColor" stroke-width="1.5">
          <path class="fp-edge fp-edge-first" pathLength="1" d="M94 123C108 104 168 66 225 62"/>
          <path class="fp-edge fp-edge-second" pathLength="1" d="M255 62C312 67 352 97 382 123"/>
          <path class="fp-edge fp-edge-third" pathLength="1" d="M94 146C134 200 169 217 222 226"/>
          <path class="fp-edge fp-edge-fourth" pathLength="1" d="M382 146C358 181 316 210 254 226"/>
        </g>
        <g class="fp-node" transform="translate(240 61)">
          <circle r="17"/><circle class="fp-node-ink" r="5"/>
        </g>
        <g class="fp-node" transform="translate(85 134)">
          <circle r="17"/><path d="M-7 1q7-10 14-2M-7 6q7-10 14-2"/>
        </g>
        <g class="fp-node" transform="translate(392 134)">
          <circle r="17"/><circle r="9" fill="url(#fp-node-hatch)"/>
        </g>
        <g class="fp-node" transform="translate(240 227)">
          <circle r="17"/><circle r="8"/>
        </g>
      </svg>
      <span class="fp-web-label fp-web-label-a">[WEB_NODE_A]</span>
      <span class="fp-web-label fp-web-label-b">[WEB_NODE_B]</span>
      <span class="fp-web-label fp-web-label-c">[WEB_NODE_C]</span>
      <span class="fp-web-label fp-web-label-d">[WEB_NODE_D]</span>
    </div>
    <figcaption class="fp-note">[DIAGRAM_MOCKUP_LABEL]</figcaption>
  </figure>`;

const soil = `
  <figure class="fp-soil">
    <div class="fp-soil-art">
      <img src="./assets/soil-section.svg" width="1200" height="440" loading="lazy" decoding="async" alt="[SOIL_CROSS_SECTION_ALT]">
    </div>
    <figcaption>
      <span class="fp-soil-label fp-soil-active">[ACTIVE_LAYER_LABEL]</span>
      <span class="fp-soil-label fp-soil-frozen">[PERMAFROST_LABEL]</span>
    </figcaption>
  </figure>`;

const community = `
  <figure class="fp-community">
    <div class="fp-community-slot" role="img" aria-label="[COMMUNITY_ASSET_SLOT_ALT]">
      <span class="fp-crop fp-crop-tl" aria-hidden="true"></span>
      <span class="fp-crop fp-crop-tr" aria-hidden="true"></span>
      <span class="fp-crop fp-crop-br" aria-hidden="true"></span>
      <span class="fp-crop fp-crop-bl" aria-hidden="true"></span>
      <span class="fp-slot-text">[VERIFIED_COMMUNITY_IMAGE_SLOT]</span>
    </div>
    <figcaption><span>[COMMUNITY_IMAGE_CAPTION]</span><span>[IMAGE_CREDIT]</span></figcaption>
  </figure>`;

export const plates = Object.freeze({ plant, animal, web, soil, community });

export function mountPlates(root = document) {
  for (const host of root.querySelectorAll('.field-plate[data-plate]')) {
    const markup = plates[host.dataset.plate];
    if (markup && !host.firstElementChild) host.innerHTML = markup;
  }
}
