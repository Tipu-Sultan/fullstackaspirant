import { seo } from '../../lib/seo'
import { ChannelPage } from '../../components/Channels'

export const metadata = seo('/youtube', 'YouTube videos', 'Watch FullStack Aspirant coding walkthroughs and general studies updates from FullStack Aspirant.')

export default function YouTube() {
  return <ChannelPage platform="youtube"/>
}
