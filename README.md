# GI Guidelines

A phone-first reference to GI and hepatology society guidelines. Type a problem, a test, or a medication, then tap through to the answer with its grade and its place in the source.

It holds 305 documents in 146 topics. Of those, 204 are society guidelines and 101 are expert reviews, consensus statements, or similar, which are labeled as not guidelines. Everything is paraphrased. The guideline PDFs are not in this folder, because the publishers own them. Each entry links to the original by DOI, and to the free full text when there is one.

Some documents are marked "Read from the abstract only". Their entries cover the main recommendations that the abstract prints, not the whole guideline. Others are marked "Read from its list of recommendations only". Their entries leave out the reasons and details that the full guideline gives.

Entries made from a PDF cite its page. Entries made from an online article cite a table or heading instead, because that text has no pages.

## Put it on GitHub

1. Sign in at github.com. Press the plus sign at the top right and choose **New repository**.
2. Name it `gi-guidelines`, choose **Public**, leave every other switch off, and press **Create repository**.
3. On the next page, press the link that says **uploading an existing file**. If you do not see it, press **Add file**, then **Upload files**.
4. Open this folder on your computer, select every file in it, and drag them all onto the page. Wait for the names to appear, then press **Commit changes**.
5. Press **Settings**, then **Pages** in the left column. Under Build and deployment, set Source to **Deploy from a branch**, choose **main** and **/ (root)**, and press **Save**.
6. Wait 1 or 2 minutes and reload that page. It shows the address of the site, which looks like `https://YOUR-NAME.github.io/gi-guidelines/`.
7. Open the address on your phone. On an iPhone, press the share button and choose **Add to Home Screen**. On Android, open the browser menu and choose **Add to Home screen**. After the first visit it also works with no signal.

It has its own address, so it does not touch any other GitHub site you have. To try it before uploading, double-click `index.html`.

## Update a site you already put up

Open your repository on GitHub, choose **Add file**, then **Upload files**, drag in the new files, and press **Commit changes**. Files with the same name are replaced. The site updates in a minute or two, and your phone picks up the new version the next time it opens the site with a connection.

## Add a guideline, or replace one with a newer version

All of the content is in 1 file, `library.js`. You never edit it by hand.

1. On the site, open **Library**, then **Add or replace a guideline**.
2. Choose the topic if it is already there, or leave it on **A new topic**. Press **Copy instructions for Claude**.
3. Start a chat with Claude, attach the guideline PDF, paste the instructions, and send. Claude answers with a topic file. A link to a free full-text article also works.
4. Copy that file, paste it into the box on the site, and press **Check it**. If something is wrong, the page lists it in plain words. Press **Copy the list**, paste it back to Claude, and ask for a corrected file.
5. When it passes, the page shows what is new, changed, and removed. Press **See it in the app** and tap through it.
6. Press **Save library.js**.
7. On GitHub, open your repository, choose **Add file**, then **Upload files**, drop in the new `library.js`, and press **Commit changes**. The site updates in a minute or two.

When a newer version replaces an older one, the older guideline moves to a list of replaced versions in that topic. When a second society covers the same topic, both stay, and the questions they answer differently appear under **Where societies differ**.

To fix a typo or a wrong page, open the topic, choose **Guidelines and status**, then **Edit or replace**. Press **Load the current text**, make the change, and follow steps 4 to 7.

Every change stays on your own device until you upload the file. GitHub keeps every earlier version, so nothing is lost if an upload goes wrong.

## Check the entries

Every answer starts out marked "Not yet checked by a clinician." To change that, open **Library**, then **Check entries against the sources**, and pick a topic. The lines are in page order, so 1 pass through the document is enough. Tick what matches, press **Save library.js**, and upload it. If a line is changed later, its check mark goes away on its own.

## What is in this folder

| File | What it is |
| --- | --- |
| `index.html`, `app.css`, `app.js` | The app |
| `library.js` | All of the content, and the only file that changes when you add a guideline |
| `tools.js` | The calculators |
| `prompt.js` | The instructions that the site copies for Claude |
| `js-yaml.js` | Reads topic files on the Add or replace page |
| `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png` | Offline use and the home screen icon |
| `font.woff2` | Atkinson Hyperlegible Next, a typeface made to keep similar letters and numbers apart |
| `LICENSES.txt` | Licenses for the typeface and js-yaml |

## Limits

AI wrote these entries from the guideline PDFs and the articles online, and separate AI checks compared them with the places they cite. No clinician has checked an entry unless the app says so.

This is a quick reference. It is not affiliated with, reviewed by, or endorsed by any society, and it does not replace the guidelines or clinical judgment.
