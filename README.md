# ❤️ Six new features, original website untouched

Included:
- `surprises.html` - one standalone romantic page with all six interactive features
- `surprises.css` / `surprises.js` - separate styling and behavior

## Install, without touching the existing experience

1. Extract this ZIP.
2. Copy ONLY `surprises.html`, `surprises.css`, and `surprises.js` into the SAME folder as your existing `index.html`, `gallery.html`, `gallery-data.js`, and all photo files.
3. Keep your original 47-photo `gallery-data.js` exactly as it is. The surprises page reads this existing file to select random memories. **Do not replace it.**
4. In original `index.html`, inside the desktop navigation `div` (`hidden md:flex`), add:

```html
<a href="surprises.html" class="hover:text-rose-400 transition-colors">🎁 عالم مفاجآتنا</a>
```

5. In original `index.html`, inside the mobile menu `id="mobileMenu"`, add:

```html
<a href="surprises.html" class="block py-1 hover:text-rose-400">🎁 عالم مفاجآتنا</a>
```

6. That is all. No other changes to your original HTML, JavaScript, lock screen, counter, music, gallery or animations.

## What's new?

1. 🎁 Mystery Gift: click the animated gift to discover a rotating, personal love message and floating hearts.
2. 📸 Remember This Day: random pick from your **existing 47-photo** `gallery-data.js`. Shows the original gallery photo title. No photo filenames changed.
3. 🎡 Date Night Wheel: six random outing suggestions with a spin animation.
4. 💍 Dream List: check off, add or remove shared dreams. Saves only in this browser via `localStorage` where supported.
5. 🎮 Mini couple-site quiz: five questions based on the actual site and shared photos, not made-up facts about either person.
6. 💌 Open When: six prewritten, warm messages in envelopes. Independent of the two-way letter page that remains paused.

## Notes

- The file names of **all existing photographs stay exactly the same**.
- The Gallery's categories and captions stay as they were. This package does not include or overwrite `gallery-data.js`.
- If a memory shows a missing image, check its file really exists beside the HTML and its filename matches the gallery data.
- Dream-list edits are local to the browser; they will **not** automatically appear on the other device, and `file://` browser storage can be inconsistent. The rest of the features work without an API.
- Return buttons on the surprise page point to `index.html` and `gallery.html`. The existing password-memory behavior on the main page does not change. Load the website through a local server or hosting for reliable session storage.
- If you intend the pictures or these surprise pages to be private on an internet-hosted site, note the main-site passcode is client-side only; URL access itself isn't access-controlled.
