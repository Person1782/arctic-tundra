import { readFileSync } from 'node:fs';
export const research = JSON.parse(readFileSync(new URL('./research.json', import.meta.url), 'utf8'));

// The film uses excerpts from the research. Unprovided editorial labels are placeholders.
export const interfaceText = {
  title: research.title,
  brand: 'Arctic Tundra',
  index: 'Contents',
  closeIndex: '[CLOSE_CHAPTER_INDEX_LABEL]',
  indexHeading: 'Contents',
  indexNav: 'Contents',
  skip: '[SKIP_TO_STORY_LABEL]',
  home: 'Arctic Tundra',
  scroll: '[SCROLL_INSTRUCTION]',
  locatorAlt: '[REGIONAL_LOCATOR_MAP_DESCRIPTION]',
  mapCaption: '[MAP_REGION_LABEL]',
  thawStart: '[EARLY_THAW_LABEL]',
  thawEnd: '[LATER_THAW_LABEL]',
  thawStartAlt: '[PAIR_IN_PATCHY_SNOW_DESCRIPTION]',
  thawEndAlt: '[PAIR_ON_THAWED_TUNDRA_DESCRIPTION]',
  bankAlt: '[CALF_AND_MOTHER_ON_OPPOSITE_BANKS_DESCRIPTION]',
  landscapeView: '[LANDSCAPE_VIEW_LABEL]',
  studyView: '[CONCEPTUAL_VIEW_LABEL]',
  studyAlt: '[CONCEPTUAL_LINE_STUDY_DESCRIPTION]'
};

// Each shot links to the group's question that explains what the audience sees.
const shots = [
  ['opening', 1, 1, 'Arctic Tundra'],
  ['location', 3, 1],
  ['seasons', 4, 4, 'The Ice-Snow Albedo Feedback'],
  ['plants', 5, 3, 'Vegetation & Landscape'],
  ['ecology', 6, 4],
  ['animals', 6, 2, 'Migratory tundra caribou'],
  ['ground', 4, 4],
  ['community', 7, 2],
  ['change', 5, 4],
  ['closing', 8, 4]
];
export const chapters = shots.map(([id, sectionNumber, questionNumber, excerpt]) => {
  const section = research.sections[sectionNumber - 1];
  const [label, title] = section.title.split(': ');
  return {
    id, label: id === 'opening' ? 'Research' : label, heading: excerpt || title, body: '',
    research: id === 'opening' ? '#research' : '#' + section.id + '-q' + questionNumber,
    question: section.questions[questionNumber - 1], sectionTitle: section.title
  };
});

export const film = {
  duration: 40,
  starts: [0, 3.3, 6.2, 9, 12, 16, 21, 24, 26, 35.7],
  title: '[FILM_TITLE]',
  description: '[CONTINUOUS_CARIBOU_FILM_DESCRIPTION]',
  play: '[PLAY_FILM_LABEL]',
  pause: '[PAUSE_FILM_LABEL]',
  replay: '[REPLAY_FILM_LABEL]',
  retry: '[RETRY_FILM_LABEL]',
  unavailable: '[FILM_UNAVAILABLE_MESSAGE]',
  timeline: '[FILM_TIMELINE_LABEL]',
  chapters: '[FILM_CHAPTERS_LABEL]',
  notes: '[FIELD_NOTES_LABEL]',
  closeNotes: '[CLOSE_FIELD_NOTES_LABEL]',
  noteHeading: 'Research',
  fullFile: '[OPEN_FILM_LABEL]',
  portrait: 'assets/tundra-portrait.mp4',
  wide: 'assets/tundra-wide.mp4'
};
