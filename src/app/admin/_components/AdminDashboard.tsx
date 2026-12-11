"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { collection, doc, onSnapshot, orderBy, query, setDoc } from "firebase/firestore";
import { getToken } from "firebase/messaging";
import { auth, db, getMessagingInstance, isFirebaseActive } from "@/lib/firebase";
import {
  getClients,
  getLeads,
  getProjects,
  getServices,
  getSettings,
  getSiteConfig,
  getTeam,
  getTestimonials,
} from "@/lib/data-service";
import { getAllBlogPosts, type CmsBlogPost } from "@/lib/blog-service";
import { getProducts, type Product } from "@/lib/products-service";
import {
  Bell,
  Boxes,
  CheckCircle,
  Cpu,
  Database,
  Globe,
  Layout,
  LogOut,
  Menu,
  Newspaper,
  Settings as SettingsIcon,
  Terminal,
  Users,
  X,
} from "lucide-react";
import {
  ConfirmDialog,
  Toasts,
  useToasts,
  type ConfirmState,
} from "./ui";
import { isAdminTab, type AdminTab } from "./types";
import ThemeToggle, { useAdminTheme } from "./ThemeToggle";
import OverviewTab from "./tabs/OverviewTab";
import LeadsTab from "./tabs/LeadsTab";
import SettingsTab from "./tabs/SettingsTab";
import ConfigTab from "./tabs/ConfigTab";
import ProjectsTab from "./tabs/ProjectsTab";
import ServicesTab from "./tabs/ServicesTab";
import ClientsTab from "./tabs/ClientsTab";
import ProductsTab from "./tabs/ProductsTab";
import BlogTab from "./tabs/BlogTab";
import TestimonialsTab from "./tabs/TestimonialsTab";
import TeamTab from "./tabs/TeamTab";

type PushStatus = "idle" | "loading" | "enabled" | "denied" | "unsupported";

