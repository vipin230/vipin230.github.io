# Vipin Yadav · Engineering portfolio

Static GitHub Pages site for https://vipin230.github.io/ . No build, dependencies, API keys or backend required.

## Preview

Open index.html directly or run `python3 -m http.server 8080` from this folder and visit http://localhost:8080/.

## Update

- Edit index.html for the profile, employment history and links.
- The homepage links to case studies on metering and delivery. The simulator is linked only from delivery.html. playground.html redirects older bookmarks to selected work.
- quality.html explains the personal project. The example in the homepage illustration uses invented values.
- queue.html is an independent educational example. Queue calculations live in assets/lab.js. The browser models independent worker pools, subscriber failures, delayed retries and dead-letter replay without connecting to a broker.
- Keep Vipin_Yadav_Resume.pdf and resume.md synchronized. Both are public and include contact details.
- assets/site.css contains responsive layout and theme tokens. Update assets/preview.png if the homepage changes.
- Run `python3 .github/check.py`, `node --check assets/site.js` and `node --check assets/lab.js` before publishing. The workflow checks local references and JavaScript syntax. Verify external profile links separately.

## Publish

Copy the files, including .github, into the root of the existing Pages repository on a new branch. Keep the existing .git folder. Review the diff and merge to the branch used for Pages after checking the preview. No hosting configuration change is required if Pages already publishes from the root of main.
After CSS or JavaScript edits, run `python3 .github/version.py` before validation to update asset versions.
