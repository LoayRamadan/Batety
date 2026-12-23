import './firebase-settings.js';
export const firebaseConfig = globalThis.LOVE_FIREBASE_CONFIG;
// Firebase Console > Project settings > Cloud Messaging > Web Push certificates > public key
export const vapidKey = 'BKuhEiIrSxH94MKZgIStliR5uKlNNr9-oA4i12_ZRJOaJkkCkYBKJkmc3qch_OYbNo6Bx3xBDp3c2W5T5hrhsJU';
// Firebase Authentication > Users > User UID (create two users in the Console)
export const people = {
 loay: { uid: 'lzBZDDJey8NTbWkWqSISfrVYRIp1', name: 'لوليتي' },
 esraa: { uid: '4XbgYI2n1tW1Q3swMvvRb95Hgy33', name: 'بطتي' }
};
