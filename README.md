# Portfolio-Moon 🌙

My portfolio for DevOps and SRE roles: selected projects, case studies and notes behind a 3D moon, plus a photography gallery.

**Live site:** [mehulsri07.github.io/Portfolio-Moon](https://mehulsri07.github.io/Portfolio-Moon/)

---

## 🚀 Features

- **3D moon landing:** a Three.js scene with a lit, textured moon model (glTF) over a field of stars.
- **Home page:** what I'm looking for, three selected projects, About and Contact, while the moon parks on the right edge. The text shows first; the moon loads after it.
- **Projects, case studies and notes:** StrataField and LoadLab have full write-ups, with short technical notes alongside.
- **Site checks:** every push checks links and runs Lighthouse audits.
- **Automated image pipeline:** a GitHub Actions workflow converts new gallery photos to WebP whenever `Images/Portfolio_Creativity/` or `data/photos.json` changes.

---

## 🛠️ Tech Stack

- **Core:** HTML5, CSS3, JavaScript (ES modules)
- **3D:** Three.js (GLTF moon model, custom lighting, starfield)
- **Animation:** Canvas API (digital rain, cursor trail)
- **Hosting & CI:** GitHub Pages, GitHub Actions (Python WebP conversion)

---

## 📁 Project Structure

```text
Portfolio-Moon/
├── index.html            # 3D moon landing page
├── pages/                # projects, case studies, notes, photography (about/contact redirect home)
├── js/                   # Three.js scene, starfield, hover effects, transitions
├── resume/               # LaTeX source for Mehul_Resume_.pdf
├── css/                  # style.css (landing), pages.css (shared by sub-pages)
├── assets/               # Moon model (.glb), texture, favicon
├── Images/               # Profile picture and creative portfolio photos
├── data/photos.json      # Gallery metadata
├── scripts/              # convert_images.py (JPG to WebP)
└── .github/workflows/    # convert-images.yml, site-checks.yml
```

---

## 💻 Running locally

The site uses ES modules, so serve it over HTTP instead of opening the file directly:

```bash
git clone https://github.com/Mehulsri07/Portfolio-Moon.git
cd Portfolio-Moon
python -m http.server 8000
```

Then open http://localhost:8000.
