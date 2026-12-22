export type StoryCategory = 'folklore' | 'house' | 'unfinished'

export type Story = {
  slug: string
  title: string
  year: string
  category: StoryCategory
  minutes: number
  warning: string
  summary: string
  body: readonly string[]
}

export const storyCategories: readonly {
  id: 'all' | StoryCategory
  label: string
}[] = [
  { id: 'all', label: 'All tales' },
  { id: 'folklore', label: 'Folklore' },
  { id: 'house', label: 'House notes' },
  { id: 'unfinished', label: 'Unfinished' },
]

export const stories: readonly Story[] = [
  {
    slug: 'hollow-hours',
    title: 'Hollow Hours',
    year: '2024',
    category: 'house',
    minutes: 8,
    warning: '🕯️ Read with a light on.',
    summary: 'A still-life series of rooms that remember their occupants.',
    body: [
      'The clock in the west room does not keep time. It keeps company. At 2:11 the hands rest. At 2:12 they rest again. The household learned not to wind it after the second winter, when the ticking began to answer knocks that no one made.',
      'I photographed the chairs first. They were ordinary chairs, except that each one faced a slightly different door than the blueprints allowed. The long exposures came back with an extra seat at the table, pale as fogged glass, waiting for someone who had not yet arrived and would not leave.',
      'If you stay until the hollow hour, the house offers you a place. It is polite. It pulls the chair out. The polite thing is not to sit.',
    ],
  },
  {
    slug: 'second-breath',
    title: 'Second Breath',
    year: '2025',
    category: 'folklore',
    minutes: 7,
    warning: '👻 Contains recorded knocking.',
    summary: 'Sound sketches taken in stairwells after midnight.',
    body: [
      'The first breath is yours. Count it if that helps. The second breath is the one the stairwell returns, warmer than the air, closer than the landing.',
      'We recorded after the building emptied. Fabric against plaster. A key deciding. Then a pause so complete that the tape itself seemed to lean in. When we played it back, the pause was longer than the room.',
      'Do not answer if something in the recording says your name with your own mouth. That is not an echo. That is a rehearsal.',
    ],
  },
  {
    slug: 'pale-index',
    title: 'Pale Index',
    year: '2025',
    category: 'unfinished',
    minutes: 9,
    warning: '💀 Captions fade on a second reading.',
    summary: 'Printed matter from an archive that should have stayed closed.',
    body: [
      'The index was bound in tissue and stamped with a mark that left no ink, only a chill. Entries were alphabetical until M, then the letters began to sweat and rearrange themselves into names of people still living.',
      'I copied three cards. By morning the first was blank. The second listed my childhood address in a hand I almost recognized. The third asked, very neatly, whether I preferred the lights left on.',
      'The archivist who catalogued the collection is still listed under P for present. If you find your own card, do not correct the spelling. It is already learning you.',
    ],
  },
  {
    slug: 'visitor-light',
    title: 'Visitor Light',
    year: '2026',
    category: 'house',
    minutes: 6,
    warning: '👁️ The figure leans closer when you stop moving.',
    summary: 'An installation that answers only when the room is empty.',
    body: [
      'The pane was frosted from the inside. We hung a single lamp and left. In the morning the frost held two palm prints at shoulder height, as if someone had been waiting for the room to become unoccupied enough to be honest.',
      'Motion sensors stayed quiet. The light, however, leaned. Photographs showed the glow nearer the glass each hour, and a darker shape behind it practicing how to stand like a person.',
      'If you visit, keep walking. The installation is most successful when it believes it is alone with you.',
    ],
  },
  {
    slug: 'the-extra-chair',
    title: 'The Extra Chair',
    year: '2026',
    category: 'folklore',
    minutes: 5,
    warning: '🏚️ Do not set a place for it.',
    summary: 'A supper custom that keeps one seat unclaimed, and occupied.',
    body: [
      'In the houses along the canal, supper is laid for one more than the living. The extra chair faces the window. No one sits there. That is the point, and also the offering.',
      'A cousin of mine turned the chair toward the table as a joke. The soup cooled in a ring around an empty bowl that was no longer empty of attention. Something had begun to eat with the manners of a guest who intends to stay.',
      'Turn the chair back before the plates are cleared. Leave the window latched. Thank the room for the company, even if you did not invite it.',
    ],
  },
  {
    slug: 'rain-that-counts',
    title: 'Rain That Counts',
    year: '2026',
    category: 'unfinished',
    minutes: 7,
    warning: '🦇 The last line is still being written.',
    summary: 'Weather notes from a night the drops arrived in sequence.',
    body: [
      'Ordinary rain is careless. This rain counted. One drop on the sill, a pause, two on the glass, a pause, then a run of numbers too high for weather and too patient for accident.',
      'I wrote the sequence until the page ran out. The next morning the ink had continued onto the wood, tallying toward a total I did not want to reach. Behind the glass, a hand kept time with the count, finger by finger.',
      'If the rain starts numbering your windows, close the curtains and do not finish the sequence. Some storms are only looking for a listener who will answer.',
    ],
  },
]

export function getStory(slug: string): Story | undefined {
  return stories.find((story) => story.slug === slug)
}

export function storiesByCategory(category: 'all' | StoryCategory): readonly Story[] {
  if (category === 'all') {
    return stories
  }

  return stories.filter((story) => story.category === category)
}
