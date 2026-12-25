/* global require */

// Prints a fresh Guest Pass issuer key and hash salt. Nothing is saved or sent:
// store the secrets yourself (see passes.env.example).

const crypto = require("node:crypto");
const { generateSecretKey, getPublicKey, nip19 } = require("nostr-tools");

const secretKey = generateSecretKey();
const npub = nip19.npubEncode(getPublicKey(secretKey));

console.log("Secrets (keep private):");
console.log(`PASS_ISSUER_NSEC=${nip19.nsecEncode(secretKey)}`);
console.log(`PASS_HASH_SALT=${crypto.randomBytes(32).toString("base64url")}`);
console.log("\nPublic (safe in the web app's .env):");
console.log(`VITE_PASS_ISSUER_NPUB=${npub}`);
