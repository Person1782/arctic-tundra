// Replace complete tokens here. Text is escaped before being inserted into HTML.
export const interfaceText = {
  title: '[SITE_TITLE]',
  brand: '[FIELD_ATLAS_TITLE]',
  index: '[CHAPTER_INDEX]',
  closeIndex: '[CLOSE_CHAPTER_INDEX_LABEL]',
  indexHeading: '[CHAPTER_INDEX_HEADING]',
  indexNav: '[CHAPTER_NAVIGATION_LABEL]',
  skip: '[SKIP_TO_STORY_LABEL]',
  home: '[RETURN_TO_OPENING_LABEL]',
  scroll: '[SCROLL_INSTRUCTION]',
  caption: '[LANDSCAPE_CAPTION]',
  landscapeAlt: '[OPENING_LANDSCAPE_DESCRIPTION]',
  closingAlt: '[CLOSING_LANDSCAPE_DESCRIPTION]',
  region: '[REGION_LABEL]',
  locatorAlt: '[REGIONAL_LOCATOR_MAP_DESCRIPTION]',
  mapCaption: '[MAP_REGION_LABEL]',
  summer: '[SUMMER_LABEL]',
  winter: '[WINTER_LABEL]',
  summerAlt: '[SUMMER_LANDSCAPE_DESCRIPTION]',
  winterAlt: '[WINTER_LANDSCAPE_DESCRIPTION]',
  middleSeason: '[SEASONAL_TRANSITION_LABEL]',
  seasonRange: '[SEASON_COMPARISON_CONTROL_LABEL]',
  landscapeView: '[LANDSCAPE_VIEW_LABEL]',
  studyView: '[CONCEPTUAL_VIEW_LABEL]',
  splitView: '[PARTIAL_STUDY_VIEW_LABEL]',
  studyAlt: '[CONCEPTUAL_LINE_STUDY_DESCRIPTION]',
  changeRange: '[LANDSCAPE_STUDY_CONTROL_LABEL]'
};

export const chapters = [
  { id: 'opening', heading: '[HERO_TITLE]', body: '[HERO_SUBTITLE]', label: '[BIOME_LABEL]' },
  { id: 'location', heading: '[LOCATION_HEADING]', body: '[LOCATION_BODY]', label: '[GEOGRAPHY_LABEL]' },
  { id: 'seasons', heading: '[SEASONS_HEADING]', body: '[SEASONS_BODY]', label: '[SEASONAL_STUDY_LABEL]' },
  { id: 'plants', heading: '[PLANT_HEADING]', body: '[PLANT_ADAPTATION_BODY]', label: '[BOTANICAL_STUDY_LABEL]' },
  { id: 'animals', heading: '[ANIMAL_HEADING]', body: '[ANIMAL_ADAPTATION_BODY]', label: '[WILDLIFE_STUDY_LABEL]' },
  { id: 'ecology', heading: '[FOOD_WEB_HEADING]', body: '[FOOD_WEB_EXPLANATION]', label: '[ECOLOGY_STUDY_LABEL]' },
  { id: 'ground', heading: '[BELOW_GROUND_HEADING]', body: '[BELOW_GROUND_BODY]', label: '[SOIL_STUDY_LABEL]' },
  { id: 'community', heading: '[COMMUNITY_HEADING]', body: '[COMMUNITY_SECTION_BODY]', label: '[COMMUNITY_STUDY_LABEL]' },
  { id: 'change', heading: '[ENVIRONMENTAL_CHANGE_HEADING]', body: '[ENVIRONMENTAL_CHANGE_BODY]', label: '[CHANGE_STUDY_LABEL]' },
  { id: 'closing', heading: '[CLOSING_HEADING]', body: '[FINAL_TAKEAWAY]', label: '[CLOSING_REGION_LABEL]' }
];
