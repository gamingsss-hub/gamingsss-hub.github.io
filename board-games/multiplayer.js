
import { db, auth } from "./firebase-config.js";

import {
  ref,
  set,
  get,
  update,
  onValue,
  remove
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

import { signInAnonymously } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

export async function connectPlayer() {
  try {
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }

    return auth.currentUser.uid;
  } catch (error) {
    console.error("Authentication error:", error);
    throw error;
  }
}

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";

  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }

  return code;
}

export async function createRoom(game, playerName) {
  const uid = await connectPlayer();

  if (!["ludo", "snake"].includes(game)) {
    throw new Error("Invalid game selected.");
  }

  const name = playerName.trim().slice(0, 16);

  if (!name) {
    throw new Error("Enter your player name.");
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRoomCode();
    const roomRef = ref(db, "rooms/" + code);
    const snapshot = await get(roomRef);

    if (!snapshot.exists()) {
      const room = {
        game,
        host: uid,
        status: "waiting",
        players: {
          [uid]: {
            uid,
            name,
            joinedAt: Date.now()
          }
        },
        createdAt: Date.now()
      };

      await set(roomRef, room);

      return code;
    }
  }

  throw new Error("Could not create a unique room. Try again.");
}

export async function joinRoom(code, playerName) {
  const uid = await connectPlayer();
  const cleanCode = code.trim().toUpperCase();
  const name = playerName.trim().slice(0, 16);

  if (!name || !cleanCode) {
    throw new Error("Enter your name and room code.");
  }

  const roomRef = ref(db, "rooms/" + cleanCode);
  const snapshot = await get(roomRef);

  if (!snapshot.exists()) {
    throw new Error("Room not found.");
  }

  const room = snapshot.val();

  if (room.status !== "waiting") {
    throw new Error("This room is not accepting players.");
  }

  if (room.players && Object.keys(room.players).length >= 4) {
    throw new Error("Room is full.");
  }

  await update(ref(db, "rooms/" + cleanCode + "/players/" + uid), {
    uid,
    name,
    joinedAt: Date.now()
  });

  return cleanCode;
}

export function listenToRoom(code, callback) {
  const roomRef = ref(db, "rooms/" + code.toUpperCase());

  return onValue(roomRef, snapshot => {
    callback(snapshot.val());
  });
}
