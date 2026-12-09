// Page text and accessible labels are editorial placeholders.
export const interfaceText = {
  title: '[SITE_TITLE]',
  brand: '[STORYBOOK_TITLE]',
  index: '[CHAPTER_INDEX]',
  closeIndex: '[CLOSE_CHAPTER_INDEX_LABEL]',
  indexHeading: '[CHAPTER_INDEX_HEADING]',
  indexNav: '[CHAPTER_NAVIGATION_LABEL]',
  skip: '[SKIP_TO_STORY_LABEL]',
  home: '[RETURN_TO_OPENING_LABEL]',
  scroll: '[SCROLL_INSTRUCTION]',
  landscapeAlt: '[MOTHER_AND_CALF_AT_DAWN_DESCRIPTION]',
  closingAlt: '[MOTHER_AND_CALF_REUNION_DESCRIPTION]',
  locatorAlt: '[REGIONAL_LOCATOR_MAP_DESCRIPTION]',
  mapCaption: '[MAP_REGION_LABEL]',
  thawStart: '[EARLY_THAW_LABEL]',
  thawEnd: '[LATER_THAW_LABEL]',
  thawStartAlt: '[PAIR_IN_PATCHY_SNOW_DESCRIPTION]',
  thawEndAlt: '[PAIR_ON_THAWED_TUNDRA_DESCRIPTION]',
  middleSeason: '[SEASONAL_TRANSITION_LABEL]',
  seasonRange: '[SEASON_COMPARISON_CONTROL_LABEL]',
  bank: '[NEAR_BANK_LABEL]',
  crossing: '[RIVER_CROSSING_LABEL]',
  bankAlt: '[CALF_AND_MOTHER_ON_OPPOSITE_BANKS_DESCRIPTION]',
  crossingAlt: '[CALF_WADING_TOWARD_MOTHER_DESCRIPTION]',
  firstStep: '[FIRST_HOOF_IN_WATER_LABEL]',
  firstStepAlt: '[CALF_TESTING_WATER_WITH_ONE_HOOF_DESCRIPTION]',
  crossingRange: '[ADVANCE_RIVER_CROSSING_CONTROL_LABEL]',
  birdAlt: '[CALF_PASSING_WILLOW_PTARMIGAN_DESCRIPTION]',
  landscapeView: '[LANDSCAPE_VIEW_LABEL]',
  studyView: '[CONCEPTUAL_VIEW_LABEL]',
  studyAlt: '[CONCEPTUAL_LINE_STUDY_DESCRIPTION]'
};

export const chapters = [
  { id: 'opening', heading: '[HERO_TITLE]', body: '[HERO_SUBTITLE]', label: '[CARIBOU_STORY_LABEL]' },
  { id: 'location', heading: '[VALLEY_TRAILHEAD_HEADING]', body: '[MOTHER_AND_CALF_DEPARTURE_PASSAGE]', label: '[LOCATION_HEADING]' },
  { id: 'seasons', heading: '[THAW_HEADING]', body: '[THAWED_TRAIL_PASSAGE]', label: '[SEASONS_HEADING]' },
  { id: 'plants', heading: '[HOOFPRINTS_HEADING]', body: '[CALF_FOLLOWING_TRACKS_PASSAGE]', label: '[WILLOW_TRAIL_LABEL]' },
  { id: 'ecology', heading: '[WILLOW_BIRD_HEADING]', body: '[PTARMIGAN_ENCOUNTER_PASSAGE]', label: '[ECOLOGICAL_CONNECTIONS_LABEL]' },
  { id: 'animals', heading: '[RIVERBANK_HEADING]', body: '[CALF_HESITATION_PASSAGE]', label: '[MOTHER_ACROSS_RIVER_LABEL]' },
  { id: 'ground', heading: '[SOFT_GROUND_HEADING]', body: '[CALF_TESTING_BANK_PASSAGE]', label: '[BELOW_GROUND_LABEL]' },
  { id: 'community', heading: '[SHARED_RIVER_HEADING]', body: '[COMMUNITY_SECTION_BODY]', label: '[PEOPLE_AND_PLACE_LABEL]' },
  { id: 'change', heading: '[CROSSING_HEADING]', body: '[CALF_CROSSING_PASSAGE]', label: '[RIVER_CROSSING_LABEL]' },
  { id: 'closing', heading: '[CLOSING_HEADING]', body: '[FINAL_TAKEAWAY]', label: '[REUNION_LABEL]' }
];

export const fieldNotes = {
  location: ['[MAP_FIELD_NOTE_LABEL]', '[LOCATION_BODY]'],
  seasons: ['[SEASON_FIELD_NOTE_LABEL]', '[SEASONS_BODY]'],
  plants: ['[WILLOW_FIELD_NOTE_LABEL]', '[PLANT_ADAPTATION_BODY]'],
  ecology: ['[FOOD_WEB_FIELD_NOTE_LABEL]', '[FOOD_WEB_EXPLANATION]'],
  animals: ['[CARIBOU_FIELD_NOTE_LABEL]', '[ANIMAL_ADAPTATION_BODY]'],
  community: ['[COMMUNITY_IMAGE_NOTE_LABEL]'],
  change: ['[ENVIRONMENTAL_CHANGE_FIELD_NOTE_LABEL]', '[ENVIRONMENTAL_CHANGE_BODY]']
};
