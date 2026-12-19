export const channels = {
  youtube: {
    name: 'YouTube',
    handle: '@fullstackaspirant-j7h',
    url: 'https://www.youtube.com/@fullstackaspirant-j7h',
    description: 'Follow a coding walkthrough or take a closer look at a general studies topic.',
    feature: process.env.YOUTUBE_VIDEO_ID
  },
  instagram: {
    name: 'Instagram',
    handle: '@fullstackaspirant',
    url: 'https://www.instagram.com/fullstackaspirant/',
    description: 'Explore short explanations and save visual notes for your next revision session.',
    feature: process.env.INSTAGRAM_POST_ID
  }
}
export type Platform = keyof typeof channels