export default function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const { toasts, showToast, dismiss } = useToasts();
  const { theme, toggle: toggleTheme } = useAdminTheme();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const askConfirm = useCallback((state: ConfirmState) => setConfirmState(state), []);

  // Data caches
  const [leads, setLeads] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [config, setConfig] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [team, setTeam] = useState<any[]>([]);
  const [posts, setPosts] = useState<CmsBlogPost[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Deep links from push notifications land as /admin?tab=leads. Read it from
  // the URL directly so the component does not need a Suspense boundary.
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (isAdminTab(tab)) setActiveTab(tab);
  }, []);

  // Keep the URL in step with the active tab so a refresh stays put.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (activeTab === "overview") url.searchParams.delete("tab");
    else url.searchParams.set("tab", activeTab);
    window.history.replaceState(null, "", url.toString());
  }, [activeTab]);

  const loadAll = useCallback(async () => {
    try {
      const [
        leadsData,
        settingsData,
        configData,
        projectsData,
        servicesData,
        clientsData,
        testimonialsData,
        teamData,
        postsData,
        productsData,
      ] = await Promise.all([
        getLeads(),
        getSettings(),
        getSiteConfig(),
        getProjects(),
        getServices(),
        getClients(),
        getTestimonials(),
        getTeam(),
        getAllBlogPosts(),
        getProducts(),
      ]);
      setLeads(leadsData);
      setSettings(settingsData);
      setConfig(configData);
      setProjects(projectsData);
      setServices(servicesData);
      setClients(clientsData);
      setTestimonials(testimonialsData);
      setTeam(teamData);
      setPosts(postsData);
      setProducts(productsData);
      setLoadError("");
    } catch (error) {
      console.error("Admin data load failed:", error);
      setLoadError((error as Error).message || "Could not load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const reloadLeads = useCallback(async () => {
    setLeads(await getLeads());
  }, []);

  // ── Push notifications ────────────────────────────────────────────────────
  const [pushStatus, setPushStatus] = useState<PushStatus>("idle");
  const [pushError, setPushError] = useState("");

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
      setPushError(
        "This browser does not support notifications. On iPhone, add the site to your home screen first, then open it from that icon."
      );
      return;
    }

    setPushStatus("loading");
    try {
      let permission = Notification.permission;
      if (permission === "default") permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setPushStatus(permission === "denied" ? "denied" : "idle");
        setPushError(`Notification permission was not granted (${permission}).`);
        return;
      }

      if (!("serviceWorker" in navigator)) {
        setPushStatus("unsupported");
        setPushError("This browser does not support service workers, which notifications require.");
        return;
      }

      const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
      const messaging = await getMessagingInstance();
      if (!messaging) {
        setPushStatus("unsupported");
        setPushError("Firebase Messaging could not start on this device or browser.");
        return;
      }

      const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
      if (!vapidKey) {
        setPushStatus("idle");
        setPushError("NEXT_PUBLIC_FIREBASE_VAPID_KEY is missing from the environment.");
        return;
      }

      const token = await getToken(messaging, { vapidKey, serviceWorkerRegistration: registration });
      if (!token) {
        setPushStatus("idle");
        setPushError("Firebase Messaging did not return a device token.");
        return;
      }

      await setDoc(doc(db, "adminPushTokens", token), {
        createdAt: new Date().toISOString(),
        userAgent: navigator.userAgent,
        email: adminEmail,
      });
      setPushStatus("enabled");
      showToast("Push notifications enabled on this device ✓");
    } catch (error: any) {
      console.error("Push registration failed:", error);
      setPushStatus("idle");
      const detail = [error?.name, error?.code, error?.message].filter(Boolean).join(" — ");
      setPushError(`Could not enable notifications: ${detail || "unknown error"}`);
    }
  };

  // ── Live updates for the two collections visitors can write to ────────────
  useEffect(() => {
    if (!isFirebaseActive || loading) return;

    const notify = (title: string, body: string) => {
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        new Notification(title, { body, icon: "/logo.png" });
      }
    };

    let firstLeads = true;
    const unsubLeads = onSnapshot(
      query(collection(db, "leads"), orderBy("createdAt", "desc")),
      (snap) => {
        setLeads(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
        if (firstLeads) {
          firstLeads = false;
          return;
        }
        snap.docChanges().forEach((change) => {
          if (change.type === "added") {
            const lead = change.doc.data();
            notify("New Project Request", `${lead.name || "Someone"} sent a project inquiry`);
            showToast(`New lead from ${lead.name || "someone"}`, "info");
          }
        });
      },
      (error) => console.error("Leads subscription failed:", error)
    );

    let firstReviews = true;
    const unsubReviews = onSnapshot(
      query(collection(db, "testimonials")),
      (snap) => {
        setTestimonials(snap.docs.map((d) => ({ ...d.data(), id: d.id })));
        if (firstReviews) {
          firstReviews = false;
          return;
        }
        snap.docChanges().forEach((change) => {
          if (change.type === "added" && change.doc.data().approved === false) {
            const review = change.doc.data();
            notify("New Review Submitted", `${review.author || "Someone"} left a review pending approval`);
            showToast(`New review from ${review.author || "someone"} needs approval`, "info");
          }
        });
      },
      (error) => console.error("Testimonials subscription failed:", error)
    );

    return () => {
      unsubLeads();
      unsubReviews();
    };
  }, [loading, showToast]);

  // Mock mode: mirror changes made in another tab.
  useEffect(() => {
    if (isFirebaseActive) return;
    const onStorage = (e: StorageEvent) => {
      if (e.key === "devsmartx_leads") {
        try {
          setLeads(JSON.parse(e.newValue || "[]"));
        } catch (err) {
          console.error("Failed to parse mock leads", err);
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const handleLogout = async () => {
    try {
      // Clear the server session first so the cookie cannot outlive the client.
      await fetch("/api/admin/session", { method: "DELETE" });
      if (isFirebaseActive && auth?.currentUser) await signOut(auth);
      localStorage.removeItem("devsmartx_admin_session");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  const unreadCount = leads.filter((l) => !l.read).length;
  const pendingReviews = testimonials.filter((t) => t.approved === false).length;
  const draftCount = posts.filter((p) => !p.published).length;

  const sidebarTabs: { id: AdminTab; label: string; icon: typeof Terminal; badge?: number }[] = [
    { id: "overview", label: "Control Center", icon: Terminal },
    { id: "leads", label: "Leads Inbox", icon: Bell, badge: unreadCount },
    { id: "settings", label: "Settings", icon: SettingsIcon },
    { id: "config", label: "Appearance", icon: Layout },
    { id: "projects", label: "Projects", icon: Database },
    { id: "services", label: "Services", icon: Cpu },
    { id: "clients", label: "Clients", icon: Globe },
    { id: "products", label: "Products", icon: Boxes },
    { id: "blog", label: "Blog", icon: Newspaper, badge: draftCount },
    { id: "testimonials", label: "Testimonials", icon: CheckCircle, badge: pendingReviews },
    { id: "team", label: "Our Team", icon: Users },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background-dark flex flex-col items-center justify-center gap-4 px-6">
        <div className="w-full max-w-4xl flex flex-col gap-4" aria-busy="true" aria-live="polite">
          <div className="h-8 w-56 rounded-lg bg-white/5 animate-pulse" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-24 rounded-2xl bg-white/5 animate-pulse" />
            ))}
          </div>
          <div className="h-48 rounded-3xl bg-white/5 animate-pulse" />
          <span className="text-white/40 text-xs font-mono tracking-widest text-center">
            LOADING CONSOLE...
          </span>
        </div>
      </div>
    );
  }

  if (loadError || !settings || !config) {
    return (
      <div className="min-h-screen bg-background-dark flex flex-col items-center justify-center gap-4 px-6 text-center">
        <X className="w-10 h-10 text-red-400" />
        <h2 className="text-white font-syne font-bold text-lg">Could not load the console</h2>
        <p className="text-white/50 text-sm max-w-md font-dm-sans">
          {loadError || "Settings could not be read from Firestore."}
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => {
              setLoading(true);
              loadAll();
            }}
            className="px-4 py-2 rounded-xl bg-brand-cyan text-brand-navy font-bold text-xs font-syne cursor-pointer"
          >
            Try again
          </button>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl border border-white/10 text-white/60 text-xs font-syne cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const renderTab = () => {
    switch (activeTab) {
      case "overview":
        return (
          <OverviewTab
            leads={leads}
            projects={projects}
            services={services}
            clients={clients}
            testimonials={testimonials}
            team={team}
            posts={posts}
            products={products}
            goToTab={setActiveTab}
          />
        );
      case "leads":
        return (
          <LeadsTab leads={leads} reload={reloadLeads} showToast={showToast} askConfirm={askConfirm} />
        );
      case "settings":
        return <SettingsTab settings={settings} onSaved={setSettings} showToast={showToast} />;
      case "config":
        return <ConfigTab config={config} onSaved={setConfig} showToast={showToast} />;
      case "projects":
        return (
          <ProjectsTab
            projects={projects}
            setProjects={setProjects}
            showToast={showToast}
            askConfirm={askConfirm}
          />
        );
      case "services":
        return (
          <ServicesTab
            services={services}
            setServices={setServices}
            showToast={showToast}
            askConfirm={askConfirm}
          />
        );
      case "clients":
        return (
          <ClientsTab
            clients={clients}
            setClients={setClients}
            showToast={showToast}
            askConfirm={askConfirm}
          />
        );
      case "products":
        return (
          <ProductsTab
            products={products}
            setProducts={setProducts}
            showToast={showToast}
            askConfirm={askConfirm}
          />
        );
      case "blog":
        return <BlogTab posts={posts} setPosts={setPosts} showToast={showToast} askConfirm={askConfirm} />;
      case "testimonials":
        return (
          <TestimonialsTab
            testimonials={testimonials}
            setTestimonials={setTestimonials}
            showToast={showToast}
            askConfirm={askConfirm}
          />
        );
      case "team":
        return <TeamTab team={team} setTeam={setTeam} showToast={showToast} askConfirm={askConfirm} />;
    }
  };

  const pushButtonLabel =
    pushStatus === "enabled"
      ? "Notifications on"
      : pushStatus === "loading"
        ? "Enabling..."
        : pushStatus === "denied"
          ? "Blocked"
          : "Enable alerts";

  return (
    <div className="min-h-screen bg-background-dark text-white font-dm-sans flex flex-col pt-20">
      <Toasts toasts={toasts} dismiss={dismiss} />
      <ConfirmDialog state={confirmState} onClose={() => setConfirmState(null)} />

      {/* ── Header ── */}
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/5 bg-background-dark/95 backdrop-blur py-3 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open navigation"
            className="lg:hidden p-2 rounded-lg bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <Menu className="w-4 h-4" />
          </button>
          <Cpu className="w-5 h-5 text-brand-cyan shrink-0" />
          <h1 className="font-syne font-bold text-sm sm:text-base tracking-wider truncate">
            DEVSMARTX ADMIN
          </h1>
          <span className="px-2 py-0.5 rounded bg-brand-cyan/10 border border-brand-cyan/25 text-brand-cyan text-[9px] uppercase font-mono hidden sm:inline-block">
            {isFirebaseActive ? "Live" : "Mock"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="hidden xl:inline text-white/35 text-[11px] font-mono truncate max-w-[14rem]">
            {adminEmail}
          </span>

          <ThemeToggle theme={theme} toggle={toggleTheme} />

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
                <span className="hidden md:inline">{pushButtonLabel}</span>
              </button>
              {pushError && (
                <div className="absolute top-full mt-2 right-0 z-50 w-72 p-3 rounded-xl bg-[#0c1622] border border-red-500/25 text-red-400 text-[11px] leading-relaxed shadow-xl">
                  {pushError}
                  <button
                    onClick={() => setPushError("")}
                    aria-label="Dismiss"
                    className="absolute top-1 right-1 text-white/30 hover:text-white/60 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            onClick={() => setActiveTab("leads")}
            className="relative p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 hover:border-brand-cyan/30 text-white transition-all flex items-center justify-center cursor-pointer"
            aria-label={`Leads inbox${unreadCount ? `, ${unreadCount} unread` : ""}`}
            title="Leads inbox"
          >
            <Bell className={`w-4 h-4 ${unreadCount > 0 ? "text-brand-cyan" : "text-white/50"}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-0.5 rounded-full bg-red-500 text-[9px] text-white flex items-center justify-center font-bold font-mono">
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

      {/* ── Mobile drawer ── */}
      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setMobileDrawerOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div
            className="absolute top-0 left-0 bottom-0 w-72 bg-[#070f1c] border-r border-white/10 flex flex-col p-4 pt-6 gap-1 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-brand-cyan" />
                <span className="font-syne font-bold text-sm text-white">ADMIN CONSOLE</span>
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation"
                className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {sidebarTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMobileDrawerOpen(false);
                  }}
                  aria-current={activeTab === tab.id ? "page" : undefined}
                  className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm font-semibold font-syne transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-brand-cyan text-brand-navy shadow-[0_0_12px_rgba(0,212,255,0.2)]"
                      : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </span>
                  {!!tab.badge && (
                    <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-[10px] text-white font-mono">
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Main layout ── */}
      <div
        className={`flex-1 grid grid-cols-1 lg:grid-cols-12 mx-auto w-full px-4 py-4 lg:p-6 gap-6 pb-24 lg:pb-6 ${
          activeTab === "leads" ? "max-w-[110rem]" : "max-w-7xl"
        }`}
      >
        <aside className="hidden lg:flex lg:col-span-3 xl:col-span-2 flex-col gap-2">
          {sidebarTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                aria-current={activeTab === tab.id ? "page" : undefined}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold font-syne transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-brand-cyan text-brand-navy shadow-[0_0_12px_rgba(0,212,255,0.2)]"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </span>
                {!!tab.badge && (
                  <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-[10px] text-white font-mono shrink-0">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        <main className="lg:col-span-9 xl:col-span-10 w-full flex flex-col gap-6 min-w-0">
          {renderTab()}
        </main>
      </div>

      {/* ── Mobile bottom nav ── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070f1c]/95 backdrop-blur border-t border-white/10 flex items-center justify-around px-2 py-2">
        {[
          { id: "overview" as const, icon: Terminal, label: "Home" },
          { id: "leads" as const, icon: Bell, label: "Leads", badge: unreadCount },
          { id: "projects" as const, icon: Database, label: "Projects" },
          { id: "blog" as const, icon: Newspaper, label: "Blog", badge: draftCount },
          { id: "more" as const, icon: Menu, label: "More" },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = item.id !== "more" && activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === "more") setMobileDrawerOpen(true);
                else setActiveTab(item.id);
              }}
              aria-label={item.label}
              className={`relative flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all cursor-pointer min-w-[52px] ${
                isActive ? "text-brand-cyan" : "text-white/40 hover:text-white/70"
              }`}
            >
              {isActive && (
                <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-brand-cyan" />
              )}
              <span className="relative">
                <Icon className="w-5 h-5" />
                {!!item.badge && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] px-0.5 rounded-full bg-red-500 text-[8px] text-white flex items-center justify-center font-bold font-mono">
                    {item.badge}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-syne font-semibold">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
