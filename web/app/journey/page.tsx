import { seo } from '../../lib/seo'
import StoryScroll from '../../components/StoryScroll'
import { ChannelCards } from '../../components/Channels'

export const metadata = seo('/journey', 'Our story', 'Follow FullStack Aspirant from software development to general studies through short videos, notes and questions.')

export default function JourneyPage() {
  return <><h1>Our story</h1><StoryScroll/><ChannelCards/></>
}
