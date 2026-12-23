/* Background push notifications: hosted at the same origin as letters.html. */
importScripts('./firebase-settings.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');
firebase.initializeApp(self.LOVE_FIREBASE_CONFIG);
const messaging=firebase.messaging();
// The server sends a notification payload, which FCM shows automatically in the background.
// Clicking opens the letters page when supported.
