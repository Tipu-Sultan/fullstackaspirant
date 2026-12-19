import { seo } from '../../lib/seo'
import { JourneyLink, ContactLink } from '../../components/Journey'
import Image from 'next/image'
import { ChannelCards } from '../../components/Channels'

export const metadata = seo('/about', 'About FullStack Aspirant', 'Explore the FullStack Aspirant channels for programming walkthroughs and general studies notes.')

export default function About() {
  return <>
    <article>
      <Image className="portrait" src="/logo.png" width={138} height={138} alt="FullStack Aspirant"/>
      <h1>About FullStack Aspirant</h1>
      <p>FullStack Aspirant brings together videos and notes for people who want to build software and understand the world around them.</p>
      <p>On the development side, we follow code through real applications. In general studies, we explore India’s Constitution, landscapes, history and economy through everyday questions.</p>
      <p>Choose a topic in the lesson library, then join us on YouTube and Instagram.</p>
      <div className="actions"><JourneyLink/><ContactLink/></div>
    </article>
    <ChannelCards/>
  </>
}

