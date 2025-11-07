import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Get directory path of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read your JSON key manually instead of using 'assert'
const serviceAccountKey = JSON.parse(
  fs.readFileSync(path.join(__dirname, "serviceAccountKey.json"), "utf8")
);

// Initialize Firebase app
const app = initializeApp({
  credential: cert(serviceAccountKey),
});

// Get Auth instance
const auth = getAuth(app);
export default auth;
