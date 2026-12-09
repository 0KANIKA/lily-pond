import { onAuthStateChanged, signInWithPopup, signOut } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { auth, googleProvider } from "./firebase-config.js";
import { deleteWish, subscribeToAdminData } from "./firestore.js";

const ADMIN_UID = "J8PjQ6CtvgNM2gzdD1OD9YnuLKe2";
const $ = (selector) => document.querySelector(selector);
const signedOutView = $("#signedOutView"), signedInView = $("#signedInView"), unauthorizedView = $("#unauthorizedView");
const signInButton = $("#signInButton"), signOutButton = $("#signOutButton"), unauthorizedSignOutButton = $("#unauthorizedSignOutButton");
const statusMessage = $("#statusMessage"), unauthorizedStatus = $("#unauthorizedStatus"), dashboardStatus = $("#dashboardStatus");
const emailValue = $("#emailValue"), uidValue = $("#uidValue"), wishesBody = $("#wishesBody");
const searchInput = $("#searchInput"), privacyFilter = $("#privacyFilter"), exportJsonButton = $("#exportJsonButton"), exportCsvButton = $("#exportCsvButton"), copyUidButton = $("#copyUidButton");
let wishes = [], stopAdminSubscription = null;

function setText(element, text) { element.textContent = text || ""; }
function formatDate(timestamp) { if (!timestamp) return "Pending"; const date = typeof timestamp.toDate === "function" ? timestamp.toDate() : new Date(timestamp); return Number.isNaN(date.getTime()) ? "Unknown" : date.toLocaleString(); }
function timestampMillis(timestamp) { if (!timestamp) return 0; if (typeof timestamp.toMillis === "function") return timestamp.toMillis(); const value = new Date(timestamp).getTime(); return Number.isNaN(value) ? 0 : value; }
function filteredWishes() { const filter = privacyFilter.value, search = searchInput.value.trim().toLowerCase(); return [...wishes].sort((a, b) => timestampMillis(b.createdAt) - timestampMillis(a.createdAt)).filter((wish) => { const privacyMatch = filter === "all" || (filter === "private" ? wish.isPrivate : !wish.isPrivate); const searchMatch = !search || [wish.name, wish.message, wish.dedicationUrl].some((value) => String(value || "").toLowerCase().includes(search)); return privacyMatch && searchMatch; }); }
function updateCounts() { setText($("#totalCount"), wishes.length); setText($("#publicCount"), wishes.filter((wish) => !wish.isPrivate).length); setText($("#privateCount"), wishes.filter((wish) => wish.isPrivate).length); }

function renderWishes() {
  wishesBody.replaceChildren();
  for (const wish of filteredWishes()) {
    const row = document.createElement("tr");
    const cells = ["td", "td", "td", "td", "td", "td"].map((tag) => document.createElement(tag));
    cells[0].textContent = formatDate(wish.createdAt);
    cells[1].textContent = wish.isPrivate ? "Private" : "Public";
    cells[2].textContent = wish.name || "Anonymous";
    cells[3].textContent = wish.message || "";
    if (wish.dedicationUrl) { const link = document.createElement("a"); link.href = wish.dedicationUrl; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = wish.dedicationUrl; cells[4].append(link); }
    const deleteButton = document.createElement("button"); deleteButton.type = "button"; deleteButton.className = "delete-button"; deleteButton.textContent = "Delete"; deleteButton.addEventListener("click", () => removeWish(wish)); cells[5].append(deleteButton);
    row.append(...cells); wishesBody.append(row);
  }
}

function showSignedOut() { signedOutView.hidden = false; signedInView.hidden = true; unauthorizedView.hidden = true; stopAdminSubscription?.(); stopAdminSubscription = null; }
function showUnauthorized() { signedOutView.hidden = true; signedInView.hidden = true; unauthorizedView.hidden = false; setText(unauthorizedStatus, "This account is not authorized."); }
function showDashboard(user) { signedOutView.hidden = true; unauthorizedView.hidden = true; signedInView.hidden = false; setText(emailValue, user.email || "No email returned"); setText(uidValue, user.uid); stopAdminSubscription?.(); stopAdminSubscription = subscribeToAdminData((next) => { wishes = next; updateCounts(); renderWishes(); }, (error, info) => setText(dashboardStatus, info?.collection === "privateWishes" ? "Public wishes loaded; protected wishes could not be read." : "Could not load dashboard data. Check Firebase permissions.")); }

async function removeWish(wish) { if (!window.confirm("Delete this wish permanently?")) return; try { await deleteWish(wish); setText(dashboardStatus, "Wish deleted."); } catch (error) { console.error("Wish deletion failed", error); setText(dashboardStatus, "The wish could not be deleted."); } }
function downloadFile(filename, content, type) { const blob = new Blob([content], { type }); const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
function exportJson() { downloadFile("waterlily-wishes.json", JSON.stringify(wishes, null, 2), "application/json"); }
function csvCell(value) { return `"${String(value ?? "").replaceAll('"', '""')}"`; }
function exportCsv() { const headings = ["id", "isPrivate", "createdAt", "name", "message", "dedicationUrl"]; const rows = wishes.map((wish) => [wish.id, wish.isPrivate, formatDate(wish.createdAt), wish.name, wish.message, wish.dedicationUrl].map(csvCell).join(",")); downloadFile("waterlily-wishes.csv", [headings.join(","), ...rows].join("\r\n"), "text/csv;charset=utf-8"); }

signInButton.addEventListener("click", async () => { signInButton.disabled = true; setText(statusMessage, "Opening Google sign-in…"); try { await signInWithPopup(auth, googleProvider); } catch (error) { console.error("Firebase sign-in failed", error); setText(statusMessage, error?.message || "Sign-in could not be completed."); } finally { signInButton.disabled = false; } });
signOutButton.addEventListener("click", () => signOut(auth).catch(() => setText(dashboardStatus, "Sign-out failed.")));
unauthorizedSignOutButton.addEventListener("click", () => signOut(auth).catch(() => setText(unauthorizedStatus, "Sign-out failed.")));
searchInput.addEventListener("input", renderWishes); privacyFilter.addEventListener("change", renderWishes); exportJsonButton.addEventListener("click", exportJson); exportCsvButton.addEventListener("click", exportCsv); copyUidButton.addEventListener("click", async () => { try { await navigator.clipboard.writeText(uidValue.textContent); setText(dashboardStatus, "UID copied."); } catch { setText(dashboardStatus, "Could not copy the UID."); } });
onAuthStateChanged(auth, (user) => { if (!user) showSignedOut(); else if (user.uid === ADMIN_UID) showDashboard(user); else showUnauthorized(); });
