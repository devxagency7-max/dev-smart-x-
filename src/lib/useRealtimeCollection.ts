"use client";

import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query } from "firebase/firestore";
import { db, isFirebaseActive } from "@/lib/firebase";

/** Live-subscribes to a Firestore collection; falls back to the initial value in Mock Mode. */
export function useRealtimeCollection<T = any>(collectionName: string, initial: T[]): T[] {
  const [data, setData] = useState<T[]>(initial);

  useEffect(() => {
    if (!isFirebaseActive) return;
    const unsub = onSnapshot(query(collection(db, collectionName)), (snap) => {
      setData(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as T[]);
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName]);

  return data;
}

/** Live-subscribes to a single Firestore document; falls back to the initial value in Mock Mode. */
export function useRealtimeDoc<T = any>(collectionName: string, docId: string, initial: T): T {
  const [data, setData] = useState<T>(initial);

  useEffect(() => {
    if (!isFirebaseActive) return;
    const unsub = onSnapshot(doc(db, collectionName, docId), (snap) => {
      if (snap.exists()) setData({ id: snap.id, ...snap.data() } as T);
    });
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionName, docId]);

  return data;
}
