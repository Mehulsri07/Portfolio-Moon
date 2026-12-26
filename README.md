# Mehul Srivastava's portfolio

My portfolio for DevOps and SRE roles. The home page is a borehole: you drill down through the ground, and each layer is a project.

**Live site:** [mehulsri07.github.io/Portfolio-Moon](https://mehulsri07.github.io/Portfolio-Moon/)

## What's here

- **Home page:** tools, LoadLab, IntelliOps, StrataField, other projects, about and photography, with small demos you can run. The drill, the seams between layers and the demos are plain JavaScript and Canvas.
- **Projects, case studies and notes:** full write-ups for LoadLab and StrataField, and short technical notes.
- **Lately on GitHub:** the newest merged pull requests, fetched when the page loads, with a static list as the fallback.
- **Reduced motion:** with that system setting on, everything still works but nothing moves by itself.
- **Site checks:** every push checks links and runs Lighthouse audits.
- **Image pipeline:** a GitHub Actions workflow converts new gallery photos to WebP.

No framework, no build step and no dependencies. The only outside file is the Archivo font.

## Structure

```text
index.html            the borehole
css/home.css          home page styles
css/pages.css         every other page
js/borehole.js        the drill, the seams and the demos
js/lately.js          newest merged pull requests
js/releases.js        latest StrataField release
pages/                projects, case studies, notes, photography (about and contact redirect home)
data/photos.json      gallery titles and descriptions
Images/, assets/      photos, screenshots, favicon and link preview
resume/               LaTeX source for Mehul_Resume_.pdf
scripts/              convert_images.py (JPG to WebP)
.github/workflows/    convert-images.yml, site-checks.yml
```

The repository is still called Portfolio-Moon because the site used to open on a 3D moon.

## Running it locally

```bash
git clone https://github.com/Mehulsri07/Portfolio-Moon.git
cd Portfolio-Moon
python -m http.server 8000
```

Then open http://localhost:8000.
