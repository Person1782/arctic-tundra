// Coordinates describe an invented patch of riverbank. The marks are narrative illustrations.
const nearShore = 'M0 0H628C653 18 686 43 679 65C674 84 653 96 646 111C635 135 656 151 694 165C729 179 761 194 758 216C754 243 704 257 666 270C637 280 605 300 587 328C571 350 541 376 487 410H0Z';
const farShore = 'M756 0H1024V181C1003 151 971 134 938 119C902 103 853 98 824 80C800 65 791 49 791 36C790 23 780 12 756 0Z';

const hoofMarks = [
  [71,349,-54],[122,315,-46],[174,307,-63],[221,278,-49],
  [276,266,-65],[323,239,-53],[379,236,-72],[427,213,-63],
  [483,214,-79],[534,198,-72],[584,201,-83],[627,193,-86]
];
const tracks = hoofMarks.map(([x, y, angle], i) => {
  const calfX = x - 21;
  const calfY = y + 26;
  return `<use href="#trail-hoof" transform="translate(${x} ${y}) rotate(${-angle}) scale(.87)" class="trail-adult-print"/>
    <g class="trail-new-print" style="--stamp-at:${(i * .044).toFixed(3)}"><use href="#trail-hoof" transform="translate(${calfX} ${calfY}) rotate(${-angle - 7}) scale(.56)" class="trail-calf-print"/></g>`;
}).join('');

const willowStands = [
  [-12,115,-65,.87],[35,123,-30,.83],[96,55,-76,.77],[172,52,-66,.67],
  [246,66,-82,.56],[381,100,-66,.36],[512,103,-68,.41],[604,89,-35,.39],
  [-12,413,-40,1.42],[38,413,-75,1.12],[99,410,-30,1.05],[154,389,-44,.76],
  [226,398,-60,.65],[298,393,-74,.70],[343,365,-81,.56],[392,365,-38,.56],
  [244,427,-24,1.08],[456,320,-21,.39],[526,290,-57,.26],[1020,91,-75,.61],[984,105,-28,.45]
].map(([x,y,angle,scale]) => `<use href="#trail-willow" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})"/>`).join('');

const reedStands = [
  [7,227,.95],[117,206,.62],[210,141,.64],[261,157,.49],[374,160,.39],
  [449,135,.42],[534,152,.38],[603,126,.36],[678,173,.29],[689,246,.31],
  [575,286,.54],[543,301,.42],[493,327,.69],[462,352,.56],[371,398,.83],
  [292,335,.55],[193,354,.57],[27,384,.88],[871,70,.34],[961,70,.51]
].map(([x,y,scale]) => `<use href="#trail-sedge" transform="translate(${x} ${y}) scale(${scale})"/>`).join('');

