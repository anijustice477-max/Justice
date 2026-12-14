# Justice Web

A responsive website for Justice Web, a web design service focused on U.S. general contractors and construction and remodeling businesses.

## Project files
- `index.html` — page content, SEO metadata, structured data, portfolio, founder profile and enquiry form.
- `styles.css` — responsive layout, typography, colors and interaction states.
- `script.js` — mobile navigation, portfolio filters, reveal effects, current year and WhatsApp enquiry handling.
- `assets/ani-justice-profile.svg` — optimized founder portrait asset used in the About section.

## Deploy
This is a static website. Deploy the repository with Vercel, Netlify, GitHub Pages or another static host. The entry point is `index.html`.

## Enquiry form
The form validates the required fields, then opens WhatsApp with the visitor's enquiry prefilled. The visitor reviews the message and presses Send in WhatsApp. The destination is the business number configured in `script.js` and the contact links in `index.html`.

## Before presenting portfolio work as client results
The portfolio cards are illustrative design concepts. Replace concept names, copy and images with genuine work and obtain permission before presenting client projects, testimonials or performance results. Do not describe illustrative concepts as completed client engagements.

## Publishing checks
- Confirm the WhatsApp number is correct and can receive messages.
- Confirm all third-party project images are available and appropriately licensed.
- Test the navigation, filters and enquiry flow on mobile and desktop.
- Update the canonical and social-preview URLs if the production domain changes.


## Justice Web AI assistant
The site includes a chat interface backed by the Vercel serverless function at `/api/chat`. To enable live AI replies:
1. Create an API key in your OpenAI developer account.
2. In the Vercel project, open **Settings → Environment Variables**.
3. Add `OPENAI_API_KEY` with the secret key as its value for Production (and Preview if desired).
4. Redeploy the site. Keep the key in Vercel only; never put it in HTML or browser JavaScript.

The assistant is configured to answer questions about Justice Web's services, process, illustrative portfolio concepts and contact options. It does not make binding quotes or claim illustrative portfolio concepts are verified client projects.
