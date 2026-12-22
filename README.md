# SME Experts website

Static website for SME Experts, Ahmedabad: 48 pages, plain HTML, CSS and JavaScript, no build step needed to host it.

- Open `index.html`, or run `python3 -m http.server` in this folder and visit http://localhost:8000.
- `css/site.css` holds the look, `js/site.js` the scroll scenes and forms.
- The HTML pages are generated. To change text that repeats across pages, edit `source/gen.py` and run `python3 source/gen.py`; it overwrites the pages in this folder.
- The enquiry form has no server yet. It prepares an email for the visitor to send.

Third-party code: [scroll-craft](https://github.com/nateherkai/scroll-craft) and [Lenis](https://github.com/darkroomengineering/lenis), both MIT, see `licenses/`.
SME Experts' name, logo, photos and text, and the client logos, belong to their owners and are not covered by those licences.