export const trailPlate = `
<figure class="trail-plate">
  <svg class="trail-art" viewBox="0 0 1024 410" preserveAspectRatio="xMidYMid slice" role="img" aria-label="[CALF_FOLLOWING_HOOFPRINTS_TO_RIVER_DESCRIPTION]">
    <defs>
      <path id="trail-near-ground" d="${nearShore}"/>
      <path id="trail-far-ground" d="${farShore}"/>
      <clipPath id="trail-shore-clip"><use href="#trail-near-ground"/><use href="#trail-far-ground"/></clipPath>
      <pattern id="trail-soil-grain" x="11" y="8" width="77" height="43" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="#786744" stroke-linecap="round" stroke-width="1">
          <path d="m2 10 4-1m17 13 6-2m34-13 4-1M43 30l5-2m8 11 3-1M12 35l3-1" opacity=".55"/>
          <path d="m9 16 3-.5m19-13 4-1m20 11 3-.5m17 15 2-.5" opacity=".33"/>
        </g>
        <g fill="#7e704d" opacity=".46"><circle cx="19" cy="8" r=".8"/><circle cx="60" cy="22" r=".7"/><circle cx="34" cy="38" r="1"/></g>
      </pattern>
      <pattern id="trail-water-grain" width="95" height="39" patternUnits="userSpaceOnUse" patternTransform="rotate(-9)">
        <g fill="none" stroke-linecap="round">
          <path d="M5 8q11-3 23-2m22 13 21-2M13 28l9-1" stroke="#c1d0bb" stroke-width="1.3" opacity=".53"/>
          <path d="M39 31q6-1 15-1m16-23 9-1" stroke="#244b54" opacity=".65"/>
        </g>
      </pattern>
      <g id="trail-hoof" fill="currentColor">
        <path d="M-1.4 8C-4.4 9-8.4 6.8-8.3 2.2C-8.3-2.4-5.7-6.5-3.1-9.3C-2.1-6.2-1.1-1.3-1.1 2.1Z"/>
        <path d="M1.3 8C4.9 8.8 8.1 5.9 7.9 1.8C7.5-2.8 5.3-6.8 2.4-9.3C1.6-6.3.8-1.6 1 2.5Z"/>
        <path d="M-6.8 9.2q-1.9 2.3-1.3 3.5 2.3-.4 3.2-2.5zm12.1 1q1.5 2 3.3 2.2.3-1.7-1.2-3.5z" opacity=".63"/>
        <path d="M-6 .5q.2-3.5 2.3-6m7.5.6Q5.8-2.4 6-.1" fill="none" stroke="#d5caa3" stroke-width=".8" opacity=".6"/>
      </g>
      <g id="trail-leaf">
        <path d="M0 0C2-4 12-10 23-7 19 .4 9 3 0 0Z" fill="#657757"/>
        <path d="M2-.2q12-2 19-6" fill="none" stroke="#c9c58c" stroke-width=".85"/>
      </g>
      <g id="trail-willow">
        <g stroke="#4d543e" stroke-linecap="round" fill="none">
          <path d="M0 0Q31-7 53-29T104-63" stroke-width="3.2"/>
          <path d="M30-14q9-15 8-29m12 19q22-1 39-12M66-41q5-12 3-24m13 15 23-4" stroke-width="1.75"/>
        </g>
        <use href="#trail-leaf" transform="translate(15 -6) rotate(-60)"/><use href="#trail-leaf" transform="translate(25 -12) rotate(5)"/>
        <use href="#trail-leaf" transform="translate(37 -30) rotate(-73) scale(.73)"/><use href="#trail-leaf" transform="translate(36 -24) rotate(-10) scale(.7)"/>
        <use href="#trail-leaf" transform="translate(51 -27) rotate(15)"/><use href="#trail-leaf" transform="translate(65 -39) rotate(-110) scale(.76)"/>
        <use href="#trail-leaf" transform="translate(73 -47) rotate(-15) scale(.78)"/><use href="#trail-leaf" transform="translate(87 -54) rotate(-85) scale(.67)"/>
        <use href="#trail-leaf" transform="translate(97 -60) rotate(-37) scale(.67)"/>
      </g>
      <g id="trail-sedge" stroke-linejoin="round">
        <path d="M0 0q-7-14-18-22Q-6-18 0-7q-3-16-2-30l5 28q6-18 15-22Q8-17 5-4q11-10 21-13L6 0Z" fill="#8b895b"/>
        <path d="M-3 0q-11-9-21-12 14 0 23 8m4 3 7-27-3 25" fill="#5f7052"/>
      </g>
      <g id="trail-calf">
        <path d="M20 40q3 10-4 20l-7 8-5 15 5 1 7-14 12-7 8-20m19-1 6 18-3 14 1 9h6l1-10 5-15-2-17Z" fill="#674b38"/>
        <path d="M15 24C24 18 37 19 48 21 56 22 63 21 66 17L75 7l2-6q5 1 7 7l5-5 1 7q9 4 10 12l7 4-1 6-7 2-13-5-6-1-3 9-9 13-4 10 2 18 2 7-6 1-5-9-1-16-7-12-11-1-9-3-4 10-10 10-1 11-1 10-6 1 1-13-1-12 7-11 2-14-5-8-5-2-3-6Z" fill="#a16d48"/>
        <path d="M7 28q-9 1-13-6Q0 32 8 33l8-2" fill="#76533c"/>
        <path d="M64 24q8-4 13-13-1 10 2 14l7 2-8 2-4 10-10 9 3-12-7 3Z" fill="#d0a36f"/>
        <path d="m87 19 5 .6m6 10 7 .2" fill="none" stroke="#302f2b" stroke-width="2.3" stroke-linecap="round"/>
        <path d="M22 26q17-5 33 0m-34 4q11-2 21 0m-19 4 9 .4m35-9 6-5m0 12 2-3" fill="none" stroke="#e2bb84" stroke-width="1.3" stroke-linecap="round"/>
        <path d="m9 81 5-1 1 5-7 1m54-4 5-.7 2 3-6 2" fill="#384837"/>
      </g>
      <g id="trail-mother">
        <path d="M15 37l-3 15-9 13-2 18 4 1 3-16 13-12 5-15m23-1 8 18-1 15 3 11h4l-2-12 5-15-3-18" fill="#3d4337"/>
        <path d="M8 20q15-7 31-3 15 4 25-1L78 0l1-9q5 2 7 7l3-3 2 7 11 8 6 10-4 4-12-5-9-4-4 14-9 11-5 12 2 18 4 11-6 1-6-12-1-21-8-9-15-1-9-4-5 11-8 10-1 13-2 12-6 1 2-13v-14l8-14 1-9-7-5-6-5-2-5Z" fill="#6e5740"/>
        <path d="M61 20 77 3q-4 12 3 16l8 2-10 5-7 13-8 7 3-12-7 2Z" fill="#dac59c"/>
        <path d="M79 1q-7-10-6-22 0-5 2-9m-2 14-6-2-4-5m11 4 6-6 1-8m3 33q7-8 5-18l-1-7m2 11 6-8" fill="none" stroke="#5c523c" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M8 22q-8 2-12-3 1 8 13 8m84-16 4 .8" fill="none" stroke="#474333" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M22 22q13-2 28 1m-27 3 10 .5m39-5 4-7" fill="none" stroke="#b6996c" stroke-width="1.3" stroke-linecap="round"/>
      </g>
    </defs>
    <rect width="1024" height="410" fill="#517883"/>
    <path d="M694-10q44 55 16 96c-21 30-3 49 42 62 79 24 125 51 66 99-40 33-112 46-140 86-20 26-30 52-82 83h129c28-23 45-63 77-82 58-34 127-32 164-87 42-60-15-91-99-124-67-26-85-49-86-82l-16-51Z" fill="#416371"/>
    <path d="M654-9q67 49 40 93c-25 30-18 52 28 71 41 16 81 34 79 58-3 28-47 52-97 75-45 21-61 58-82 78l-55 49" fill="none" stroke="#96a99d" stroke-width="5" opacity=".7"/>
    <path d="M708 4q35 40 15 76m46 76q77 30 75 63m-36 45c-59 38-108 41-140 94m-18 17-43 39M899 153q66 22 81 51" fill="none" stroke="#aac0b2" stroke-width="2" stroke-linecap="round"/>
    <rect width="1024" height="410" fill="url(#trail-water-grain)"/>
    <use href="#trail-near-ground" fill="#b6a477" stroke="#d6c49a" stroke-width="7"/>
    <use href="#trail-far-ground" fill="#a8986d" stroke="#dbcca4" stroke-width="6"/>
    <g clip-path="url(#trail-shore-clip)">
      <path d="M-16 58Q102 117 202 83t196-14q83 9 155 0t106-33L623-11H0Zm-5 265q39-48 103-47 53 1 108-29-29 32-63 44t-72 54l-76 44Zm273 100q53-59 110-67c104-13 141-40 162-64-16 32-36 58-80 79-34 17-76 21-110 52Z" fill="#a09b6c"/>
      <path d="M-23 20q82 41 156 24T301-7H-23ZM-13 401q94-55 153-46 68 11 168-28-33 34-96 55-43 14-75 38Z" fill="#8c9165"/>
      <path d="M-2 322q76-26 142-73t152-58c84-21 128-57 177-59q-43 15-79 40-49 32-118 39t-143 68q-54 43-131 64Z" fill="#c7b587"/>
      <path d="M842-16q13 64 94 91 59 18 95 46v38q-36-30-111-56-91-33-115-119Z" fill="#8d9065"/>
      <path d="M330 413q103-23 173-67t88-66q-14 46-54 87t-90 59Z" fill="#908c63"/>
      <rect width="1024" height="410" fill="url(#trail-soil-grain)"/>
      <g fill="none" stroke="#726a49" stroke-width="1.35" opacity=".57" stroke-linecap="round">
        <path d="M-5 151q41 11 98-1t77-22m42-14 36-6m-64 81q66-45 124-47m-31-32q48-16 95-11m168 4q32 3 56-8M56 369q45-23 83-20m20-7q21-6 37-13m140-40q31-15 70-17m31-29 29-5M853 38q9 12 30 18m23 38 43 12"/>
        <path d="M489 377q27-16 52-41m15-15 12-13m39-30q23-15 47-24M32 182q32 3 61-3"/>
      </g>
      ${willowStands}
      ${reedStands}
    </g>
    <g fill="#48554c"><path d="m739 279 7-4 13 1 3 3-12 3z"/><path d="m783 265 9-4 17 2 4 4-21 3Z"/><path d="m705 299 4-3 8-.3 3 2-6 2Z"/></g>
    <g fill="none" stroke="#b8cabb" stroke-linecap="round"><path d="m743 282 12 1 10-3m22-12q13 5 26-1m-106 34 8 .4" /></g>
    <g>${tracks}</g>
    <g transform="translate(890 29) scale(-.72 .72)"><use href="#trail-mother"/></g>
    <g class="trail-calf-arrival"><g transform="translate(606 110) scale(1.16)"><use href="#trail-calf"/></g></g>
  </svg>
  <figcaption class="trail-caption">
    <span><svg viewBox="-12 -13 24 29" aria-hidden="true"><use href="#trail-hoof"/></svg>[MOTHER_TRACK_LABEL]</span>
    <span><svg class="trail-key-calf" viewBox="-12 -13 24 29" aria-hidden="true"><use href="#trail-hoof"/></svg>[CALF_TRACK_LABEL]</span>
  </figcaption>
</figure>`;
