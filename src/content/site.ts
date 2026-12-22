export const site = {
  title: 'Behind the Glass',
  shortTitle: 'The Glass',
  tagline: 'Weird stories from rooms that should have stayed locked.',
  description:
    'A modern archive of unsettling fiction, house notes, and things that press against the other side of the pane.',
  storiesHeading: 'The archive',
  featuredHeading: 'Tonight’s reading',
  houseHeading: 'House rules',
} as const

export const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/stories', label: 'Stories', end: false },
  { to: '/house', label: 'The house', end: false },
] as const
