import { seo } from '../../lib/seo'
import ContactForm from '../../components/ContactForm'
import { JourneyLink } from '../../components/Journey'


export const metadata = seo('/contact', 'Contact FullStack Aspirant', 'Contact FullStack Aspirant about a software project, a study question or a collaboration.')

export default function Contact() {
  const origin = new URL(process.env.API_URL || 'http://localhost:4000').origin
  return <section className="contact">
    <div>
      <small>FullStack Aspirant</small>
      <h1>Contact <em>us.</em></h1>
      <p>Have a study question, a correction to the notes or an idea for the next video? Send a message.</p>
      <a href="mailto:aspirantfullstack@gmail.com">aspirantfullstack@gmail.com</a>
      <p>Your message goes straight to the channel inbox.</p>
      <JourneyLink/>
    </div>
    <ContactForm endpoint={origin + '/api/v1/contact'}/>
  </section>
}
