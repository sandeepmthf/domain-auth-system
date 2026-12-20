
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Resolve service account file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serviceAccountPath = path.resolve(
  __dirname,
  "../../serviceAccountKey.json"
);

// Read Firebase service account credentials
const serviceAccount = JSON.parse(
  readFileSync(serviceAccountPath, "utf8")
);

// Initialize Firebase Admin
const firebaseApp = initializeApp({
  credential: cert(serviceAccount),
});

// Initialize Firebase Authentication
const auth = getAuth(firebaseApp);

console.log("Firebase Admin initialized successfully!");

export { auth };
