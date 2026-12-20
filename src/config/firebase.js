
import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

// Resolve service account file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH
  ? path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH)
  : path.resolve(__dirname, "../../serviceAccountKey.json");

// Read Firebase service account credentials.
// FIREBASE_SERVICE_ACCOUNT_JSON is preferred for containers and secret
// managers; the local file remains the default for local development.
let serviceAccount;

try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  } else {
    serviceAccount = JSON.parse(readFileSync(serviceAccountPath, "utf8"));
  }
} catch (error) {
  console.error(
    "Firebase Admin credentials could not be loaded. Set " +
      "FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_SERVICE_ACCOUNT_PATH, " +
      "or provide serviceAccountKey.json in the project root."
  );
  process.exit(1);
}

// Initialize Firebase Admin
const firebaseApp = initializeApp({
  credential: cert(serviceAccount),
});

// Initialize Firebase Authentication
const auth = getAuth(firebaseApp);

console.log("Firebase Admin initialized successfully!");

export { auth };
