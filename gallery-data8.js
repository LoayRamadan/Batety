// Cumulative gallery list. Existing 9 items have been preserved unchanged.
// Batch 01: added 3 photographs uploaded by Loay.
// Keep image files in the same folder as gallery.html.
window.LOVE_PHOTOS = [
  // Original 9 memories: do not remove
  {file:'اول لقاء.jpg', title:'أول لقاء ❤️', group:'ذكريات'},
  {file:'سحر عنيكي.jpg', title:'سحر عينيكي ✨', group:'ذكريات'},
  {file:'عهدي ليكي.jpg', title:'عهدي ليكي 💍', group:'ذكريات'},
  {file:'انا و بطتي.jpg', title:'أنا و بطتي ❤️', group:'صورنا'},
  {file:'عنيكي الامن.jpg', title:'عينيكي الأمان 👀', group:'صورنا'},
  {file:'اكتر واحدة بتضحكني .jpg', title:'أكتر واحدة بتضحكني 🥰', group:'صورنا'},
  {file:'عسولتي .jpg', title:'عسولتي ✨', group:'صورنا'},
  {file:'ايدك الكيوت.jpg', title:'إيدك الكيوت 🤝', group:'صورنا'},
  {file:'فلاحتي.jpg', title:'فلاحتي ❤️', group:'صورنا'},

  // Batch 01 - new photos
  {file:'اجمل واحدة.jpeg', title:'اللوك اللي خطف قلبي 🖤', group:'لقطات مميزة'},
  {file:'اديني في التغفيل.jpeg', title:'ضحكة تنوّر الليل 🌙❤️', group:'لقطات مميزة'},
  {file:'الازهر.jpeg', title:'صورتنا في الأزهر.. من أحلى الذكريات ❤️', group:'لحظاتنا سوا'},

  // Batch 02 - original filenames and titles preserved
  {file:'الحب يا عم.jpeg', title:'الحب يا عم', group:'لحظاتنا سوا'},
  {file:'الصغنونة.jpeg', title:'الصغنونة', group:'لقطات مميزة'},
  {file:'المبطبطة.jpeg', title:'المبطبطة', group:'ذكريات'},
  {file:'المشروب ال اتدبست فيه.jpeg', title:'المشروب ال اتدبست فيه', group:'لحظاتنا سوا'},
  {file:'اموت في عشوائيتنا.jpeg', title:'اموت في عشوائيتنا', group:'لحظاتنا سوا'},

  // Batch 03: exact original uploaded filenames and titles
  {file:'انا و ال منورة حياتي.jpeg', title:'انا و ال منورة حياتي', group:'لحظاتنا سوا'},
  {file:'انا و الجماعة.jpeg', title:'انا و الجماعة', group:'لحظاتنا سوا'},
  {file:'انا و الحتة.jpeg', title:'انا و الحتة', group:'ذكريات'},
  {file:'انا و الفلاحة تاني.jpeg', title:'انا و الفلاحة تاني', group:'لحظاتنا سوا'},
  {file:'انا و الفلاحة.jpeg', title:'انا و الفلاحة', group:'لحظاتنا سوا'},

  // Batch 04 - original filenames and titles retained
  {file:'بطابيتو.jpg', title:'بطابيتو', group:'لقطات مميزة'},
  {file:'انا و قلبي.jpeg', title:'انا و قلبي', group:'لحظاتنا سوا'},
  {file:'اول بوسة.jpeg', title:'اول بوسة', group:'ذكريات'},
  {file:'بسبوسة .jpeg', title:'بسبوسة ', group:'لقطات مميزة'},
  {file:'بص قمورة من صغرها.jpeg', title:'بص قمورة من صغرها', group:'لقطات مميزة'},

  // Batch 05: photo filenames and titles retained exactly
  {file:'حلوياتي كدا كدا.jpeg', title:'حلوياتي كدا كدا', group:'لحظاتنا سوا'},
  {file:'خشي في حضني يا عم.jpeg', title:'خشي في حضني يا عم', group:'لحظاتنا سوا'},
  {file:'ديه الجماعة.jpeg', title:'ديه الجماعة', group:'ذكريات'},
  {file:'ديه بقا الحتة.jpeg', title:'ديه بقا الحتة', group:'لقطات مميزة'},
  {file:'سوا سوا.jpeg', title:'سوا سوا', group:'لحظاتنا سوا'},

  // Batch 06 - exact filenames preserved
  {file:'سوا في المطعم.jpeg', title:'سوا في المطعم', group:'لحظاتنا سوا'},
  {file:'ضحكة بس بسنانها.jpeg', title:'ضحكة بس بسنانها', group:'ذكريات'},
  {file:'ضحكتها ال مووت.jpeg', title:'ضحكتها ال مووت', group:'ذكريات'},
  {file:'فتاتي .jpeg', title:'فتاتي ', group:'لقطات مميزة'},
  {file:'فتاتي القمورة.jpeg', title:'فتاتي القمورة', group:'لقطات مميزة'},

  // Batch 07: preserve exact names and titles
  {file:'في البولينج.jpeg', title:'في البولينج', group:'لحظاتنا سوا'},
  {file:'قمورة طول عمرها .jpeg', title:'قمورة طول عمرها ', group:'لقطات مميزة'},
  {file:'قمورتي.jpeg', title:'قمورتي', group:'لقطات مميزة'},
  {file:'كور البولينج.jpeg', title:'كور البولينج', group:'ذكريات'},
  {file:'فرختي.jpeg', title:'فرختي', group:'لقطات مميزة'},

  // Batch 08: exact original names and titles preserved
  {file:'مزتي.jpg', title:'مزتي', group:'لقطات مميزة'},
  {file:'ملاكي.jpeg', title:'ملاكي', group:'لقطات مميزة'},
  {file:'من احلي الخروجات مع الحتة.jpeg', title:'من احلي الخروجات مع الحتة', group:'لحظاتنا سوا'},
  {file:'هي و البوكيه.jpeg', title:'هي و البوكيه', group:'ذكريات'},
  {file:'يوم البولينج.jpeg', title:'يوم البولينج', group:'لحظاتنا سوا'},
  {file:' مزتي 1.jpg', title:' بحبك مزتي', group:'لقطات مميزة'},
];
