import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, set, onValue, remove, Database } from 'firebase/database';
import { GiveawayContest, Participant, ContestHistoryItem } from '../types';

const firebaseConfig = {
  apiKey: "AIzaSyDf-j7v4aY3qTquZ0lXegXV6mpNJq_1BWA",
  authDomain: "database-2579b.firebaseapp.com",
  databaseURL: "https://database-2579b-default-rtdb.firebaseio.com",
  projectId: "database-2579b",
  storageBucket: "database-2579b.firebasestorage.app",
  messagingSenderId: "1092464992799",
  appId: "1:1092464992799:web:02bced188ff536b0756b2a",
  measurementId: "G-GENPQKM9LB"
};

// Initialize Firebase safely
export const firebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();

let rtdb: Database | null = null;
try {
  rtdb = getDatabase(firebaseApp);
} catch (err) {
  console.warn("Firebase RTDB initialization note:", err);
}

export { rtdb };

// BroadcastChannel for instant multi-tab sync
export const syncChannel = typeof window !== 'undefined' && 'BroadcastChannel' in window
  ? new BroadcastChannel('giveaway_sync_channel')
  : null;
