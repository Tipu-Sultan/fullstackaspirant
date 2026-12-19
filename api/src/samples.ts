export interface Lesson {
  slug: string
  topic: string
  title: string
  summary: string
  body: string[]
}

export const lessons: Lesson[] = [
{
  "slug": "api",
  "topic": "Development",
  "title": "What happens when you call an API?",
  "summary": "Follow a request from a button click to a JSON response using this site’s Express backend.",
  "body": [
    "Open /api/v1/lessons/api on the API server. Your browser sends a GET request. The final “api” is a slug, a readable identifier for this lesson.",
    "The router matches /lessons/:slug. A controller reads the slug and asks a service to find the lesson. The service knows how to search the collection without knowing anything about HTTP.",
    "The controller sends 200 with JSON when it finds a match. Replace the slug with unknown and you’ll see 404. A mobile app can use the same status and data to decide which screen to show."
  ]
},
{
  "slug": "rights",
  "topic": "Polity",
  "title": "Who protects fundamental rights?",
  "summary": "Explore two constitutional routes for enforcing rights in India.",
  "body": [
    "Article 32 guarantees the right to move the Supreme Court for enforcement of fundamental rights. The Court can issue orders and writs to enforce them.",
    "Under Article 226, High Courts can issue writs for fundamental rights and for other legal rights too.",
    "Imagine a question asking whether every writ petition must involve a fundamental right. Article 226 gives you a counterexample."
  ]
},
{
  "slug": "rain",
  "topic": "Geography",
  "title": "Why does one side of a mountain get more rain?",
  "summary": "Trace the journey of moist air across the Western Ghats.",
  "body": [
    "During the southwest monsoon, moist winds from the Arabian Sea meet the Western Ghats. As air rises, lower pressure allows it to expand and cool.",
    "When the air cools enough, water vapour condenses into droplets. Rain falls on the windward slopes, removing moisture from the air.",
    "Air descending inland compresses and warms. Relative humidity falls, making clouds less likely. This rain shadow helps explain why parts of the Deccan Plateau are drier than the west coast."
  ]
},
{
  "slug": "salt",
  "topic": "History",
  "title": "Why Gandhi chose salt",
  "summary": "How a household necessity became a symbol of resistance in 1930.",
  "body": [
    "Colonial rules controlled salt production and taxed a necessity used across income groups. A protest against these rules could reach people far beyond political meetings.",
    "In March 1930 Gandhi and his companions left Sabarmati Ashram for Dandi. The journey through villages gave people time to hear the argument and organise.",
    "On 6 April Gandhi broke the salt law at the coast. Making or collecting salt offered others a concrete way to challenge colonial authority openly and peacefully."
  ]
},
{
  "slug": "prices",
  "topic": "Economics",
  "title": "When inflation falls, why are prices still high?",
  "summary": "Separate the price of a basket from the speed at which it changes.",
  "body": [
    "Suppose the same groceries cost ₹100 last year and ₹110 this year. The increase divided by the starting cost is 10%.",
    "Next year inflation drops to 5%. The basket now costs ₹115.50 because the new rate applies to ₹110. Slower inflation is called disinflation.",
    "A fall from ₹110 to ₹108 would mean negative inflation for this basket. Economists use deflation for a sustained decline in the general price level."
  ]
},
{
  "slug": "cache",
  "topic": "Development",
  "title": "How a browser skips a download",
  "summary": "See how an ETag saves bandwidth when content stays the same.",
  "body": [
    "A server can attach an ETag to a response. The browser stores this identifier alongside the cached content.",
    "When revalidating, the browser sends the identifier in If-None-Match. If the representation still matches, the server can reply 304 without resending the body.",
    "Open the Network panel, leave caching enabled and reload a page with an ETag. Look for a conditional request and compare the transferred bytes with the resource size."
  ]
}
]
