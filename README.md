# Family tree

A family tree page for GitHub Pages. `index.html` holds the whole page encrypted (AES-256-GCM), so it opens only with the family password.

## Put it online

1. Create an empty **public** repository on GitHub, for example `family-tree`. Add no README or licence.
2. In this folder, run:

   ```
   git remote add origin https://github.com/YOUR-NAME/family-tree.git
   git push -u origin main
   ```

3. On GitHub, open **Settings > Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. The page appears at `https://YOUR-NAME.github.io/family-tree/`.

The password is in `private/password.txt`. Relatives can type it, or open a link that already has it:

- Russian: `https://YOUR-NAME.github.io/family-tree/#key=PASSWORD`
- Hebrew: `https://YOUR-NAME.github.io/family-tree/#key=PASSWORD&he`

Anyone who has that link can open the tree.

## Collect answers in a Google Sheet (optional)

Without this, relatives send their answers with the WhatsApp, email or copy buttons.

1. Create a Google Sheet, then open **Extensions > Apps Script**.
2. Replace the code there with `answers-sheet/Code.gs` and save.
3. Choose **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**.
4. Copy the address that ends in `/exec` into `answersUrl` in `private/config.json`.
5. Run the update steps below.

## Update the page

Needs [Node.js](https://nodejs.org) 20 or newer.

- People and texts: `private/data.json`
- Photos: `private/photos/`, named by person id, such as `I5.jpg`
- `whatsapp` in `private/config.json`: a number that answers are sent to, digits only with the country code

```
node tools/build.mjs
git add index.html
git commit -m "Update"
git push
```

`private/` is ignored by git. Keep a backup of it: without it the page cannot be rebuilt. To change the password, edit `private/password.txt` (at least 12 letters a-z or digits) and build again. Older versions stay in the git history and still open with the old password.
