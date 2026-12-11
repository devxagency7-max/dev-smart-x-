import { addDoc, collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { auth, db, isFirebaseActive } from "./firebase";

export type AuditEntry = {
  id?: string;
  action: "create" | "update" | "delete" | "approve" | "publish";
  entity: string;
  entityId: string;
  label: string;
  actor: string;
  at: string;
};

/**
 * Append-only record of admin content changes.
 *
 * Fire-and-forget by design: an audit write must never block or fail the
 * content change the admin actually asked for.
 */
export function logAdminAction(
  action: AuditEntry["action"],
  entity: string,
  entityId: string,
  label: string
): void {
  if (!isFirebaseActive) return;
  const entry: AuditEntry = {
    action,
    entity,
    entityId,
    label: label.slice(0, 160),
    actor: auth?.currentUser?.email || "unknown",
    at: new Date().toISOString(),
  };
  addDoc(collection(db, "auditLog"), entry).catch((e) =>
    console.error("Audit log write failed:", e)
  );
}

export async function getRecentAuditEntries(max = 25): Promise<AuditEntry[]> {
  if (!isFirebaseActive) return [];
  try {
    const snap = await getDocs(
      query(collection(db, "auditLog"), orderBy("at", "desc"), limit(max))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as AuditEntry) }));
  } catch (e) {
    console.error("Audit log read failed:", e);
    return [];
  }
}
