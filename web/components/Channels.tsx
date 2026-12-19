import { connection } from 'next/server'
import { read } from '../app/data'
import { embedLink, type Entry } from '../lib/showcase'
import { ArrowUpRight, Instagram, Youtube, Heart, Bookmark, Play, Sparkles, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { channels, type Platform } from '../lib/channels'

function ChannelArt({ platform }: { platform: Platform }) {
  const video = platform === 'youtube'
  return <div aria-hidden className={'channelArt ' + platform}>
    <span className="disc"/>
    <span className="screen">
      {video ? <Play size={58} fill="white"/> : <Instagram size={68}/>}
      {video && <span className="track"/>}
    </span>
    <span className="sticker">{video ? <Youtube size={30}/> : <Heart size={28} fill="#ff7979"/>}</span>
    <span className="sticker right">{video ? <Sparkles size={28}/> : <Bookmark size={28}/>}</span>
  </div>
}

export function SocialLink({ platform }: { platform: Platform }) {
  const channel = channels[platform]
  return <a className={'button inlineIcon ' + platform} href={channel.url} target="_blank" rel="noopener noreferrer">
    {platform === 'youtube' ? <><Youtube size={21}/> Watch on YouTube</> : <><Instagram size={21}/> Follow on Instagram</>} <ArrowUpRight size={18}/>
  </a>
}

export function ChannelCards() {
  return <div className="pair">
    {(['youtube', 'instagram'] as const).map(key => {
      const channel = channels[key]
      return <Link className={'panel ' + key} key={key} href={'/' + key}>
        <ChannelArt platform={key}/>
        <small>{channel.handle}</small>
        <h2 className="row">{channel.name}<ArrowUpRight/></h2>
        <p>{channel.description}</p>
      </Link>
    })}
  </div>
}

export async function ChannelPage({ platform }: { platform: Platform }) {
  await connection()
  const collection = await read<{ items: Entry[] }>('showcase/' + platform).catch(() => null)
  const { name, handle, description, feature } = channels[platform]
  const video = platform === 'youtube'
  const valid = feature && (video ? /^[\w-]{11}$/ : /^[\w-]{5,32}$/).test(feature)
  const src = video ? 'https://www.youtube-nocookie.com/embed/' + feature
    : 'https://www.instagram.com/p/' + feature + '/embed/'
  return <article>
    <ChannelArt platform={platform}/>
    <small>{handle}</small><h1>{name}</h1><p>{description}</p>
    <SocialLink platform={platform}/>
    {collection?.items.map(entry => {
      const embed = embedLink(platform, entry.url)
      return <section key={entry._id} className="mediaEntry">
        <h2>{entry.title}</h2>
        {entry.description && <p>{entry.description}</p>}
        {embed && <iframe className={platform} loading="lazy" title={entry.title} src={embed}
          allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>}
        <a href={entry.url} target="_blank" rel="noopener noreferrer">Open on {name} <ArrowUpRight/></a>
      </section>
    })}
    {!collection && <p>Posts are currently unavailable. Visit the channel directly above.</p>}
    {!collection?.items.length && valid && <iframe className={platform} title={'Featured on ' + name} src={src}
      loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>}
    <h2>Keep learning</h2>
    <Subjects/>
  </article>
}

export function Subjects() {
  return <div className="chips">
    {['Development', 'Polity', 'Geography', 'History', 'Economics'].map(topic =>
      <Link key={topic} href={'/lessons?topic=' + topic}>{topic} <ArrowRight size={16}/></Link>)}
  </div>
}
