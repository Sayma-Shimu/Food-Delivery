import * as admin from "firebase-admin";

export const isFirebaseAdminConfigured = !!(
  process.env.FIREBASE_PROJECT_ID &&
  process.env.FIREBASE_CLIENT_EMAIL &&
  process.env.FIREBASE_PRIVATE_KEY &&
  !process.env.FIREBASE_CLIENT_EMAIL.includes("dummy")
);

if (isFirebaseAdminConfigured && !admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
      }),
    });
  } catch (error) {
    console.error("Firebase Admin initialization failed:", error);
  }
}

export const adminAuth = isFirebaseAdminConfigured ? admin.auth() : null;
export const adminDb = isFirebaseAdminConfigured ? admin.firestore() : null;
export default admin;
