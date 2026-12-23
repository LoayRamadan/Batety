GALLERY ONLY - no love letters, no Firebase required.

1) Keep your ORIGINAL index.html exactly as it is, except for ONE new button in its navbar.
2) Put gallery.html and gallery-data.js NEXT TO index.html.
3) Put photo files next to index.html, matching the filenames in gallery-data.js exactly.
4) Inside the existing desktop navbar of index.html, after the link to #gallery, insert:

<a href="gallery.html" class="hover:text-rose-400 transition-colors flex items-center gap-2"><span>ألبوم ذكرياتنا ❤️</span><i data-lucide="images" class="w-4 h-4"></i></a>

5) Inside the existing mobile menu, after the link to #gallery, insert:

<a href="gallery.html" class="block py-1 hover:text-rose-400">📸 ألبوم ذكرياتنا</a>

6) Remove any previous link to letters.html from index.html if you had it. The gallery page has no letters link.
7) The 'الرئيسية' button in gallery.html returns to index.html.

IMPORTANT: If photos display as broken images, copy the actual JPGs to the same folder as gallery.html and ensure the exact Arabic spelling, spaces and extension all match. The earlier screenshots showed missing JPGs. These photos are not embedded in the ZIP because you haven't uploaded them.

Want new photos? Add {file:'image-name.jpg',title:'عنوان الصورة',group:'ذكريات'}, to gallery-data.js.

NOTE: A local file:/// page is fine for this static gallery; hosting is needed later for private sync or notifications.
