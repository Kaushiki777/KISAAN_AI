/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import "dotenv/config";
import { initializeApp as initializeAdminApp, getApps as getAdminApps } from "firebase-admin/app";
import { getFirestore as getAdminFirestore } from "firebase-admin/firestore";
import { getAuth as getAdminAuth } from "firebase-admin/auth";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";
import firebaseConfig from "../../../firebase-applet-config.json";

// Centralized secret retrieved from secure server-side environment variables,
// falling back to a default value for local/dev mock environments.
export const FIRESTORE_SYSTEM_SECRET = process.env.FIRESTORE_SYSTEM_SECRET || "KisanAlertSystemSecret123";

export const isFirebaseConfigured = !!(
  firebaseConfig.projectId && 
  firebaseConfig.projectId !== "remixed-project-id" && 
  !firebaseConfig.projectId.includes("placeholder") &&
  firebaseConfig.apiKey && 
  !firebaseConfig.apiKey.startsWith("remixed-")
);

// Client SDK initialization
let clientApp: any = null;
let clientDb: any = null;

try {
  if (getApps().length === 0) {
    clientApp = initializeApp(firebaseConfig);
  } else {
    clientApp = getApp();
  }
  clientDb = getFirestore(clientApp, firebaseConfig.firestoreDatabaseId);
} catch (err) {
  console.error("Failed to initialize Client Firebase SDK in server config:", err);
}

// Admin SDK initialization
let adminDb: any = null;
let adminAuth: any = null;
let useAdmin = false;

if (isFirebaseConfigured) {
  try {
    let adminApp;
    if (getAdminApps().length === 0) {
      adminApp = initializeAdminApp({
        projectId: firebaseConfig.projectId,
      });
    } else {
      adminApp = getAdminApps()[0];
    }
    adminDb = getAdminFirestore(adminApp);
    adminAuth = getAdminAuth(adminApp);
    useAdmin = true;
    console.info("Firebase Admin SDK initialized successfully for server-side operations.");
  } catch (err) {
    console.warn("Could not initialize Firebase Admin SDK. Falling back to Client SDK. Error:", err);
  }
}

// Global helper for setDoc
export async function customSetDoc(docRef: any, data: any) {
  const path = docRef.path;
  if (useAdmin && adminDb) {
    try {
      // Admin SDK uses .doc(path).set(data)
      await adminDb.doc(path).set(data);
      console.info(`[AdminSDK] Successfully wrote to Firestore path: ${path}`);
      return;
    } catch (err) {
      console.warn(`[AdminSDK] Failed write to path: ${path}. Falling back to Client SDK. Error:`, err);
    }
  }

  // Client SDK fallback (injecting system secret)
  await setDoc(docRef, { ...data, systemSecret: FIRESTORE_SYSTEM_SECRET });
}

export { clientDb as db };
export { adminDb, adminAuth, useAdmin };
