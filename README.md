# SkillSphere

SkillSphere is a production-ready static website for role-based career analysis.  
It includes:

- Authentication flow with local persistence (demo mode included)
- Skill management and role-gap analysis
- Personalized roadmap generation and JSON export
- Responsive UI with accessibility improvements
- PWA support (`manifest.webmanifest` + `sw.js`)
- Deployment assets (`404.html`, `robots.txt`, `sitemap.xml`, `netlify.toml`)

## Project Structure

```
.
|-- index.html
|-- 404.html
|-- assets/
|   |-- css/styles.css
|   |-- js/data.js
|   |-- js/app.js
|   `-- icons/
|-- manifest.webmanifest
|-- sw.js
|-- robots.txt
|-- sitemap.xml
`-- netlify.toml
```

## Run Locally

Requirements:
- Python 3
- Node.js (for syntax check script)

Commands:

```bash
npm run check
npm start
```

Then open `http://localhost:4173`.

## Deploy

This project is static and can be deployed to:
- Netlify (config included in `netlify.toml`)
- Vercel
- GitHub Pages
- Any CDN/static host

## Important Post-Deploy Updates

Before going live, replace the placeholder domain in:

- `index.html` (`og:url`)
- `robots.txt` (`Sitemap`)
- `sitemap.xml` (`loc`)

## Demo Account

- Email: `demo@skillsphere.app`
- Password: `demo1234`
