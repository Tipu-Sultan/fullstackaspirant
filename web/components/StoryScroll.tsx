'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowUpRight, Bookmark, Play } from 'lucide-react'
import Art from '../app/art'

const chapters = [
  { topic: 'Development', title: 'One tap, one API call', label: '01 / Build', text: 'Tap Search. Follow the request through a browser, a server and a database, then see how the answer gets back to your screen.', href: '/youtube', link: 'Explore YouTube' },
  { topic: 'Polity', title: 'Which court can help?', label: '02 / Revise', text: 'Article 32 or Article 226? Save a comparison of the remedies available through the Supreme Court and High Courts.', href: '/instagram', link: 'Explore Instagram' },
  { topic: 'Geography', title: 'Follow the monsoon', label: '03 / Test yourself', text: 'Trace a journey from the west coast to the Deccan. Why does the rain ease after the mountains? Check your answer in the notes.', href: '/lessons?topic=Geography', link: 'Read the notes' }
]

function Frame({ index, progress }: { index: number, progress: MotionValue<number> }) {
  const chapter = chapters[index]
  const distance = useTransform(progress, v => v * 2 - index)
  const opacity = useTransform(distance, [-.66,-.32,.32,.66], [0,1,1,0])
  const y = useTransform(distance, [-1,-.32,.32,1], ['90%','0%','0%','-90%'])
  const rotate = useTransform(distance, [-1,0,1], [10,0,-10])
  const Icon = index === 0 ? Play : Bookmark
  return <motion.div className="storyFrame" style={{ opacity, y, rotate }}>
    <div className="row"><small>FullStack Aspirant</small><Icon/></div>
    <Art topic={chapter.topic}/>
    <strong>{chapter.title}</strong>
  </motion.div>
}

export default function StoryScroll() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  return <div id="story">
    <small>Inside FullStack Aspirant</small>
    <h2>From a line of code to a line in the Constitution.</h2>
    <div className="storyGrid" ref={ref}>
      <div className="storyStage" aria-hidden="true">
        {chapters.map((item, index) => <Frame index={index} key={item.topic} progress={scrollYProgress}/>)}
        <motion.div className="storyMeter" style={{ scaleX: scrollYProgress }}/>
      </div>
      <div>{chapters.map(chapter => <div className="chapter" key={chapter.topic}>
        <small>{chapter.label}</small>
        <h3>{chapter.title}</h3><p>{chapter.text}</p>
        <Link href={chapter.href}>{chapter.link} <ArrowUpRight/></Link>
      </div>)}</div>
    </div>
  </div>
}
