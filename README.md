# MaxAlign Dental website

Static site for maxaligndental.com (MaxAlign Dental Clinic, Marathahalli, Bengaluru).

- `public/` is the finished site. Vercel serves this folder as it is. There is no build step.
- `generator/` holds the Python scripts and content that produce `public/`.
- `vercel.json` sets clean addresses (`/services/dental-implants`), the redirects from old addresses, and caching.
- `landingpage/` is the 2023 Next.js landing page. It is no longer used and is kept only for reference.

## Deploy on Vercel

1. Import this repository as a new Vercel project.
2. Framework preset: Other. Root directory: the repository root. Leave build and install commands empty. Node.js version: 22.x (18.x is discontinued on Vercel and fails the build).
3. Add the domains `maxaligndental.com` and `www.maxaligndental.com` to the project.

## Change content and rebuild

```
cd generator
PROD=1 python3 gen.py ../public
cp -r assets/. ../public/assets/
```

- Treatments, clinic details and hours: `content.py`
- Blog posts: `blog.py` (new posts) and `imported/` (posts carried over from the old site)
- Page templates: `gen.py`. Styles and scripts: `assets/`

Booking opens WhatsApp with a prefilled message. The site pushes `booking_start`, `booking_request`, `click_call` and `click_whatsapp` events to `dataLayer`; add a Google Tag Manager or Google Analytics tag to record them.

## Ad landing pages and booking flow (`/book/...`)

One page per Google Ads ad group: `/book/root-canal`, `/book/dental-implants`, `/book/cavity-filling`, `/book/braces`, `/book/clear-aligners`, `/book/invisalign`, `/book/wisdom-tooth-removal` and `/book/dentist` (catch-all). Each page walks the visitor through two one-tap questions, their likely treatment plan with a patient story, the doctor and clinic, a day and time, and name and mobile, then opens WhatsApp with the request filled in. Anyone who says they are in pain skips straight to the earliest times.

- The pages are `noindex` and not in the sitemap, so they don't compete with the treatment pages in search.
- Words, questions, plans and stories: `generator/funnel/content.json`. Behaviour and styles: `generator/assets/funnel.js` and `funnel.css`. Page shell: `generator/funnel.py` (gen.py runs it).
- New photos: put them in `generator/assets/img/stories/` (JPG, about 1200px wide), then reference them in `content.json`: add clinic photos to `clinic_photos`, set a before/after pair in a story's `compare`, or add a new story and list its id under a treatment's `stories` (one story per answer to question 1). Rebuild as above.
- Extra events pushed to `dataLayer`: `funnel_step` (with `step`), `quiz_answer` and the existing `booking_start` and `booking_request`, each with `treatment`.
