'use client'

export default function ContactError() {
  return <article>
    <h1>Contact us</h1>
    <p>The form couldn’t load. You can still reach us at <a href="mailto:aspirantfullstack@gmail.com">aspirantfullstack@gmail.com</a>.</p>
    <button onClick={() => window.location.reload()}>Reload form</button>
  </article>
}
