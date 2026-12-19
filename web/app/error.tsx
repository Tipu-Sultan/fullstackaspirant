'use client'

export default function PageError({ reset }: { reset: () => void }) {
  return <article>
    <h1>This page couldn’t load</h1>
    <p>Try again or refresh the page to get the latest version.</p>
    <button onClick={reset}>Try again</button>
  </article>
}
