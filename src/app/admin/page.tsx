"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getToken } from "firebase/messaging";
import { doc, setDoc } from "firebase/firestore";
import { auth, db, storage, getMessagingInstance, isFirebaseActive } from "@/lib/firebase";
import {
  getSettings, updateSettings,
  getSiteConfig, updateSiteConfig,
  getLeads, markLeadAsRead,
  getProjects, saveProject, deleteProject,
  getClients, saveClient, deleteClient,
  getServices, saveService, deleteService,
  getTestimonials, saveTestimonial, deleteTestimonial,
  getTeam, saveTeam, deleteTeam
} from "@/lib/data-service";
import {
  Cpu, LogOut, Terminal, Users, Database, Layout,
  Settings as SettingsIcon, Bell, CheckCircle, Trash2, Plus, Edit3, Save, X,
  Globe, Phone, Upload, Image as ImageIcon, Link2, Mail, MessageCircle, FileText,
  Menu
} from "lucide-react";

type AdminTab = "overview" | "leads" | "settings" | "config" | "projects" | "services" | "clients" | "testimonials" | "team";

// ── Image → base64 helper ──────────────────────────────────────────────────
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ── Reusable image upload field ────────────────────────────────────────────
async function uploadCmsImage(file: File, folder: string) {
  // If it's a large file (e.g., > 3MB), go directly to Firebase Storage to bypass Next.js server limits (4.5MB)
  const isLarge = file.size > 3 * 1024 * 1024;
  if (isLarge && storage) {
    try {
      return await uploadCmsFileToFirebase(file, folder);
    } catch (e: any) {
      console.warn("Direct Firebase upload failed, trying server upload:", e);
    }
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  try {
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    if (res.ok) {
      const { url } = await res.json();
      return url as string;
    }
    
    const data = await res.json().catch(() => ({}));
    console.warn("Server upload failed, using Firebase storage fallback:", data.error || res.statusText);
  } catch (error) {
    console.warn("Server upload request failed, using Firebase storage fallback:", error);
  }

  // Fallback to Firebase Storage if active
  if (storage) {
    return uploadCmsFileToFirebase(file, folder);
  }
  return fileToBase64(file);
}

// ── Fallback: upload directly to Firebase Storage (for large files like PDFs) ──
async function uploadCmsFileToFirebase(file: File, folder: string) {
  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, "-").toLowerCase();
  const safeName = file.name.replace(/[^a-z0-9._-]/gi, "-").toLowerCase();
  const storageRef = ref(storage, `cms/${safeFolder}/${Date.now()}-${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type || "application/octet-stream" });
  return getDownloadURL(storageRef);
}

function ImageUploadField({
  label,
  value,
  onChange,
  folder,
  onUploadError,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  onUploadError?: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadCmsImage(file, folder);
      onChange(url);
    } catch (error: any) {
      console.error("Upload error:", error);
      onUploadError?.(`Upload failed: ${error.message || "Unknown error"}.`);
    } finally {
      setIsUploading(false);
    }
  };
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] text-white/50 uppercase font-semibold">{label}</label>
      <div className="flex items-center gap-3">
        {value ? (
          <div className="relative w-14 h-14 rounded-lg overflow-hidden border border-white/10 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="preview" className="w-full h-full object-cover" />
            <button
              type="button"
              onClick={() => onChange("")}
              className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center text-white"
            >
              <X className="w-2.5 h-2.5" />
            </button>
          </div>
        ) : (
          <div
            onClick={() => inputRef.current?.click()}
            className="w-14 h-14 rounded-lg border border-dashed border-white/20 bg-white/[0.02] flex items-center justify-center cursor-pointer hover:border-brand-cyan/40 transition-colors shrink-0"
          >
            <ImageIcon className="w-5 h-5 text-white/30" />
          </div>
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-brand-cyan/30 text-xs font-syne transition-all cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{isUploading ? "Uploading..." : "Upload Image"}</span>
        </button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
    </div>
  );
}

// ── Reusable document (PDF) upload field ───────────────────────────────────
function FileUploadField({
  label,
  value,
  onChange,
  folder,
  onUploadError,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: string;
  onUploadError?: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const url = await uploadCmsImage(file, folder);
      if (url.startsWith("data:") && url.length > 1000000) {
        throw new Error("File is too large to store. Please use a smaller PDF (under ~700KB) or configure cloud storage.");
      }
      onChange(url);
    } catch (error: any) {
      console.error("Upload error:", error);
      onUploadError?.(`Upload failed: ${error.message || "Unknown error"}.`);
    } finally {
      setIsUploading(false);
    }
  };
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[10px] text-white/50 uppercase font-semibold">{label}</label>
      <div className="flex items-center gap-3">
        {value ? (
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-brand-cyan/20 text-brand-cyan hover:text-white hover:border-brand-cyan/40 text-xs font-syne transition-all"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>View current file</span>
          </a>
        ) : (
          <span className="text-xs text-white/30 font-dm-sans">No file uploaded</span>
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-brand-cyan/30 text-xs font-syne transition-all cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{isUploading ? "Uploading..." : value ? "Replace PDF" : "Upload PDF"}</span>
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="flex items-center gap-1 px-2 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:text-red-300 text-xs font-syne transition-all cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
        <input ref={inputRef} type="file" accept="application/pdf" className="hidden" onChange={handleFile} />
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // ── Toast notification system ──────────────────────────────────────────────
  const [toasts, setToasts] = useState<{ id: number; msg: string; type: "success" | "error" | "info" }[]>([]);
  const showToast = (msg: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };

  // ── Confirm dialog state ───────────────────────────────────────────────────
  const [confirmState, setConfirmState] = useState<{ msg: string; onConfirm: () => void } | null>(null);
  const askConfirm = (msg: string, onConfirm: () => void) => setConfirmState({ msg, onConfirm });

  // State caches
  const [leads, setLeads] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);

  // Project Editor state
  const [editingProject, setEditingProject] = useState<any | null>(null);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [projectForm, setProjectForm] = useState({
    id: "", title_en: "", title_ar: "", description_en: "", description_ar: "",
    category: "AI Solutions", client: "", year: "", url: "", technologies: "", image: ""
  });

  // Service Editor state
  const [editingService, setEditingService] = useState<any | null>(null);
  const [isAddingService, setIsAddingService] = useState(false);
  const [serviceForm, setServiceForm] = useState({
    id: "", title_en: "", title_ar: "", description_en: "", description_ar: "",
    icon: "Cpu", features_en: "", features_ar: "", order: 0
  });

  // Client Editor state
  const [editingClient, setEditingClient] = useState<any | null>(null);
  const [isAddingClient, setIsAddingClient] = useState(false);
  const [clientForm, setClientForm] = useState({
    id: "", name: "", industry: "", logo: "", location: "", since: "",
    tagline_en: "", tagline_ar: "", website: "", linkedin: "", whatsapp: "",
    description_en: "", description_ar: "",
    projectOverview_en: "", projectOverview_ar: "",
    projectStart: "", projectEnd: "",
    services_en: "", services_ar: "", technologies: "",
    employees: "", growth: "", satisfaction: "",
    projectJourney_en: "", projectJourney_ar: "",
  });

  // Testimonial Editor state
  const [editingTestimonial, setEditingTestimonial] = useState<any | null>(null);
  const [isAddingTestimonial, setIsAddingTestimonial] = useState(false);
  const [testimonialForm, setTestimonialForm] = useState({
    id: "", author: "", company: "", text_en: "", text_ar: "", rating: 5, photo: ""
  });

  // Team Editor state
  const [editingMember, setEditingMember] = useState<any | null>(null);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [memberForm, setMemberForm] = useState({
    id: "", name_en: "", name_ar: "", role_en: "", role_ar: "", photo: "", linkedin: "", order: 0
  });

  // Auth checks
  useEffect(() => {
    if (isFirebaseActive) {
      const unsub = onAuthStateChanged(auth, (user) => {
        if (user) setAuthorized(true);
        else router.push("/admin/login");
      });
      return unsub;
    } else {
      const mock = localStorage.getItem("devsmartx_admin_session");
      if (mock === "true") setAuthorized(true);
      else router.push("/admin/login");
    }
  }, [router]);

  // Load all data once authorized
  useEffect(() => {
    if (!authorized) return;
    const load = async () => {
      const [leadsData, settingsData, configData, projectsData, servicesData, clientsData, testimonialsData, teamData] = await Promise.all([
        getLeads(), getSettings(), getSiteConfig(), getProjects(), getServices(), getClients(), getTestimonials(), getTeam()
      ]);
      setLeads(leadsData);
      setSettings(settingsData);
      setConfig(configData);
      setProjects(projectsData);
      setServices(servicesData);
      setClients(clientsData);
      setTestimonials(testimonialsData);
      setTeam(teamData);
    };
    load();
  }, [authorized]);

  // Real push notifications (works even when the admin tab/app is closed).
  // iOS/Safari requires the permission request to happen inside a user tap,
  // so we expose this as a button instead of running it automatically.
  const [pushStatus, setPushStatus] = useState<"idle" | "loading" | "enabled" | "denied" | "unsupported">("idle");
  const [pushError, setPushError] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPushStatus("unsupported");
      return;
    }
    if (Notification.permission === "granted") setPushStatus("enabled");
    else if (Notification.permission === "denied") setPushStatus("denied");
  }, []);

  const enablePushNotifications = async () => {
    if (!isFirebaseActive) return;
    setPushError("");
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPushStatus("unsupported");
      setPushError("هذا المتصفح لا يدعم الإشعارات. على آيفون: لازم تضيف الموقع لشاشة الهوم (Add to Home Screen) وتفتحه من الأيقونة.");
      return;
    }
    setPushStatus("loading");
    try {
      let permission = Notification.permission;
      if (permission === "default") {
        permission = await Notification.requestPermission();
      }
      if (permission !== "granted") {
        setPushStatus(permission === "denied" ? "denied" : "idle");
        if (permission !== "granted") setPushError(`تم رفض إذن الإشعارات (${permission}).`);
        return;
      }

      if (!("serviceWorker" in navigator)) {
        setPushStatus("unsupported");
        setPushError("المتصفح لا يدعم Service Workers، وهي مطلوبة لتفعيل الإشعارات.");
        return;
      }

      const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      const messaging = await getMessagingInstance();
      if (!messaging) {
        setPushStatus("unsupported");
        setPushError("تعذّر تهيئة Firebase Messaging على هذا الجهاز/المتصفح.");
        return;
      }

      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      if (!vapidKey) {
        setPushStatus("idle");
        setPushError("VAPID key غير موجود في إعدادات البيئة (NEXT_PUBLIC_FIREBASE_VAPID_KEY).");
        return;
      }

      const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
      if (token) {
        await setDoc(doc(db, "adminPushTokens", token), {
          createdAt: new Date().toISOString(),
          userAgent: navigator.userAgent,
        });
        setPushStatus("enabled");
      } else {
        setPushStatus("idle");
        setPushError("لم يتم الحصول على توكن من Firebase Messaging.");
      }
    } catch (error: any) {
      console.error("Push registration failed:", error);
      setPushStatus("idle");
      const detail = [error?.name, error?.code, error?.message].filter(Boolean).join(" — ");
      setPushError(`فشل التفعيل: ${detail || JSON.stringify(error) || "خطأ غير معروف"}`);
    }
  };

  const handleHeaderBellClick = async () => {
    setActiveTab("leads");
    if (isFirebaseActive && pushStatus !== "enabled" && pushStatus !== "unsupported") {
      await enablePushNotifications();
    }
  };

  // Real-time in-tab notifications for new leads & reviews (instant while the tab is open)
  useEffect(() => {
    if (!authorized || !isFirebaseActive) return;

    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    const notify = (title: string, body: string) => {
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        new Notification(title, { body, icon: "/logo.png" });
      }
    };

    let firstLeads = true;
    const unsubLeads = onSnapshot(query(collection(db, "leads"), orderBy("createdAt", "desc")), (snap) => {
      setLeads(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      if (firstLeads) { firstLeads = false; return; }
      snap.docChanges().forEach((change) => {
        if (change.type === "added") {
          const lead = change.doc.data();
          notify("New Project Request", `${lead.name || "Someone"} sent a project inquiry`);
        }
      });
    });

    let firstTestimonials = true;
    const unsubTestimonials = onSnapshot(query(collection(db, "testimonials")), (snap) => {
      if (firstTestimonials) { firstTestimonials = false; return; }
      snap.docChanges().forEach((change) => {
        if (change.type === "added") {
          const review = change.doc.data();
          if (review.approved === false) {
            notify("New Review Submitted", `${review.author || "Someone"} left a review pending approval`);
          }
        }
      });
    });

    return () => { unsubLeads(); unsubTestimonials(); };
  }, [authorized]);

  // Real-time synchronization for Mock Mode (localStorage)
  useEffect(() => {
    if (!authorized || isFirebaseActive) return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "devsmartx_leads") {
        try {
          const mockLeads = JSON.parse(e.newValue || "[]");
          setLeads(mockLeads);
        } catch (err) {
          console.error("Failed to parse mock leads on storage update", err);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [authorized]);

  const handleLogout = async () => {
    if (isFirebaseActive) await signOut(auth);
    else localStorage.removeItem("devsmartx_admin_session");
    router.push("/admin/login");
  };

  const handleMarkLead = async (id: string) => {
    await markLeadAsRead(id);
    setLeads(leads.map(l => l.id === id ? { ...l, read: true } : l));
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await updateSettings(settings);
    showToast("Settings saved successfully ✓");
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!config) return;
    await updateSiteConfig(config);
    showToast("Site config saved ✓");
  };

  // ── PROJECT CRUD ──────────────────────────────────────────────────────────
  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const pid = projectForm.id || `proj_${Date.now()}`;
    await saveProject(pid, {
      ...projectForm,
      id: pid,
      images: projectForm.image ? [projectForm.image] : [],
      technologies: projectForm.technologies.split(",").map(t => t.trim()).filter(Boolean)
    });
    setProjects(await getProjects());
    setIsAddingProject(false);
    setEditingProject(null);
    resetProjectForm();
  };

  const handleDeleteProject = async (id: string) => {
    askConfirm("Delete this project?", async () => {
      await deleteProject(id);
      setProjects(projects.filter(p => p.id !== id));
      showToast("Project deleted.", "info");
    });
  };

  const resetProjectForm = () => setProjectForm({
    id: "", title_en: "", title_ar: "", description_en: "", description_ar: "",
    category: "AI Solutions", client: "", year: "", url: "", technologies: "", image: ""
  });

  // ── CLIENT CRUD ───────────────────────────────────────────────────────────
  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const sid = serviceForm.id || `svc_${Date.now()}`;
    await saveService(sid, {
      ...serviceForm,
      id: sid,
      order: serviceForm.order || services.length + 1,
      features_en: serviceForm.features_en.split(",").map(t => t.trim()).filter(Boolean),
      features_ar: serviceForm.features_ar.split(",").map(t => t.trim()).filter(Boolean)
    });
    setServices(await getServices());
    setIsAddingService(false);
    setEditingService(null);
    resetServiceForm();
  };

  const handleDeleteService = async (id: string) => {
    askConfirm("Delete this service?", async () => {
      await deleteService(id);
      setServices(services.filter(s => s.id !== id));
      showToast("Service deleted.", "info");
    });
  };

  const resetServiceForm = () => setServiceForm({
    id: "", title_en: "", title_ar: "", description_en: "", description_ar: "",
    icon: "Cpu", features_en: "", features_ar: "", order: 0
  });

  const handleClientSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cid = clientForm.id || `c_${Date.now()}`;
    await saveClient(cid, { ...clientForm, id: cid });
    setClients(await getClients());
    setIsAddingClient(false);
    setEditingClient(null);
    resetClientForm();
  };

  const handleDeleteClient = async (id: string) => {
    askConfirm("Delete this client?", async () => {
      await deleteClient(id);
      setClients(clients.filter(c => c.id !== id));
      showToast("Client deleted.", "info");
    });
  };

  const resetClientForm = () => setClientForm({
    id: "", name: "", industry: "", logo: "", location: "", since: "",
    tagline_en: "", tagline_ar: "", website: "", linkedin: "", whatsapp: "",
    description_en: "", description_ar: "",
    projectOverview_en: "", projectOverview_ar: "",
    projectStart: "", projectEnd: "",
    services_en: "", services_ar: "", technologies: "",
    employees: "", growth: "", satisfaction: "",
    projectJourney_en: "", projectJourney_ar: "",
  });

  // ── TEAM CRUD ─────────────────────────────────────────────────────────────
  const handleTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tid = testimonialForm.id || `t_${Date.now()}`;
    await saveTestimonial(tid, { ...testimonialForm, id: tid, rating: Number(testimonialForm.rating) || 5 });
    setTestimonials(await getTestimonials());
    setIsAddingTestimonial(false);
    setEditingTestimonial(null);
    resetTestimonialForm();
  };

  const handleDeleteTestimonial = async (id: string) => {
    askConfirm("Delete this testimonial?", async () => {
      await deleteTestimonial(id);
      setTestimonials(testimonials.filter(t => t.id !== id));
      showToast("Testimonial deleted.", "info");
    });
  };

  const resetTestimonialForm = () => setTestimonialForm({
    id: "", author: "", company: "", text_en: "", text_ar: "", rating: 5, photo: ""
  });

  const handleMemberSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const mid = memberForm.id || `m_${Date.now()}`;
    await saveTeam(mid, { ...memberForm, id: mid, order: memberForm.order || team.length + 1 });
    setTeam(await getTeam());
    setIsAddingMember(false);
    setEditingMember(null);
    resetMemberForm();
  };

  const handleDeleteMember = async (id: string) => {
    askConfirm("Remove this team member?", async () => {
      await deleteTeam(id);
      setTeam(team.filter(m => m.id !== id));
      showToast("Member removed.", "info");
    });
  };

  const resetMemberForm = () => setMemberForm({
    id: "", name_en: "", name_ar: "", role_en: "", role_ar: "", photo: "", linkedin: "", order: 0
  });

  if (!authorized || !settings || !config) {
    return (
      <div className="min-h-screen bg-background-dark flex items-center justify-center text-white/50 text-sm font-mono tracking-widest">
        ESTABLISHING CONSOLE LINK...
      </div>
    );
  }

  const sidebarTabs = [
    { id: "overview", label: "Control Center",  icon: Terminal },
    { id: "leads",    label: "Leads Grid",       icon: Bell, badge: leads.filter(l => !l.read).length },
    { id: "settings", label: "Settings",         icon: SettingsIcon },
    { id: "config",   label: "Site Config",      icon: Layout },
    { id: "projects", label: "Projects",         icon: Database },
    { id: "services", label: "Services",         icon: Cpu },
    { id: "clients",  label: "Clients",          icon: Globe },
    { id: "testimonials", label: "Testimonials", icon: CheckCircle },
    { id: "team",     label: "Our Team",         icon: Users },
  ];

  const unreadCount = leads.filter(l => !l.read).length;

  return (
    <div className="min-h-screen bg-background-dark text-white font-dm-sans flex flex-col pt-20">

      {/* ── Toast Notifications ── */}
      <div className="fixed top-20 right-4 z-[200] flex flex-col gap-2 pointer-events-none" aria-live="polite">
        {toasts.map(t => (
          <div
            key={t.id}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-syne font-semibold shadow-2xl pointer-events-auto transition-all duration-300 animate-in slide-in-from-right ${
              t.type === "success" ? "bg-green-500/15 border border-green-500/30 text-green-400"
              : t.type === "error" ? "bg-red-500/15 border border-red-500/30 text-red-400"
              : "bg-brand-cyan/15 border border-brand-cyan/30 text-brand-cyan"
            }`}
          >
            <span>{t.type === "success" ? "✓" : t.type === "error" ? "✗" : "ℹ"}</span>
            <span>{t.msg}</span>
          </div>
        ))}
      </div>

      {/* ── Confirm Dialog ── */}
      {confirmState && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4" style={{ background: "rgba(2,5,10,0.75)", backdropFilter: "blur(8px)" }}>
          <div className="bg-[#0b1f3a] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl flex flex-col gap-4">
            <p className="text-white font-syne font-semibold text-base">{confirmState.msg}</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 rounded-xl border border-white/10 text-white/60 hover:text-white hover:bg-white/5 text-sm font-syne font-semibold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => { confirmState.onConfirm(); setConfirmState(null); }}
                className="px-4 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 text-sm font-syne font-semibold transition-all cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/5 bg-background-dark/95 backdrop-blur py-3 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileDrawerOpen(true)}
            className="lg:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Cpu className="w-5 h-5 text-brand-cyan" />
          <h1 className="font-syne font-bold text-sm sm:text-base tracking-wider">DEVSMARTX ADMIN</h1>
          <span className="px-2 py-0.5 rounded bg-brand-cyan/10 border border-brand-cyan/25 text-brand-cyan text-[9px] uppercase font-mono hidden sm:inline-block">
            {isFirebaseActive ? "Live" : "Mock"}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {/* Push notification enable button — desktop only */}
          {isFirebaseActive && pushStatus !== "unsupported" && (
            <div className="relative">
              <button
                onClick={enablePushNotifications}
                disabled={pushStatus === "enabled" || pushStatus === "loading"}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold font-syne transition-colors cursor-pointer disabled:cursor-default ${
                  pushStatus === "enabled"
                    ? "border-green-500/25 text-green-400 bg-green-500/10"
                    : pushStatus === "denied"
                    ? "border-red-500/20 text-red-400 hover:bg-red-500/10"
                    : "border-brand-cyan/25 text-brand-cyan hover:bg-brand-cyan/10"
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span className="hidden md:inline">
                  {pushStatus === "enabled" ? "الإشعارات مفعّلة"
                    : pushStatus === "loading" ? "جاري التفعيل..."
                    : pushStatus === "denied" ? "محظورة"
                    : "فعّل الإشعارات"}
                </span>
              </button>
              {pushError && (
                <div className="absolute top-full mt-2 right-0 z-50 w-64 p-3 rounded-xl bg-[#0c1622] border border-red-500/25 text-red-400 text-[11px] leading-relaxed shadow-xl">
                  {pushError}
                  <button onClick={() => setPushError("")} className="absolute top-1 right-1 text-white/30 hover:text-white/60 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Bell with badge — always visible, taps open leads + request permission */}
          <button
            onClick={handleHeaderBellClick}
            className="relative p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-brand-cyan/30 text-white transition-all flex items-center justify-center cursor-pointer"
            title="Leads & Notifications"
          >
            <Bell className={`w-4 h-4 ${unreadCount > 0 ? "text-brand-cyan" : "text-white/50"}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-0.5 rounded-full bg-red-500 text-[9px] text-white flex items-center justify-center font-bold font-mono animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10 text-xs font-semibold font-syne transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Exit</span>
          </button>
        </div>
      </header>

      {/* ── Mobile Drawer Overlay ── */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="absolute top-0 left-0 bottom-0 w-72 bg-[#070f1c] border-r border-white/10 flex flex-col p-4 pt-6 gap-1 overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-brand-cyan" />
                <span className="font-syne font-bold text-sm text-white">ADMIN CONSOLE</span>
              </div>
              <button onClick={() => setMobileDrawerOpen(false)} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            {sidebarTabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id as AdminTab); setMobileDrawerOpen(false); }}
                  className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm font-semibold font-syne transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-brand-cyan text-brand-navy shadow-[0_0_12px_rgba(0,212,255,0.2)]"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </div>
                  {!!tab.badge && (
                    <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-[10px] text-white font-mono">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {/* Push notification button inside drawer */}
            {isFirebaseActive && pushStatus !== "unsupported" && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <button
                  onClick={enablePushNotifications}
                  disabled={pushStatus === "enabled" || pushStatus === "loading"}
                  className={`w-full flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold font-syne transition-colors cursor-pointer disabled:cursor-default ${
                    pushStatus === "enabled"
                      ? "border-green-500/25 text-green-400 bg-green-500/10"
                      : pushStatus === "denied"
                      ? "border-red-500/20 text-red-400"
                      : "border-brand-cyan/25 text-brand-cyan hover:bg-brand-cyan/10"
                  }`}
                >
                  <Bell className="w-4 h-4" />
                  {pushStatus === "enabled" ? "الإشعارات مفعّلة ✓"
                    : pushStatus === "loading" ? "جاري التفعيل..."
                    : pushStatus === "denied" ? "الإشعارات محظورة"
                    : "فعّل إشعارات الموبايل"}
                </button>
                {pushError && (
                  <div className="mt-2 p-3 rounded-xl bg-[#0c1622] border border-red-500/25 text-red-400 text-[11px] leading-relaxed relative">
                    {pushError}
                    <button onClick={() => setPushError("")} className="absolute top-1 right-1 text-white/30 hover:text-white/60 cursor-pointer">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Main Layout ── */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 max-w-7xl mx-auto w-full px-4 py-4 lg:p-6 gap-6 pb-24 lg:pb-6">

        {/* Desktop Sidebar — hidden on mobile */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-2">
          {sidebarTabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as AdminTab)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold font-syne transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-brand-cyan text-brand-navy shadow-[0_0_12px_rgba(0,212,255,0.2)]"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </div>
                {!!tab.badge && (
                  <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-[10px] text-white font-mono">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <main className="lg:col-span-9 w-full flex flex-col gap-6">

          {/* ── OVERVIEW ── */}
          {activeTab === "overview" && (
            <div className="flex flex-col gap-6 w-full">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {[
                  { label: "Leads Captured",  value: leads.length,                           color: "" },
                  { label: "Unread Leads",     value: leads.filter(l=>!l.read).length,        color: "text-brand-cyan" },
                  { label: "CMS Projects",     value: projects.length,                        color: "" },
                  { label: "CMS Services",     value: services.length,                        color: "" },
                  { label: "Testimonials",     value: testimonials.length,                    color: "" },
                  { label: "Team Members",     value: team.length,                            color: "" },
                ].map(s => (
                  <div key={s.label} className="glass-panel p-6 rounded-2xl flex flex-col gap-2">
                    <span className="text-white/40 text-[10px] uppercase font-semibold font-syne">{s.label}</span>
                    <span className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</span>
                  </div>
                ))}
              </div>

              <div className="glass-panel p-8 rounded-3xl flex flex-col gap-6 w-full">
                <div className="flex items-center justify-between">
                  <h3 className="font-syne font-bold text-lg text-white uppercase">Analytics Overview</h3>
                  <span className="text-xs text-brand-cyan font-mono font-medium">Telemetry Online</span>
                </div>
                <div className="grid grid-cols-7 gap-2 items-end h-32 border-b border-white/5 pb-2">
                  {[20, 45, 30, 80, 50, 75, 95].map((h, i) => (
                    <div key={i} className="flex flex-col items-center gap-1.5 w-full">
                      <div
                        style={{ height: `${h}%` }}
                        className="w-full rounded-t bg-gradient-to-t from-brand-navy to-brand-cyan/60"
                      />
                      <span className="text-[9px] text-white/30 font-mono">D{i + 1}</span>
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-6 font-dm-sans text-xs">
                  <div><span className="text-white/40">Organic Traffic</span><div className="text-base font-bold text-white mt-0.5">8,450</div></div>
                  <div><span className="text-white/40">Bounce Rate</span><div className="text-base font-bold text-white mt-0.5">24.2%</div></div>
                  <div><span className="text-white/40">Avg Session</span><div className="text-base font-bold text-white mt-0.5">4m 12s</div></div>
                </div>
              </div>
            </div>
          )}

          {/* ── LEADS ── */}
          {activeTab === "leads" && (
            <div className="glass-panel p-8 rounded-3xl flex flex-col gap-6 w-full overflow-hidden">
              <h3 className="font-syne font-bold text-lg text-white uppercase">Leads Inbox</h3>

              {/* Mobile card list */}
              <div className="flex flex-col gap-3 lg:hidden">
                {leads.map(lead => (
                  <div key={lead.id} className={`rounded-2xl border border-white/10 p-4 flex flex-col gap-2 ${!lead.read ? "bg-brand-cyan/[0.03]" : "bg-white/[0.01]"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-white text-sm">{lead.name}</span>
                        <span className="text-[10px] text-white/40">{lead.email}</span>
                      </div>
                      {!lead.read ? (
                        <button onClick={() => handleMarkLead(lead.id)}
                          className="shrink-0 px-2.5 py-1 rounded bg-brand-cyan/10 border border-brand-cyan/25 text-brand-cyan hover:bg-brand-cyan hover:text-brand-navy transition-all font-syne font-bold text-[10px] cursor-pointer">
                          Mark Read
                        </button>
                      ) : (
                        <span className="shrink-0 text-white/30 flex items-center gap-1 font-mono text-[10px]">
                          <CheckCircle className="w-3.5 h-3.5 text-brand-cyan" /><span>Read</span>
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><span className="text-white/40">Company</span><div className="text-white/70">{lead.company || "—"}</div></div>
                      <div><span className="text-white/40">Interest</span><div className="text-brand-cyan font-mono">{lead.service || "—"}</div></div>
                    </div>
                    {lead.message && (
                      <div className="text-xs">
                        <span className="text-white/40">Message</span>
                        <div className="text-white/50 mt-0.5">{lead.message}</div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      {lead.email && (
                        <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(lead.email)}`} target="_blank" rel="noopener noreferrer" title={lead.email}
                          className="p-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/25 text-brand-blue hover:bg-brand-blue hover:text-brand-navy transition-all">
                          <Mail className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {lead.phone && (
                        <a href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" title={lead.phone}
                          className="p-1.5 rounded-full bg-green-500/10 border border-green-500/25 text-green-500 hover:bg-green-500 hover:text-brand-navy transition-all">
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
                {leads.length === 0 && (
                  <div className="py-8 text-center text-white/30 font-mono text-xs">NO LEADS DETECTED.</div>
                )}
              </div>

              {/* Desktop table */}
              <div className="w-full overflow-x-auto hidden lg:block">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-white/40 uppercase font-syne font-bold">
                      <th className="py-3 px-4 text-start">Sender</th>
                      <th className="py-3 px-4 text-start">Company</th>
                      <th className="py-3 px-4 text-start">Interest</th>
                      <th className="py-3 px-4 text-start">Message</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map(lead => (
                      <tr key={lead.id} className={`border-b border-white/5 hover:bg-white/[0.01] ${!lead.read ? "bg-brand-cyan/[0.02]" : ""}`}>
                        <td className="py-4 px-4 font-semibold">
                          <div className="flex flex-col gap-0.5">
                            <span>{lead.name}</span>
                            <span className="text-[10px] text-white/40">{lead.email}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-white/70">{lead.company}</td>
                        <td className="py-4 px-4 text-brand-cyan font-mono">{lead.service}</td>
                        <td className="py-4 px-4 text-white/50 max-w-xs truncate">{lead.message}</td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                          {lead.email && (
                            <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(lead.email)}`} target="_blank" rel="noopener noreferrer" title={lead.email}
                              className="p-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/25 text-brand-blue hover:bg-brand-blue hover:text-brand-navy transition-all">
                              <Mail className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {lead.phone && (
                            <a href={`https://wa.me/${lead.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" title={lead.phone}
                              className="p-1.5 rounded-full bg-green-500/10 border border-green-500/25 text-green-500 hover:bg-green-500 hover:text-brand-navy transition-all">
                              <MessageCircle className="w-3.5 h-3.5" />
                            </a>
                          )}
                          {!lead.read ? (
                            <button onClick={() => handleMarkLead(lead.id)}
                              className="px-2.5 py-1 rounded bg-brand-cyan/10 border border-brand-cyan/25 text-brand-cyan hover:bg-brand-cyan hover:text-brand-navy transition-all font-syne font-bold cursor-pointer">
                              Mark Read
                            </button>
                          ) : (
                            <span className="text-white/30 flex items-center justify-center gap-1 font-mono">
                              <CheckCircle className="w-3.5 h-3.5 text-brand-cyan" /><span>Read</span>
                            </span>
                          )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {leads.length === 0 && (
                      <tr><td colSpan={5} className="py-8 text-center text-white/30 font-mono">NO LEADS DETECTED.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── SETTINGS ── */}
          {activeTab === "settings" && (
            <form onSubmit={handleSaveSettings} className="glass-panel p-8 rounded-3xl flex flex-col gap-6 w-full">
              <h3 className="font-syne font-bold text-lg text-white uppercase">Global Identity Settings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { label: "Company Name", key: "companyName", type: "text" },
                  { label: "Tagline", key: "tagline", type: "text" },
                  { label: "Contact Email", key: "email", type: "email" },
                  { label: "Contact Phone", key: "phone", type: "text" },
                ].map(f => (
                  <div key={f.key} className="flex flex-col gap-1.5">
                    <label className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">{f.label}</label>
                    <input type={f.type} value={settings[f.key] || ""} onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan/50 focus:outline-none transition-all" />
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-1.5 max-w-md">
                <FileUploadField
                  label="Company Profile PDF"
                  value={settings.companyProfilePdfUrl || ""}
                  onChange={(url) => setSettings({ ...settings, companyProfilePdfUrl: url })}
                  folder="documents"
                />
              </div>

              <button type="submit" className="px-5 py-3 rounded-xl bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all flex items-center gap-1.5 cursor-pointer w-fit">
                <Save className="w-4 h-4" /><span>Save Settings</span>
              </button>
            </form>
          )}

          {/* ── SITE CONFIG ── */}
          {activeTab === "config" && (
            <form onSubmit={handleSaveConfig} className="glass-panel p-8 rounded-3xl flex flex-col gap-6 w-full">
              <h3 className="font-syne font-bold text-lg text-white uppercase">Visual Architecture & Toggles</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {[
                  { label: "Primary Color", key: "primaryColor" },
                  { label: "Accent Color",  key: "accentColor"  },
                ].map(f => (
                  <div key={f.key} className="flex flex-col gap-1.5">
                    <label className="font-syne text-[10px] text-white/50 uppercase tracking-wider font-semibold">{f.label}</label>
                    <input type="text" value={config[f.key] || ""} onChange={(e) => setConfig({ ...config, [f.key]: e.target.value })}
                      className="px-4 py-2.5 rounded-xl bg-white/[0.02] border border-white/10 text-white font-dm-sans text-sm focus:border-brand-cyan/50 focus:outline-none transition-all" />
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-6">
                {[
                  { label: "Enable 3D Core",   key: "enableAICore" },
                  { label: "Enable Feedback",   key: "enableTestimonials" },
                  { label: "Maintenance Mode",  key: "maintenanceMode" },
                ].map(f => (
                  <label key={f.key} className="flex items-center gap-2 text-xs font-medium text-white/70">
                    <input type="checkbox" checked={config[f.key] || false} onChange={(e) => setConfig({ ...config, [f.key]: e.target.checked })}
                      className="rounded bg-black border-white/10 text-brand-cyan focus:ring-0 w-4 h-4" />
                    <span>{f.label}</span>
                  </label>
                ))}
              </div>
              <button type="submit" className="px-5 py-3 rounded-xl bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all flex items-center gap-1.5 cursor-pointer w-fit">
                <Save className="w-4 h-4" /><span>Save Config</span>
              </button>
            </form>
          )}

          {/* ── PROJECTS ── */}
          {activeTab === "projects" && (
            <div className="glass-panel p-8 rounded-3xl flex flex-col gap-6 w-full">
              <div className="flex items-center justify-between">
                <h3 className="font-syne font-bold text-lg text-white uppercase">Projects CMS</h3>
                <button onClick={() => { setIsAddingProject(true); setEditingProject(null); resetProjectForm(); }}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /><span>Add Project</span>
                </button>
              </div>

              {!isAddingProject && !editingProject ? (
                <div className="w-full overflow-x-auto text-xs">
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-white/40 uppercase font-syne font-bold">
                        <th className="py-3 px-4 text-start">Image</th>
                        <th className="py-3 px-4 text-start">Title</th>
                        <th className="py-3 px-4 text-start">Category</th>
                        <th className="py-3 px-4 text-start">Client</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projects.map(p => (
                        <tr key={p.id} className="border-b border-white/5 hover:bg-white/[0.01]">
                          <td className="py-3 px-4">
                            {p.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={p.image} alt="" className="w-10 h-10 rounded object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded bg-white/5 flex items-center justify-center">
                                <ImageIcon className="w-4 h-4 text-white/20" />
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-semibold text-white">{p.title_en}</td>
                          <td className="py-3 px-4 text-brand-cyan font-mono">{p.category}</td>
                          <td className="py-3 px-4 text-white/60">{p.client}</td>
                          <td className="py-3 px-4 text-center flex items-center justify-center gap-2">
                            <button onClick={() => {
                              setEditingProject(p);
                              setProjectForm({ ...p, technologies: (p.technologies || []).join(", "), image: p.image || p.images?.[0] || "" });
                            }} className="p-1.5 rounded bg-white/5 hover:bg-brand-cyan hover:text-brand-navy transition-all cursor-pointer">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDeleteProject(p.id)}
                              className="p-1.5 rounded bg-white/5 hover:bg-red-500 hover:text-white transition-all cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <form onSubmit={handleProjectSubmit} className="flex flex-col gap-4 border border-white/5 p-6 rounded-2xl bg-white/[0.01]">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-syne font-bold text-sm text-brand-cyan uppercase">
                      {editingProject ? "Edit Project" : "New Project"}
                    </span>
                    <button type="button" onClick={() => { setIsAddingProject(false); setEditingProject(null); }} className="text-white/40 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <ImageUploadField label="Project Cover Image" value={projectForm.image} folder="projects" onChange={(v) => setProjectForm({ ...projectForm, image: v })} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: "Title (EN)", key: "title_en" },
                      { label: "Title (AR)", key: "title_ar" },
                    ].map(f => (
                      <div key={f.key} className="flex flex-col gap-1">
                        <label className="text-[10px] text-white/50 uppercase font-semibold">{f.label}</label>
                        <input required type="text" value={(projectForm as any)[f.key]} onChange={(e) => setProjectForm({ ...projectForm, [f.key]: e.target.value })}
                          className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs focus:border-brand-cyan/50 focus:outline-none" />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Category</label>
                      <select value={projectForm.category} onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs focus:outline-none">
                        {["AI Solutions","Web Platforms","Mobile Apps","ERP & Enterprise","Automation"].map(c => (
                          <option key={c} value={c} className="bg-background-dark">{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Client Name</label>
                      <input required type="text" value={projectForm.client} onChange={(e) => setProjectForm({ ...projectForm, client: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { label: "Year", key: "year" },
                      { label: "URL (optional)", key: "url" },
                      { label: "Technologies (comma-separated)", key: "technologies" },
                    ].map(f => (
                      <div key={f.key} className="flex flex-col gap-1">
                        <label className="text-[10px] text-white/50 uppercase font-semibold">{f.label}</label>
                        <input type="text" value={(projectForm as any)[f.key]} onChange={(e) => setProjectForm({ ...projectForm, [f.key]: e.target.value })}
                          className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/50 uppercase font-semibold">Description (EN)</label>
                    <textarea rows={3} required value={projectForm.description_en} onChange={(e) => setProjectForm({ ...projectForm, description_en: e.target.value })}
                      className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/50 uppercase font-semibold">Description (AR)</label>
                    <textarea rows={3} required value={projectForm.description_ar} onChange={(e) => setProjectForm({ ...projectForm, description_ar: e.target.value })}
                      className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                  </div>

                  <button type="submit" className="px-4 py-2 mt-2 rounded bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer w-fit">
                    Save Project
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ── CLIENTS ── */}
          {activeTab === "services" && (
            <div className="glass-panel p-8 rounded-3xl flex flex-col gap-6 w-full">
              <div className="flex items-center justify-between">
                <h3 className="font-syne font-bold text-lg text-white uppercase">Services CMS</h3>
                <button onClick={() => { setIsAddingService(true); setEditingService(null); resetServiceForm(); }}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /><span>Add Service</span>
                </button>
              </div>

              {!isAddingService && !editingService ? (
                <div className="w-full overflow-x-auto text-xs">
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-white/40 uppercase font-syne font-bold">
                        <th className="py-3 px-4 text-start">Order</th>
                        <th className="py-3 px-4 text-start">Icon</th>
                        <th className="py-3 px-4 text-start">Title</th>
                        <th className="py-3 px-4 text-start">Features</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map(s => (
                        <tr key={s.id} className="border-b border-white/5 hover:bg-white/[0.01]">
                          <td className="py-3 px-4 text-white/50 font-mono">{s.order || "-"}</td>
                          <td className="py-3 px-4 text-brand-cyan font-mono">{s.icon || "Cpu"}</td>
                          <td className="py-3 px-4 font-semibold text-white">{s.title_en}</td>
                          <td className="py-3 px-4 text-white/50">{(s.features_en || []).slice(0, 2).join(", ")}</td>
                          <td className="py-3 px-4 text-center flex items-center justify-center gap-2">
                            <button onClick={() => {
                              setEditingService(s);
                              setServiceForm({
                                ...s,
                                features_en: (s.features_en || []).join(", "),
                                features_ar: (s.features_ar || []).join(", "),
                                order: s.order || services.length + 1
                              });
                            }} className="p-1.5 rounded bg-white/5 hover:bg-brand-cyan hover:text-brand-navy transition-all cursor-pointer">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDeleteService(s.id)}
                              className="p-1.5 rounded bg-white/5 hover:bg-red-500 hover:text-white transition-all cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {services.length === 0 && (
                        <tr><td colSpan={5} className="py-8 text-center text-white/30 font-mono">NO SERVICES FOUND.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <form onSubmit={handleServiceSubmit} className="flex flex-col gap-4 border border-white/5 p-6 rounded-2xl bg-white/[0.01]">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-syne font-bold text-sm text-brand-cyan uppercase">
                      {editingService ? "Edit Service" : "New Service"}
                    </span>
                    <button type="button" onClick={() => { setIsAddingService(false); setEditingService(null); }} className="text-white/40 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: "Title (EN)", key: "title_en", req: true },
                      { label: "Title (AR)", key: "title_ar", req: false },
                      { label: "Lucide Icon", key: "icon", req: true },
                      { label: "Display Order", key: "order", req: false, type: "number" },
                    ].map(f => (
                      <div key={f.key} className="flex flex-col gap-1">
                        <label className="text-[10px] text-white/50 uppercase font-semibold">{f.label}</label>
                        <input
                          type={f.type || "text"}
                          required={f.req}
                          value={(serviceForm as any)[f.key] || ""}
                          onChange={(e) => setServiceForm({ ...serviceForm, [f.key]: f.type === "number" ? parseInt(e.target.value) || 0 : e.target.value })}
                          className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs focus:border-brand-cyan/50 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/50 uppercase font-semibold">Description (EN)</label>
                    <textarea rows={3} required value={serviceForm.description_en} onChange={(e) => setServiceForm({ ...serviceForm, description_en: e.target.value })}
                      className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/50 uppercase font-semibold">Description (AR)</label>
                    <textarea rows={3} value={serviceForm.description_ar} onChange={(e) => setServiceForm({ ...serviceForm, description_ar: e.target.value })}
                      className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Features (EN, comma-separated)</label>
                      <textarea rows={2} value={serviceForm.features_en} onChange={(e) => setServiceForm({ ...serviceForm, features_en: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Features (AR, comma-separated)</label>
                      <textarea rows={2} value={serviceForm.features_ar} onChange={(e) => setServiceForm({ ...serviceForm, features_ar: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                  </div>

                  <button type="submit" className="px-4 py-2 mt-2 rounded bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer w-fit">
                    Save Service
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === "clients" && (
            <div className="glass-panel p-8 rounded-3xl flex flex-col gap-6 w-full">
              <div className="flex items-center justify-between">
                <h3 className="font-syne font-bold text-lg text-white uppercase">Clients CMS</h3>
                <button onClick={() => { setIsAddingClient(true); setEditingClient(null); resetClientForm(); }}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /><span>Add Client</span>
                </button>
              </div>

              {!isAddingClient && !editingClient ? (
                <div className="w-full overflow-x-auto text-xs">
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-white/40 uppercase font-syne font-bold">
                        <th className="py-3 px-4 text-start">Logo</th>
                        <th className="py-3 px-4 text-start">Name</th>
                        <th className="py-3 px-4 text-start">Industry</th>
                        <th className="py-3 px-4 text-start">Location</th>
                        <th className="py-3 px-4 text-start">Since</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clients.map(c => (
                        <tr key={c.id} className="border-b border-white/5 hover:bg-white/[0.01]">
                          <td className="py-3 px-4">
                            {c.logo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={c.logo} alt="" className="w-10 h-10 rounded-full object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/20 text-lg font-bold">
                                {c.name?.[0] || "?"}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-semibold text-white">{c.name}</td>
                          <td className="py-3 px-4 text-brand-cyan font-mono">{c.industry}</td>
                          <td className="py-3 px-4 text-white/60">{c.location}</td>
                          <td className="py-3 px-4 text-white/60">{c.since}</td>
                          <td className="py-3 px-4 text-center flex items-center justify-center gap-2">
                            <button onClick={() => { setEditingClient(c); setClientForm({ ...c }); }}
                              className="p-1.5 rounded bg-white/5 hover:bg-brand-cyan hover:text-brand-navy transition-all cursor-pointer">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDeleteClient(c.id)}
                              className="p-1.5 rounded bg-white/5 hover:bg-red-500 hover:text-white transition-all cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {clients.length === 0 && (
                        <tr><td colSpan={6} className="py-8 text-center text-white/30 font-mono">NO CLIENTS FOUND.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <form onSubmit={handleClientSubmit} className="flex flex-col gap-4 border border-white/5 p-6 rounded-2xl bg-white/[0.01]">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-syne font-bold text-sm text-brand-cyan uppercase">
                      {editingClient ? "Edit Client" : "New Client"}
                    </span>
                    <button type="button" onClick={() => { setIsAddingClient(false); setEditingClient(null); }} className="text-white/40 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <ImageUploadField label="Client Logo / Photo" value={clientForm.logo} folder="clients" onChange={(v) => setClientForm({ ...clientForm, logo: v })} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: "Client Name",    key: "name",     req: true  },
                      { label: "Industry",        key: "industry", req: false },
                      { label: "Location",        key: "location", req: false },
                      { label: "Client Since",    key: "since",    req: false },
                    ].map(f => (
                      <div key={f.key} className="flex flex-col gap-1">
                        <label className="text-[10px] text-white/50 uppercase font-semibold">{f.label}</label>
                        <input type="text" required={f.req} value={(clientForm as any)[f.key]} onChange={(e) => setClientForm({ ...clientForm, [f.key]: e.target.value })}
                          className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs focus:border-brand-cyan/50 focus:outline-none" />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Tagline (EN)</label>
                      <input type="text" value={clientForm.tagline_en} onChange={(e) => setClientForm({ ...clientForm, tagline_en: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Tagline (AR)</label>
                      <input type="text" value={clientForm.tagline_ar} onChange={(e) => setClientForm({ ...clientForm, tagline_ar: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold flex items-center gap-1"><Globe className="w-3 h-3" /> Website</label>
                      <input type="text" placeholder="https://..." value={clientForm.website} onChange={(e) => setClientForm({ ...clientForm, website: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold flex items-center gap-1"><Link2 className="w-3 h-3" /> LinkedIn</label>
                      <input type="text" placeholder="https://linkedin.com/..." value={clientForm.linkedin} onChange={(e) => setClientForm({ ...clientForm, linkedin: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold flex items-center gap-1"><Phone className="w-3 h-3" /> WhatsApp</label>
                      <input type="text" placeholder="201XXXXXXXXX" value={clientForm.whatsapp} onChange={(e) => setClientForm({ ...clientForm, whatsapp: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                  </div>

                  {/* Short description */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Short Description (EN)</label>
                      <textarea rows={2} value={clientForm.description_en} onChange={(e) => setClientForm({ ...clientForm, description_en: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Short Description (AR)</label>
                      <textarea rows={2} value={clientForm.description_ar} onChange={(e) => setClientForm({ ...clientForm, description_ar: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                  </div>

                  {/* Project overview */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Project Overview (EN)</label>
                      <textarea rows={3} value={clientForm.projectOverview_en} onChange={(e) => setClientForm({ ...clientForm, projectOverview_en: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Project Overview (AR)</label>
                      <textarea rows={3} value={clientForm.projectOverview_ar} onChange={(e) => setClientForm({ ...clientForm, projectOverview_ar: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                  </div>

                  {/* Dates & metrics */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {[
                      { label: "Project Start",  key: "projectStart", type: "date" },
                      { label: "Project End",    key: "projectEnd",   type: "date" },
                      { label: "Team Size",      key: "employees",    type: "text", placeholder: "e.g. 240+" },
                      { label: "Biz Growth",     key: "growth",       type: "text", placeholder: "e.g. +180%" },
                      { label: "Satisfaction",   key: "satisfaction", type: "text", placeholder: "e.g. 98%" },
                    ].map(f => (
                      <div key={f.key} className="flex flex-col gap-1">
                        <label className="text-[10px] text-white/50 uppercase font-semibold">{f.label}</label>
                        <input type={f.type} placeholder={(f as any).placeholder} value={(clientForm as any)[f.key]} onChange={(e) => setClientForm({ ...clientForm, [f.key]: e.target.value })}
                          className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs focus:border-brand-cyan/50 focus:outline-none" />
                      </div>
                    ))}
                  </div>

                  {/* Services & technologies */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Services Provided (EN, comma-separated)</label>
                      <input type="text" placeholder="AI Strategy, Custom Development, Support" value={clientForm.services_en} onChange={(e) => setClientForm({ ...clientForm, services_en: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Services Provided (AR, comma-separated)</label>
                      <input type="text" value={clientForm.services_ar} onChange={(e) => setClientForm({ ...clientForm, services_ar: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/50 uppercase font-semibold">Technologies Used (comma-separated)</label>
                    <input type="text" placeholder="AI, Next.js, Laravel, Firebase, Cloudflare R2" value={clientForm.technologies} onChange={(e) => setClientForm({ ...clientForm, technologies: e.target.value })}
                      className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                  </div>

                  {/* Project journey */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Project Journey — full story (EN)</label>
                      <textarea rows={5} placeholder="The challenge, the solution we built, the impact, the results..." value={clientForm.projectJourney_en} onChange={(e) => setClientForm({ ...clientForm, projectJourney_en: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Project Journey — full story (AR)</label>
                      <textarea rows={5} value={clientForm.projectJourney_ar} onChange={(e) => setClientForm({ ...clientForm, projectJourney_ar: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                  </div>

                  <button type="submit" className="px-4 py-2 mt-2 rounded bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer w-fit">
                    Save Client
                  </button>
                </form>
              )}
            </div>
          )}

          {/* ── TEAM ── */}
          {activeTab === "testimonials" && (
            <div className="glass-panel p-8 rounded-3xl flex flex-col gap-6 w-full">
              <div className="flex items-center justify-between">
                <h3 className="font-syne font-bold text-lg text-white uppercase">Testimonials CMS</h3>
                <button onClick={() => { setIsAddingTestimonial(true); setEditingTestimonial(null); resetTestimonialForm(); }}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /><span>Add Testimonial</span>
                </button>
              </div>

              {!isAddingTestimonial && !editingTestimonial ? (
                <div className="w-full overflow-x-auto text-xs">
                  <table className="w-full text-start border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-white/40 uppercase font-syne font-bold">
                        <th className="py-3 px-4 text-start">Photo</th>
                        <th className="py-3 px-4 text-start">Author</th>
                        <th className="py-3 px-4 text-start">Company</th>
                        <th className="py-3 px-4 text-start">Rating</th>
                        <th className="py-3 px-4 text-center">Status</th>
                        <th className="py-3 px-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {testimonials.map(t => (
                        <tr key={t.id} className="border-b border-white/5 hover:bg-white/[0.01]">
                          <td className="py-3 px-4">
                            {t.photo ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={t.photo} alt="" className="w-10 h-10 rounded-full object-cover" />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/20 text-lg font-bold">
                                {t.author?.[0] || "?"}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-4 font-semibold text-white">{t.author}</td>
                          <td className="py-3 px-4 text-white/60">{t.company}</td>
                          <td className="py-3 px-4 text-brand-cyan font-mono">{t.rating || 5}/5</td>
                          <td className="py-3 px-4 text-center">
                            {t.approved === false ? (
                              <span className="px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/25 text-amber-400 text-[10px] font-syne font-bold uppercase tracking-wider">Pending</span>
                            ) : (
                              <span className="px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-syne font-bold uppercase tracking-wider">Approved</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center flex items-center justify-center gap-2">
                            {t.approved === false && (
                              <button onClick={async () => { await saveTestimonial(t.id, { ...t, approved: true }); setTestimonials(await getTestimonials()); }}
                                className="p-1.5 rounded bg-white/5 hover:bg-emerald-500 hover:text-white transition-all cursor-pointer" title="Approve">
                                <CheckCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                            <button onClick={() => { setEditingTestimonial(t); setTestimonialForm({ ...t, rating: t.rating || 5, photo: t.photo || "" }); }}
                              className="p-1.5 rounded bg-white/5 hover:bg-brand-cyan hover:text-brand-navy transition-all cursor-pointer">
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button onClick={() => handleDeleteTestimonial(t.id)}
                              className="p-1.5 rounded bg-white/5 hover:bg-red-500 hover:text-white transition-all cursor-pointer">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {testimonials.length === 0 && (
                        <tr><td colSpan={6} className="py-8 text-center text-white/30 font-mono">NO TESTIMONIALS FOUND.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <form onSubmit={handleTestimonialSubmit} className="flex flex-col gap-4 border border-white/5 p-6 rounded-2xl bg-white/[0.01]">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-syne font-bold text-sm text-brand-cyan uppercase">
                      {editingTestimonial ? "Edit Testimonial" : "New Testimonial"}
                    </span>
                    <button type="button" onClick={() => { setIsAddingTestimonial(false); setEditingTestimonial(null); }} className="text-white/40 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <ImageUploadField label="Author Photo" value={testimonialForm.photo} folder="testimonials" onChange={(v) => setTestimonialForm({ ...testimonialForm, photo: v })} />

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Author</label>
                      <input required type="text" value={testimonialForm.author} onChange={(e) => setTestimonialForm({ ...testimonialForm, author: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs focus:border-brand-cyan/50 focus:outline-none" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Company</label>
                      <input required type="text" value={testimonialForm.company} onChange={(e) => setTestimonialForm({ ...testimonialForm, company: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs focus:border-brand-cyan/50 focus:outline-none" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Rating</label>
                      <input type="number" min={1} max={5} value={testimonialForm.rating} onChange={(e) => setTestimonialForm({ ...testimonialForm, rating: parseInt(e.target.value) || 5 })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs focus:border-brand-cyan/50 focus:outline-none" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/50 uppercase font-semibold">Quote (EN)</label>
                    <textarea rows={4} required value={testimonialForm.text_en} onChange={(e) => setTestimonialForm({ ...testimonialForm, text_en: e.target.value })}
                      className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-white/50 uppercase font-semibold">Quote (AR)</label>
                    <textarea rows={4} value={testimonialForm.text_ar} onChange={(e) => setTestimonialForm({ ...testimonialForm, text_ar: e.target.value })}
                      className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                  </div>

                  <button type="submit" className="px-4 py-2 mt-2 rounded bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer w-fit">
                    Save Testimonial
                  </button>
                </form>
              )}
            </div>
          )}

          {activeTab === "team" && (
            <div className="glass-panel p-8 rounded-3xl flex flex-col gap-6 w-full">
              <div className="flex items-center justify-between">
                <h3 className="font-syne font-bold text-lg text-white uppercase">Team Members</h3>
                <button onClick={() => { setIsAddingMember(true); setEditingMember(null); resetMemberForm(); }}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer">
                  <Plus className="w-3.5 h-3.5" /><span>Add Member</span>
                </button>
              </div>

              {!isAddingMember && !editingMember ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {team.map(m => (
                    <div key={m.id} className="flex items-center gap-4 p-4 rounded-2xl border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-colors">
                      {m.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.photo} alt="" className="w-14 h-14 rounded-full object-cover shrink-0 border border-white/10" />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-brand-navy/50 flex items-center justify-center text-xl font-bold text-brand-cyan shrink-0">
                          {m.name_en?.[0] || "?"}
                        </div>
                      )}
                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <span className="font-syne font-bold text-sm text-white truncate">{m.name_en}</span>
                        <span className="text-xs text-brand-cyan font-mono truncate">{m.role_en}</span>
                        {m.linkedin && (
                          <a href={m.linkedin} target="_blank" rel="noopener noreferrer" className="text-[10px] text-white/30 hover:text-white/60 flex items-center gap-1 transition-colors w-fit">
                            <Link2 className="w-3 h-3" /> LinkedIn
                          </a>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button onClick={() => { setEditingMember(m); setMemberForm({ ...m }); }}
                          className="p-1.5 rounded bg-white/5 hover:bg-brand-cyan hover:text-brand-navy transition-all cursor-pointer">
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteMember(m.id)}
                          className="p-1.5 rounded bg-white/5 hover:bg-red-500 hover:text-white transition-all cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {team.length === 0 && (
                    <p className="col-span-2 py-8 text-center text-white/30 font-mono text-xs">NO TEAM MEMBERS FOUND.</p>
                  )}
                </div>
              ) : (
                <form onSubmit={handleMemberSubmit} className="flex flex-col gap-4 border border-white/5 p-6 rounded-2xl bg-white/[0.01]">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <span className="font-syne font-bold text-sm text-brand-cyan uppercase">
                      {editingMember ? "Edit Member" : "New Member"}
                    </span>
                    <button type="button" onClick={() => { setIsAddingMember(false); setEditingMember(null); }} className="text-white/40 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <ImageUploadField label="Member Photo" value={memberForm.photo} folder="team" onChange={(v) => setMemberForm({ ...memberForm, photo: v })} />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { label: "Name (EN)",  key: "name_en",  req: true  },
                      { label: "Name (AR)",  key: "name_ar",  req: false },
                      { label: "Role (EN)",  key: "role_en",  req: true  },
                      { label: "Role (AR)",  key: "role_ar",  req: false },
                    ].map(f => (
                      <div key={f.key} className="flex flex-col gap-1">
                        <label className="text-[10px] text-white/50 uppercase font-semibold">{f.label}</label>
                        <input type="text" required={f.req} value={(memberForm as any)[f.key]} onChange={(e) => setMemberForm({ ...memberForm, [f.key]: e.target.value })}
                          className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs focus:border-brand-cyan/50 focus:outline-none" />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold flex items-center gap-1"><Link2 className="w-3 h-3" /> LinkedIn URL</label>
                      <input type="text" placeholder="https://linkedin.com/in/..." value={memberForm.linkedin} onChange={(e) => setMemberForm({ ...memberForm, linkedin: e.target.value })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-white/50 uppercase font-semibold">Display Order</label>
                      <input type="number" min={1} value={memberForm.order || ""} onChange={(e) => setMemberForm({ ...memberForm, order: parseInt(e.target.value) || 0 })}
                        className="px-3 py-2 rounded bg-black/40 border border-white/10 text-white text-xs" />
                    </div>
                  </div>

                  <button type="submit" className="px-4 py-2 mt-2 rounded bg-brand-cyan text-brand-navy font-bold text-xs font-syne hover:bg-white transition-all cursor-pointer w-fit">
                    Save Member
                  </button>
                </form>
              )}
            </div>
          )}

        </main>
      </div>

      {/* ── Mobile Bottom Navigation Bar ── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070f1c]/95 backdrop-blur border-t border-white/10 flex items-center justify-around px-2 py-2 safe-area-inset-bottom">
        {[
          { id: "overview",      icon: Terminal,     label: "Home"        },
          { id: "leads",         icon: Bell,         label: "Leads",  badge: unreadCount },
          { id: "projects",      icon: Database,     label: "Projects"    },
          { id: "settings",      icon: SettingsIcon, label: "Settings"    },
          { id: "more",          icon: Menu,         label: "More"        },
        ].map(item => {
          const Icon = item.icon;
          const isActive = item.id === "more" ? false : activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === "more") { setMobileDrawerOpen(true); }
                else { setActiveTab(item.id as AdminTab); }
              }}
              className={`relative flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all cursor-pointer min-w-[52px] ${
                isActive ? "text-brand-cyan" : "text-white/40 hover:text-white/70"
              }`}
            >
              {isActive && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-brand-cyan" />
              )}
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge != null && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-red-500 text-[8px] text-white flex items-center justify-center font-bold font-mono animate-pulse">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] font-syne font-semibold ${isActive ? "text-brand-cyan" : ""}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
