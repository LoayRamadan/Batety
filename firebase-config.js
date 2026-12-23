import './firebase-settings.js';
export const firebaseConfig = globalThis.LOVE_FIREBASE_CONFIG;
// Firebase Console > Project settings > Cloud Messaging > Web Push certificates > public key
export const vapidKey = 'REPLACE_WITH_PUBLIC_VAPID_KEY';
// Firebase Authentication > Users > User UID (create two users in the Console)
export const people = {
 loay: { uid: 'REPLACE_LOAY_UID', name: 'لؤي' },
 esraa: { uid: 'REPLACE_ESRAA_UID', name: 'إسراء' }
};
