importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyDCjnTqWGJHPoCXlUDUFozqVR5htmuxTBw",
  authDomain: "devsmartx-e5fb6.firebaseapp.com",
  projectId: "devsmartx-e5fb6",
  storageBucket: "devsmartx-e5fb6.firebasestorage.app",
  messagingSenderId: "716155488623",
  appId: "1:716155488623:web:f359a14ec4dad69568409a",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const { title, body } = payload.notification || {};
  self.registration.showNotification(title || "DevSmartX Admin", {
    body: body || "",
    icon: "/logo-circle.png",
    badge: "/logo-circle.png",
    data: payload.data || {},
  });
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/admin";
  event.waitUntil(clients.openWindow(url));
});
