MON COMMON

A bilingual (Bangla / English) wellbeing workspace prototype for tracking mood, sleep, medication, and journal entries, with reports, screening walkthroughs, clinician sharing, and a peer community.

PROTOTYPE NOTICE
This is a frontend-only demo. All data is stored in the browser's localStorage on the current device. Use fictional details only. The screening wording, AI insights, and trend model are illustrative and have not been clinically validated.


FEATURES

- Daily check-ins: mood, tags, notes, physical comfort, energy, anxiety, appetite and symptoms
- Sleep and medication: overnight sleep logging and dated medication schedules with taken/skipped history
- Private journal: dated entries with create, edit and delete
- Insights and reports: weekly, monthly and yearly mood charts, with optional sleep and screening overlays; printable reports via the browser's print dialog (save as PDF)
- Screening walkthroughs: bilingual GAD-7 and PHQ-9 demos with scoring, history and reminders
- Clinician sharing: choose which fields to share, approve or revoke access, and view an access log (demo only)
- Safety: crisis support screen, saved safety plan, and a user-initiated SMS draft to a trusted contact
- Community: moderated-style local peer feed, topic filters, activities and buddy requests
- Help centre: searchable FAQs, support questions and feedback


TECH STACK

- Plain HTML, CSS and vanilla JavaScript (no framework, no build step)
- Data persistence via browser localStorage
- Hosted as a static site on Vercel


PROJECT STRUCTURE

index.html              Entry point
style.css               Base styles
theme.css               Theme variables
workspace.css           Layout and workspace styles
daybook.css             Journal and check-in styles
community.css           Community styles
app.js                  Main app, routing and rendering
accounts.js             Local accounts and authentication (demo)
daily.js                Daily check-ins
daybook.js              Journal
trackers.js             Medication, sleep and body trackers
moods.js                Mood definitions
insights.js             Insights and charts
trend-model.js          Synthetic trend model
consent.js              Clinician sharing and consent
circles.js              Community
support.js              Help centre and FAQs
overlays.js             Dialogs and overlays
language.js             Bangla / English switching
icons.js                Icon set
brand.svg               Logo and favicon
landscape.svg           Illustration
vercel.json             Vercel static deployment config
LICENSE                 MIT license
icons-LICENSE.txt       Icon set license
Requirements review.md  Functional coverage and outstanding work


RUNNING LOCALLY

No installation is required.

Option 1: Open index.html in a modern browser.

Option 2 (recommended): Serve the folder with a static server, for example:
    npx serve .
or with Python:
    python -m http.server 8000

Then visit http://localhost:8000


DEPLOYMENT

The site is deployed on Vercel as a static project. vercel.json sets the output directory to the project root, so no build command is needed. Each push to main triggers a new deployment.


LIMITATIONS

This prototype does not yet include:

- Authentication via Google Sign-In or Firebase
- Server-side storage or cross-device sync
- Enforced clinician access control and audit logs
- Push notifications (Firebase Cloud Messaging)
- The hosted Python service for AI insights
- Full Bangla localization of all secondary text and generated reports

See Requirements review.md for the detailed coverage audit.


EMERGENCY SUPPORT

If you or someone else is in immediate danger in Bangladesh, call 999.


LICENSE

This project is licensed under the MIT License. See the LICENSE file for details.

The icon set is subject to its own license; see icons-LICENSE.txt.


DISCLAIMER

Mon Common is not a medical device and does not provide diagnosis or treatment. It is not a substitute for professional care. If you are struggling, please contact a qualified health professional.
