import { ArrowDown } from 'lucide-react'
import StudyNotes from '../components/StudyNotes'
import LandingMotion from '../components/LandingMotion'
import StoryScroll from '../components/StoryScroll'
import { seo } from '../lib/seo'
import Art from './art'
import { ChannelCards, SocialLink } from '../components/Channels'
import { QuickReads, SubjectShelf } from '../components/Portfolio'

export const metadata = seo('/', 'FullStack Aspirant · Code & general studies', 'Watch programming walkthroughs on YouTube, follow study notes on Instagram and explore Indian polity, geography, history and economics.')

export default function Home() {
  return <LandingMotion>
    <div className="hero launchHero">
      <div>
        <small className="launchBadge"><i/> Software Developer &amp; Aspirant</small>
        <h1>Learn to code.<br/>Understand<br/>the <em>world.</em></h1>
        <p>FullStack Aspirant brings software development and general studies together. Watch a walkthrough, save a revision note, then try a question.</p>
        <div className="launchActions">
          <SocialLink platform="youtube"/>
          <SocialLink platform="instagram"/>
        </div>
        <a className="inlineIcon scrollHint" href="#story"><ArrowDown/> Explore the story</a>
      </div>
      <Art topic="hero"/>
    </div>
    <StoryScroll/>
    <section id="channels"><small>Choose a channel</small><h2>Watch, save and revisit</h2><ChannelCards/></section>
    <SubjectShelf/>
    <StudyNotes/>
    <QuickReads/>
  </LandingMotion>
}
