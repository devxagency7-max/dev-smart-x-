"use client";

import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query } from "firebase/firestore";
import { db, isFirebaseActive } from "@/lib/firebase";

/** Live-subscribes to a Firestore collection; falls back to localStorage / initial value in Mock Mode. */
export function useRealtimeCollection<T = any>(collectionName: string, initial: T[]): T[] {
  const [data, setData] = useState<T[]>(initial);

  useEffect(() => {
    if (isFirebaseActive) {
      const unsub = onSnapshot(query(collection(db, collectionName)), (snap) => {
        setData(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as T[]);
      });
      return () => unsub();
    } else {
      const loadMockData = () => {
        if (typeof window === "undefined") return;
        const stored = window.localStorage.getItem(`devsmartx_${collectionName}`);
        if (stored) {
          try {
            setData(JSON.parse(stored));
          } catch (e) {
            console.error(`Failed to parse local storage key: devsmartx_${collectionName}`, e);
          }
        }
      };

      loadMockData();

      const handleStorage = (e: StorageEvent) => {
        if (e.key === `devsmartx_${collectionName}`) {
          loadMockData();
        }
      };

      const handleCustom = (e: Event) => {
        const customEvent = e as CustomEvent;
        if (customEvent.detail?.key === collectionName) {
          loadMockData();
        }
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener("mock-data-update", handleCustom);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("mock-data-update", handleCustom);
      };
    }
  }, [collectionName]);

  return data;
}

/** Live-subscribes to a single Firestore document; falls back to localStorage / initial value in Mock Mode. */
export function useRealtimeDoc<T = any>(collectionName: string, docId: string, initial: T): T {
  const [data, setData] = useState<T>(initial);

  useEffect(() => {
    if (isFirebaseActive) {
      const unsub = onSnapshot(doc(db, collectionName, docId), (snap) => {
        if (snap.exists()) setData({ id: snap.id, ...snap.data() } as T);
      });
      return () => unsub();
    } else {
      const loadMockData = () => {
        if (typeof window === "undefined") return;
        const stored = window.localStorage.getItem(`devsmartx_${collectionName}`);
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (collectionName === "settings" || collectionName === "site_config") {
              setData(parsed);
            } else if (Array.isArray(parsed)) {
              const item = parsed.find((x: any) => x.id === docId);
              if (item) setData(item);
            }
          } catch (e) {
            console.error(`Failed to parse local storage key: devsmartx_${collectionName}`, e);
          }
        }
      };

      loadMockData();

      const handleStorage = (e: StorageEvent) => {
        if (e.key === `devsmartx_${collectionName}`) {
          loadMockData();
        }
      };

      const handleCustom = (e: Event) => {
        const customEvent = e as CustomEvent;
        if (customEvent.detail?.key === collectionName) {
          loadMockData();
        }
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener("mock-data-update", handleCustom);
      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("mock-data-update", handleCustom);
      };
    }
  }, [collectionName, docId]);

  return data;
}
