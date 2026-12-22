============================================================
               SOXAM — HAPPY NEW YEAR 2027
              Designed & Developed by SOXAM
============================================================

1. FILES
------------------------------------------------------------
Keep these four files in one folder:

    index.html
    style.css
    app.js
    README.txt

No build step, package installation, or external download
is required.


2. PACKAGE AS ZIP
------------------------------------------------------------
Windows (PowerShell, inside the folder):
    Compress-Archive -Path index.html,style.css,app.js,README.txt -DestinationPath SOXAM-2027.zip -Force

Mac / Linux (Terminal, inside the folder):
    zip SOXAM-2027.zip index.html style.css app.js README.txt

Android: select the four files, then Compress > ZIP.


3. LOCAL TEST
------------------------------------------------------------
python -m http.server 8000     (or python3)
Open http://localhost:8000

Note: localhost and file:// links only work on your own device.
Deploy the site before sharing links with others.


4. DEPLOY
------------------------------------------------------------
NETLIFY DROP
  1. Open https://app.netlify.com/drop
  2. Drag the SOXAM-2027 folder (or extracted files) into the page.
  3. Open the assigned URL.

GITHUB PAGES
  1. Create a public repository, e.g. SOXAM-2027.
  2. Upload the four files to the repository root.
  3. Settings > Pages > Deploy from a branch > main > / (root) > Save.
  4. Open https://YOUR-USERNAME.github.io/SOXAM-2027/

Any static host (Cloudflare Pages, Vercel, Firebase Hosting,
cPanel, Apache, Nginx) works. Keep the file names unchanged.


5. HOW IT WORKS
------------------------------------------------------------
Create a wish > Generate link > Share > Recipient opens link >
3-2-1 countdown > fireworks and music > personalized greeting.

The greeting is stored inside the link itself as URL-safe
Base64 (UTF-8 JSON) after a # fragment:

    https://your-site.netlify.app/#wish=ENCODED_DATA

Fragment data is not sent to the web server. No database,
account or API key is needed.


6. LIMITS AND PRIVACY
------------------------------------------------------------
Recipient name: 40 characters
Sender name:    40 characters
Message:        300 characters
Themes:         midnight, purple, aurora

Base64 is encoding, not encryption. Anyone with the link can
read the greeting, so avoid sensitive information.

Links keep working as long as the website stays online at the
same address.


7. AUDIO
------------------------------------------------------------
All music and sound effects are synthesized in the browser with
the Web Audio API. No external music files are used.

Browsers block sound until the visitor interacts with the page.
Use the Sound OFF / Sound ON button or the countdown music prompt.
Audio pauses when the tab is hidden.


8. CUSTOMIZATION
------------------------------------------------------------
Colors ............ style.css   :root and body[data-theme="..."]
Templates ........ app.js       const templates = { ... }
Firework colors .. app.js       this.palettes = { ... }
Music ............. app.js       this.chords and this.pattern
Volume ............ app.js       musicBus / effectsBus gain values
Brand name ........ index.html and app.js (search "SOXAM")


9. TROUBLESHOOTING
------------------------------------------------------------
Music does not play ........ Tap Sound OFF or "Tap to enable music".
Copy does not work ......... Use HTTPS; otherwise select the link manually.
Link opens the form ........ The link is incomplete or was edited.
                             Copy the full link again (include #wish=).
Fireworks missing .......... Check the OS reduced-motion setting.
Shared link fails .......... Do not share file:// or localhost links.


10. BROWSER SUPPORT
------------------------------------------------------------
Current Chrome, Edge, Firefox, Safari, Android Chrome and
iPhone Safari.


============================================================
                    HAPPY NEW YEAR 2027
                           SOXAM
              DESIGNED & DEVELOPED BY SOXAM
============================================================