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
