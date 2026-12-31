# SME Experts: scroll brief
Self-authored under explicit creative delegation. The owner was not interviewed; the look comes from the eleven reference images and the approved v2 direction.

- Subject: a consultancy that turns a founder's papers into approvals. Audience: founders and MSME owners in India, mostly on phones.
- Action: book a consultation, or find the right service.
- Look (kept from v2): warm grey wall in window light, white rounded cards, DM Sans light with Newsreader italic for one word, orange accent, navy from the logo.
- Grammar: chaptered editorial. Filmic, continuous world and cutlist need footage we do not have; live surface and catalogue fit only the finder; poster and split stage leave no room for 35 services.
- Feeling curve: drawn in (the shop opens) > oriented (five needs) > carried (corridor) > in control (finder) > quiet (one sentence) > relief (the file, peak) > trust (numbers, reviews) > decided (enquiry).
- Peak and signature: loose papers gather into one folder, the folder is filed, a certificate rises out of it. Largest span, quiet before it.
- Tell someone: "The site puts your paperwork in order while you scroll."
- Hero: a white veil over the left (the top on phones) with dark copy on it, a smooth miniature world at dusk seen from above at an angle (js/hero.js, plain WebGL2): rounded shapes, fine surface grain, thin layered plates with a line of light, one low sun with clear shadows, glowing lamps, signs and windows. Districts: launch pad and lab, solar and wind, construction, IT park, brand vault (a lit ® under a lattice dome, © and ™ beacons, layered towers), factory, farm, textiles, food, river. Everything moves by itself; the scroll moves the camera: whole world (start), brand vault (protect), factory and farm (certify), building site gaining two floors (fund), rocket launch (expand). The world dims behind the copy. The ground glows under the pointer. Only a handful of people, walking calmly; no jumping, no kites, no stalls. No logo and no team photos in the scene. The header keeps its white card on this page.
- Corridor colours: one per stage (Start sky blue, Protect royal blue, Certify mint, Fund orange, Expand gold on navy). Set in site.css through data-stage on #room and nth-child on .board. The finder keeps the same colours through data-f and data-g.
- Devices in order: hero miniature world, line draw, depth corridor, live filter, word ink, assembly pin, count and tilt, card swap, held close.
- Service pages: the service's own documents leave the folder and become its checklist, then word ink, benefits (rail or sliding rows by group), dark checklist, drawn step line, questions, held close.
- Phones: hero copy above, the world below; papers sit above the copy; checklist is two columns.
- Reduced motion: no pins, everything laid out as a normal page.

| Grammar | Nav | Hero | Sequence | Close | Signature |
|---|---|---|---|---|---|
| Chaptered editorial | Floating pill, menu button in the header on phones (no app-style bottom bar) | A miniature shop grows into a business | pin, draw, corridor, live, ink, assembly, count, swap, hold | Enquiry form that writes the email | Papers become one file, file becomes a certificate |
- Map: the dots of map.svg are grouped by state in map_states.json. Dot colour and size show the number of companies per state (list SD in gen.py), and the same colours run through the bars and the key. Hover or press a state or a row and the other one answers. Grey dots are places with no company in the report.
- Call-back pop-up: name, mobile, need. Opens once, half a second after the hero (first section) has scrolled out of view; closed means quiet for 7 days, sent for 90. Not on contact, careers or policy pages. Leads go to a Google Sheet (source/leads.gs, LEADS_URL in gen.py).
- Reviews: one navy room. Left, the Google score drawn from stars, one per review, that gather on scroll (solid gold for five stars, pale for four, hollow for one). Right, nine clients from the YouTube playlist "Success Story" (never "Explained by") in two columns that drift in opposite directions; a press opens the player, and nothing loads from the player before that. Below, word-for-word Google reviews run sideways. Hover, focus and the Pause button stop the movement; with motion off everything is scrolled by hand. On a phone the score comes first, then the two columns. Names, numbers and links sit in one block in gen.py; the Google numbers carry the date they were read, and the star count follows them.
