/* admin.js — Dashboard admin Kembang Kelana
   Keamanan sebenarnya ada di RLS Supabase (fungsi public.is_admin()).
   Pengecekan di sini hanya untuk tampilan.
   Tambahan: admin.html?edit=<id-destinasi> langsung membuka form edit destinasi
   (dipakai oleh ikon pensil di detaildestinasi.html). */
const sb = supabase.createClient(
  "https://fvyjlwwurapxbddakdpq.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2eWpsd3d1cmFweGJkZGFrZHBxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNjkxMjUsImV4cCI6MjA5NDY0NTEyNX0.76JVhpxtplY4B0dY7VhBmh2XP_Mzooi84yPA6-vNtb0"
);
const BUCKET = "destinasi-photos";
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>'"]/g, t => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[t]));
const rp = n => (n ? "Rp " + Number(n).toLocaleString("id-ID") : "Gratis");
const tgl = d => (d ? new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-");
const NOIMG = "https://placehold.co/56x42/e3ebed/777?text=-";
let cache = { destinations: [], blog: [], reviews: [] };

function toast(m) {
  const t = $("#toast"); t.textContent = m; t.classList.add("on");
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("on"), 2800);
}

/* ── AUTH ── */
function gate(msg) {
  $("#app").classList.add("hide"); $("#gate").classList.remove("hide");
  if (msg) $("#gateMsg").textContent = msg;
}
async function init() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return gate();
  const { data: ok, error } = await sb.rpc("is_admin");
  if (error || !ok) return gate("Akun ini bukan admin" + (error ? " (fungsi is_admin belum dibuat di Supabase)." : "."));
  $("#who").textContent = session.user.email;
  $("#gate").classList.add("hide"); $("#app").classList.remove("hide");

  // Datang dari ikon edit di halaman detail: admin.html?edit=<id>
  const editId = new URLSearchParams(location.search).get("edit");
  if (editId) {
    await go("destinations");
    history.replaceState(null, "", location.pathname); // refresh tidak membuka form lagi
    openDest(editId);
  } else {
    go("overview");
  }
}
$("#loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  const b = $("#lBtn"); b.disabled = true; b.textContent = "Masuk...";
  const { error } = await sb.auth.signInWithPassword({ email: $("#lEmail").value.trim(), password: $("#lPass").value });
  b.disabled = false; b.textContent = "Masuk";
  if (error) return ($("#gateMsg").textContent = "Gagal masuk: " + error.message);
  init();
});
$("#logout").addEventListener("click", async () => { await sb.auth.signOut(); gate("Kamu sudah keluar."); });

/* ── TAB ── */
const loaders = { overview: loadStats, destinations: loadDest, blog: loadBlog, reviews: loadRev, visitors: loadVisitors };
function go(tab) {
  document.querySelectorAll("aside .nav").forEach(b => b.classList.toggle("on", b.dataset.tab === tab));
  document.querySelectorAll("main > section").forEach(s => s.classList.toggle("hide", s.id !== "t-" + tab));
  return loaders[tab]();
}
document.querySelectorAll("aside .nav").forEach(b => b.addEventListener("click", () => go(b.dataset.tab)));
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));

