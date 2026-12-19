import { seo } from '../../lib/seo'
import { ChannelPage } from '../../components/Channels'

export const metadata = seo('/instagram', 'Instagram posts', 'Explore short development tips and revision notes from FullStack Aspirant on Instagram.')

export default function Instagram() {
  return <ChannelPage platform="instagram"/>
}
