import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'FullStack Aspirant',
    short_name: 'FS Aspirant',
    description: 'Software development and general studies in one library.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: '#faf9f3',
    background_color: '#faf9f3',
    icons: [192, 512].map(size => ({
      src: '/icon-' + size + '.png', sizes: size + 'x' + size, type: 'image/png'
    })),
    shortcuts: [
      { name: 'Lesson library', url: '/lessons' },
      { name: 'Projects', url: '/projects' }
    ]
  }
}