/* ── RINGKASAN ── */
async function loadStats() {
  const cnt = async t => (await sb.from(t).select("*", { count: "exact", head: true })).count ?? 0;
  const [d, b, r, v] = await Promise.all([cnt("destinations"), cnt("blog_posts"), cnt("reviews"), sb.rpc("visitor_stats", { p_days: 1 })]);
  const hariIni = v.error ? "-" : (v.data?.[0]?.visitors ?? 0);
  $("#stats").innerHTML = [["Destinasi", d], ["Artikel blog", b], ["Ulasan", r], ["Pengunjung hari ini", hariIni]]
    .map(([l, n]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");
}

/* ── UPLOAD ── */
async function upload(file, prefix) {
  const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
  const name = `${prefix}-${Date.now()}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(name, file, { contentType: file.type });
  if (error) throw new Error("Upload foto gagal: " + error.message);
  return sb.storage.from(BUCKET).getPublicUrl(name).data.publicUrl;
}
function bindPreview(fileSel, imgSel) {
  $(fileSel).addEventListener("change", e => {
    const f = e.target.files[0], im = $(imgSel);
    if (f) { im.src = URL.createObjectURL(f); im.classList.add("on"); }
  });
}
bindPreview("#dFile", "#dPrev"); bindPreview("#bFile", "#bPrev");
function setPrev(sel, url) { const im = $(sel); im.src = url || ""; im.classList.toggle("on", !!url); }

/* ══════════ DESTINASI ══════════ */
async function loadDest() {
  const { data, error } = await sb.from("destinations").select("*");
  if (error) return ($("#bDest").innerHTML = `<tr><td colspan="6" class="empty">Gagal memuat: ${esc(error.message)}</td></tr>`);
  cache.destinations = (data || []).sort((a, b) => (b.created_at || "").localeCompare(a.created_at || "") || a.name.localeCompare(b.name));
  renderDest();
}
function renderDest() {
  const q = $("#qDest").value.toLowerCase();
  const rows = cache.destinations.filter(d => (d.name + d.category + d.id).toLowerCase().includes(q));
  $("#bDest").innerHTML = rows.length ? rows.map(d => `
    <tr><td><img src="${esc(d.img_url || NOIMG)}" alt="" onerror="this.src='${NOIMG}'"></td>
    <td><b>${esc(d.name)}</b><br><small style="color:var(--mut)">${esc(d.id)}</small></td>
    <td><span class="tag">${esc(d.category)}</span></td><td>${rp(d.cost)}</td><td>${d.distance ?? "-"} km</td>
    <td style="white-space:nowrap"><button class="btn ghost sm" data-edit="${esc(d.id)}">Edit</button> <button class="btn del sm" data-del="${esc(d.id)}">Hapus</button></td></tr>`).join("")
    : `<tr><td colspan="6" class="empty">Belum ada destinasi.</td></tr>`;
}
$("#qDest").addEventListener("input", renderDest);
$("#bDest").addEventListener("click", e => {
  const ed = e.target.closest("[data-edit]"), dl = e.target.closest("[data-del]");
  if (ed) openDest(ed.dataset.edit);
  if (dl) delRow("destinations", "id", dl.dataset.del, "destinasi", loadDest);
});
$("#addDest").addEventListener("click", () => openDest());

let editDestId = null, editDestImg = "";
function openDest(id) {
  const d = id ? cache.destinations.find(x => x.id === id) : null;
  editDestId = d ? d.id : null; editDestImg = d?.img_url || "";
  // Kalau id diberikan tapi belum ada di Supabase → form "tambah" dengan slug terisi
  $("#dTitle").textContent = d ? "Edit destinasi" : "Tambah destinasi";
  const v = (s, val) => ($(s).value = val ?? "");
  v("#dName", d?.name); v("#dSlug", d?.id || id || ""); v("#dCat", d?.category || "nature"); v("#dCost", d?.cost ?? 0);
  v("#dRating", d?.rating); v("#dDist", d?.distance); v("#dLat", d?.lat); v("#dLng", d?.lng);
  v("#dTag", d?.tagline); v("#dMaps", d?.maps_query); v("#dDesc", d?.description); v("#dFile", "");
  setPrev("#dPrev", editDestImg); $("#dMsg").textContent = "";
  $("#dlgDest").showModal();
}
$("#fDest").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = $("#dSave"), msg = $("#dMsg"), num = s => ($(s).value === "" ? null : Number($(s).value));
  btn.disabled = true; btn.textContent = "Menyimpan..."; msg.textContent = "";
  try {
    const file = $("#dFile").files[0];
    const img_url = file ? await upload(file, "dest") : editDestImg;
    const slug = $("#dSlug").value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const row = {
      name: $("#dName").value.trim(), category: $("#dCat").value, cost: num("#dCost") || 0,
      rating: num("#dRating"), distance: num("#dDist"), lat: num("#dLat"), lng: num("#dLng"),
      tagline: $("#dTag").value.trim(), maps_query: $("#dMaps").value.trim(),
      description: $("#dDesc").value.trim(), img_url
    };
    const q = editDestId
      ? sb.from("destinations").update({ ...row, id: slug }).eq("id", editDestId)
      : sb.from("destinations").insert([{ ...row, id: slug }]);
    const { error } = await q;
    if (error) throw error;
    $("#dlgDest").close(); toast("Destinasi disimpan"); loadDest();
  } catch (err) { msg.textContent = err.message || String(err); }
  btn.disabled = false; btn.textContent = "Simpan";
});

/* ══════════ BLOG ══════════ */
async function loadBlog() {
  const { data, error } = await sb.from("blog_posts").select("*").order("published_at", { ascending: false });
  if (error) return ($("#bBlog").innerHTML = `<tr><td colspan="5" class="empty">Gagal memuat: ${esc(error.message)}</td></tr>`);
  cache.blog = data || []; renderBlog();
}
function renderBlog() {
  const q = $("#qBlog").value.toLowerCase();
  const rows = cache.blog.filter(p => (p.title + p.category).toLowerCase().includes(q));
  $("#bBlog").innerHTML = rows.length ? rows.map(p => `
    <tr><td><img src="${esc(p.img_url || NOIMG)}" alt="" onerror="this.src='${NOIMG}'"></td>
    <td><b>${esc(p.title)}</b><br><small style="color:var(--mut)">${esc(p.author_name || "")}</small></td>
    <td><span class="tag">${esc(p.category)}</span></td><td>${tgl(p.published_at)}</td>
    <td style="white-space:nowrap"><a class="btn ghost sm" style="text-decoration:none" target="_blank" href="blog-post.html?slug=${encodeURIComponent(p.slug)}">Lihat</a>
    <button class="btn ghost sm" data-edit="${esc(p.id)}">Edit</button> <button class="btn del sm" data-del="${esc(p.id)}">Hapus</button></td></tr>`).join("")
    : `<tr><td colspan="5" class="empty">Belum ada artikel.</td></tr>`;
}
$("#qBlog").addEventListener("input", renderBlog);
$("#bBlog").addEventListener("click", e => {
  const ed = e.target.closest("[data-edit]"), dl = e.target.closest("[data-del]");
  if (ed) openBlog(ed.dataset.edit);
  if (dl) delRow("blog_posts", "id", dl.dataset.del, "artikel", loadBlog);
});
$("#addBlog").addEventListener("click", () => openBlog());

let editBlogId = null, editBlogImg = "";
function openBlog(id) {
  const p = id ? cache.blog.find(x => x.id === id) : null;
  editBlogId = p ? p.id : null; editBlogImg = p?.img_url || "";
  $("#bTitleH").textContent = p ? "Edit artikel" : "Tulis artikel";
  const v = (s, val) => ($(s).value = val ?? "");
  v("#bTitle", p?.title); v("#bCat", p?.category || "destinasi");
  v("#bDate", (p?.published_at || new Date().toISOString()).slice(0, 10));
  v("#bAuthor", p?.author_name); v("#bExcerpt", p?.excerpt); v("#bContent", p?.content); v("#bFile", "");
  setPrev("#bPrev", editBlogImg); $("#bMsg").textContent = "";
  $("#dlgBlog").showModal();
}
$("#fBlog").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = $("#bSave"), msg = $("#bMsg");
  btn.disabled = true; btn.textContent = "Menyimpan..."; msg.textContent = "";
  try {
    const file = $("#bFile").files[0];
    const img_url = file ? await upload(file, "blog") : editBlogImg;
    const title = $("#bTitle").value.trim();
    const row = {
      title, category: $("#bCat").value, excerpt: $("#bExcerpt").value.trim(), content: $("#bContent").value,
      author_name: $("#bAuthor").value.trim() || "Tim Kisah Anda", img_url,
      published_at: new Date($("#bDate").value || Date.now()).toISOString()
    };
    let q;
    if (editBlogId) q = sb.from("blog_posts").update(row).eq("id", editBlogId); // slug tetap supaya link lama tidak rusak
    else {
      const base = title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").slice(0, 70) || "artikel";
      q = sb.from("blog_posts").insert([{ ...row, slug: base + "-" + Date.now().toString(36) }]);
    }
    const { error } = await q;
    if (error) throw error;
    $("#dlgBlog").close(); toast("Artikel disimpan"); loadBlog();
  } catch (err) { msg.textContent = err.message || String(err); }
  btn.disabled = false; btn.textContent = "Simpan";
});

/* ══════════ ULASAN ══════════ */
async function loadRev() {
  const { data, error } = await sb.from("reviews").select("*").order("created_at", { ascending: false }).limit(200);
  if (error) return ($("#bRev").innerHTML = `<tr><td colspan="6" class="empty">Gagal memuat: ${esc(error.message)}</td></tr>`);
  cache.reviews = data || []; renderRev();
}
function renderRev() {
  const q = $("#qRev").value.toLowerCase();
  const rows = cache.reviews.filter(r => (r.name + r.dest_id + r.text).toLowerCase().includes(q));
  $("#bRev").innerHTML = rows.length ? rows.map(r => `
    <tr><td>${esc(r.name)}</td><td>${esc(String(r.dest_id).replace(/-/g, " "))}</td>
    <td>${"★".repeat(Math.min(5, Math.max(0, r.rating | 0)))}</td>
    <td style="max-width:320px">${esc(r.text)}</td><td>${tgl(r.created_at)}</td>
    <td><button class="btn del sm" data-del="${esc(r.id)}">Hapus</button></td></tr>`).join("")
    : `<tr><td colspan="6" class="empty">Tidak ada ulasan.</td></tr>`;
}
$("#qRev").addEventListener("input", renderRev);
$("#bRev").addEventListener("click", e => {
  const dl = e.target.closest("[data-del]");
  if (dl) delRow("reviews", "id", dl.dataset.del, "ulasan", loadRev);
});

/* ── HAPUS ── */
async function delRow(table, col, val, label, reload) {
  if (!confirm(`Hapus ${label} ini? Tindakan ini tidak bisa dibatalkan.`)) return;
  const { error } = await sb.from(table).delete().eq(col, val);
  if (error) return toast("Gagal menghapus: " + error.message);
  toast("Terhapus"); reload();
}

/* ══════════ PENGUNJUNG ══════════ */
document.head.insertAdjacentHTML("beforeend", `<style>
.vis-chart{display:flex;align-items:flex-end;gap:2px;height:140px;margin:14px 0 8px;overflow-x:auto}
.vc-col{flex:1;min-width:6px;height:100%;display:flex;align-items:flex-end}
.vc-col i{display:block;width:100%;min-height:2px;background:var(--teal-d,#4f8a96);border-radius:3px 3px 0 0}
</style>`);

let visRows = [];   // terbaru dulu, sampai 365 hari
const tglPanjang = s => new Date(s + "T00:00:00").toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

async function loadVisitors() {
  const { data, error } = await sb.rpc("visitor_stats", { p_days: 365 });
  if (error) return ($("#bVis").innerHTML = `<tr><td colspan="3" class="empty">Gagal memuat: ${esc(error.message)}</td></tr>`);
  visRows = data || [];
  renderVisitors();
}

function renderVisitors() {
  const n = Number($("#visRange").value);
  const jumlah = k => visRows.slice(0, k).reduce((a, r) => a + Number(r.visitors), 0);
  $("#visStats").innerHTML = [["Hari ini", visRows[0]?.visitors ?? 0], ["Kemarin", visRows[1]?.visitors ?? 0],
    ["7 hari terakhir", jumlah(7)], ["30 hari terakhir", jumlah(30)]]
    .map(([l, v]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("");

  const rows = visRows.slice(0, n);
  const maks = Math.max(1, ...rows.map(r => Number(r.visitors)));
  $("#visChart").innerHTML = rows.slice().reverse().map(r =>
    `<div class="vc-col" title="${esc(tglPanjang(r.day))}: ${r.visitors} pengunjung"><i style="height:${Math.round(Number(r.visitors) / maks * 100)}%"></i></div>`).join("");
  $("#bVis").innerHTML = rows.length ? rows.map(r =>
    `<tr><td>${esc(tglPanjang(r.day))}</td><td><b>${r.visitors}</b></td><td>${r.views}</td></tr>`).join("")
    : `<tr><td colspan="3" class="empty">Belum ada data.</td></tr>`;
}

$("#visRange").addEventListener("change", renderVisitors);
$("#visCsv").addEventListener("click", () => {
  const baris = ["Tanggal,Pengunjung,Halaman dilihat", ...visRows.slice().reverse().map(r => `${r.day},${r.visitors},${r.views}`)];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + baris.join("\n")], { type: "text/csv;charset=utf-8" }));
  a.download = `pengunjung-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click(); URL.revokeObjectURL(a.href);
});
init();