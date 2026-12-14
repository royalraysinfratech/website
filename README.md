# Royal Rays Infratech — Public Website (GitHub Pages)

Static multi-page website for **Royal Rays Infratech** (Precast Concrete Manufacturer — Village Miroli, Daskroi, Ahmedabad, Gujarat).

Built with plain HTML5, CSS3, and Vanilla JavaScript (zero build tools or external frameworks).

## Publishing on GitHub Pages

1. Create a public GitHub repository (e.g., `royal-rays-infratech`).
2. Upload all files inside this folder directly to the repository root so `index.html` is at the top level.
3. Go to **Settings → Pages → Build and deployment**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` and folder `/ (root)`
   - Click **Save**.

## Contact Form Behaviour

On static GitHub Pages hosting, the enquiry form on `contact.html` validates inputs and prepares a pre-addressed email draft (`royalraysinfratech@gmail.com`) along with one-click **Open Email Draft**, **Send via WhatsApp**, and **Copy Enquiry Details** options.

If you later want direct background form submissions, create a free form at [https://formspree.io](https://formspree.io) linked to `royalraysinfratech@gmail.com`, add `action="https://formspree.io/f/<your-id>"` to `<form id="enquiry-form">` in `contact.html`, and update Section 3 of `privacy-policy.html`.
