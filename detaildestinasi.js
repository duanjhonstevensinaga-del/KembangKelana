// detaildestinasi.js
// Sumber data: Supabase (tabel destinations). Jarak = kolom `distance` yang diisi manual di admin.
// Ikon pensil → admin.html?edit=<id>, hanya muncul untuk admin (dicek lewat rpc is_admin).

// ── Foto lokal cadangan (dipakai hanya kalau img_url di Supabase kosong) ──
const DEST_IMAGES = {
    "museum-sribaduga": "Museum Sribaduga.svg",
    "saung-angklung-udjo": "Saung Angklung Udjo.svg",
    "great-asia-africa": "Great Asia Africa.svg",
    "situ-patenggang": "Situ Patenggang.svg",
    "gunung-putri": "Gunung Putri.svg",
    "ranca-upas": "Ranca Upas.svg",
    "kawah-putih": "Kawah Putih.svg",
    "tebing-keraton": "Tebing Keraton.svg",
    "tahura-juanda": "Tahura Juanda.svg",
    "geger-kalong": "Geger Kalong Girang.svg",
    "warung-sebelah": "Warung Sebelah.svg",
    "kampung-daun": "Kampung Kecil.svg",
    "deli-bakes": "Deli Bakes.svg",
    "sudut-pandang-cafe": "Sudut Pandang Cafe.svg",
    "nara-park": "Nara Park.svg",
    "peach-of-cake": "Peach of Cake.svg",
    "orchid-forest": "Orchid Forest.svg",
};
const NO_IMAGE = "https://placehold.co/400x260/ccc/333?text=No+Image";
const resolveImage = id => DEST_IMAGES[id] || NO_IMAGE;

// ── SUPABASE CONFIG ──
const SUPABASE_URL = "https://fvyjlwwurapxbddakdpq.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2eWpsd3d1cmFweGJkZGFrZHBxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNjkxMjUsImV4cCI6MjA5NDY0NTEyNX0.76JVhpxtplY4B0dY7VhBmh2XP_Mzooi84yPA6-vNtb0";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── HELPERS ──
function getParam(key) {
    return new URLSearchParams(window.location.search).get(key);
}

function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 2400);
}

function escapeHTML(str) {
    if (!str) return "";
    return String(str).replace(/[&<>'"]/g, t => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[t] || t
    ));
}

const labelKm = v => (v === null || v === undefined || v === "" ? "—" : v + " km");
const currentDestId = getParam("id") || "saung-angklung-udjo";

// ── AUTH: bar admin + ikon edit ──
async function initDetailAuth() {
    // Sisa flag logout dari versi lama
    const hasLogoutFlag = localStorage.getItem('kisahanda_logout') ||
        new URLSearchParams(location.search).get('logout');
    if (hasLogoutFlag) {
        localStorage.removeItem('kisahanda_logout');
        Object.keys(localStorage).forEach(k => {
            if (k.startsWith('sb-') || k.includes('supabase') || k.includes('kisahanda')) localStorage.removeItem(k);
        });
        try { await supabaseClient.auth.signOut({ scope: 'global' }); } catch (_) { }
        history.replaceState(null, '', location.pathname + (location.search.replace(/[?&]logout=1/, '') || ''));
        return;
    }

    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session?.user) return;
    const user = session.user;

    // Satu-satunya sumber kebenaran: fungsi is_admin() di Supabase
    let isAdminUser = false;
    try {
        const { data } = await supabaseClient.rpc('is_admin');
        isAdminUser = data === true;
    } catch (_) { }

    const bar = document.getElementById('authBar');
    const email = document.getElementById('authBarEmail');
    const badge = document.getElementById('authBarBadge');
    const name = user.user_metadata?.full_name || user.user_metadata?.name || user.email.split('@')[0];
    if (bar) bar.style.display = 'flex';
    if (email) email.textContent = name;
    if (badge) badge.style.display = isAdminUser ? 'inline-flex' : 'none';

    if (isAdminUser) {
        ['navEditLink', 'editDestLink'].forEach(elId => {
            const a = document.getElementById(elId);
            if (a) {
                a.href = 'admin.html?edit=' + encodeURIComponent(currentDestId);
                a.style.visibility = 'visible';
            }
        });
    }
}
initDetailAuth();

// ── LOAD DETAIL DESTINASI (Supabase) ──
async function loadDetail() {
    const id = currentDestId;

    const { data, error } = await supabaseClient
        .from("destinations")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error || !data) {
        document.getElementById("navTitle").textContent = "Destinasi tidak ditemukan";
        document.getElementById("destName").textContent = "Destinasi tidak ditemukan";
        document.getElementById("destTagline").textContent = "Data belum ada atau sudah dihapus.";
        document.getElementById("destCategory").textContent = "—";
        document.getElementById("destRating").textContent = "⭐ —";
        document.getElementById("destDistance").textContent = "📍 —";
        document.getElementById("destDesc").textContent = "";
        return;
    }

    const dest = {
        id: data.id,
        name: data.name,
        tagline: data.tagline || "",
        category: data.category,
        rating: data.rating ?? "0.0",
        distance: data.distance,
        img: data.img_url || resolveImage(id),
        desc: data.description || "",
        mapsQuery: data.maps_query || data.name + " Bandung",
    };

    document.title = dest.name + " \u2014 Kisah Anda";
    document.getElementById("navTitle").textContent = dest.name;
    document.getElementById("destName").textContent = dest.name;
    document.getElementById("destTagline").textContent = dest.tagline;
    document.getElementById("destCategory").textContent = dest.category;
    document.getElementById("destRating").textContent = "\u2B50 " + dest.rating;
    document.getElementById("destDistance").textContent = "\uD83D\uDCCD " + labelKm(dest.distance);
    document.getElementById("destDesc").textContent = dest.desc;

    const mainImg = document.getElementById("destImg");
    mainImg.src = dest.img;
    mainImg.alt = dest.name;
    mainImg.addEventListener("error", function onErr() {
        mainImg.removeEventListener("error", onErr);
        mainImg.src = NO_IMAGE;
    });

    document.getElementById("btnLocation").href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(dest.mapsQuery);
    document.getElementById("btnInfo").href = "https://www.google.com/search?q=" + encodeURIComponent(dest.name + " Bandung wisata");

    loadOthers(id);
}

// ── DESTINASI LAINNYA (Supabase) ──
async function loadOthers(id) {
    const grid = document.getElementById("otherGrid");
    const { data } = await supabaseClient
        .from("destinations")
        .select("id, name, category, distance, img_url")
        .neq("id", id)
        .limit(20);

    const others = (data || []).sort(() => 0.5 - Math.random()).slice(0, 3);
    grid.innerHTML = others.map(d => {
        const img = d.img_url || resolveImage(d.id);
        return '<a class="other-card" href="detaildestinasi.html?id=' + encodeURIComponent(d.id) + '">' +
            '<img src="' + escapeHTML(img) + '" alt="' + escapeHTML(d.name) + '" ' +
            'onerror="this.onerror=null;this.src=\'' + NO_IMAGE + '\'" />' +
            '<div class="other-card-info"><h4>' + escapeHTML(d.name) + '</h4>' +
            '<p class="other-dist">' + escapeHTML(d.category) + ' \u00B7 \uD83D\uDCCD ' + escapeHTML(labelKm(d.distance)) + '</p>' +
            '</div></a>';
    }).join("");
}

// ── REVIEWS ──
let selectedRatingInput = 0;

async function loadDestinationReviews() {
    const reviewsList = document.getElementById("reviewsList");
    if (!reviewsList) return;

    reviewsList.innerHTML = `<p class="loading-reviews">Memuat ulasan...</p>`;

    const { data: reviews, error } = await supabaseClient
        .from("reviews")
        .select("*")
        .eq("dest_id", currentDestId)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Gagal memuat ulasan:", error);
        reviewsList.innerHTML = `<p class="empty-reviews">Gagal memuat ulasan. Coba refresh halaman.</p>`;
        return;
    }

    if (!reviews || reviews.length === 0) {
        reviewsList.innerHTML = `<p class="empty-reviews">Belum ada cerita perjalanan di sini. Jadilah yang pertama membagikan ulasan!</p>`;
        updateOverviewStats("0.0", 0);
        return;
    }

    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = (totalRating / reviews.length).toFixed(1);
    updateOverviewStats(avgRating, reviews.length);

    reviewsList.innerHTML = reviews.map(rev => {
        const dateFormatted = new Date(rev.created_at).toLocaleDateString("id-ID", {
            day: "numeric", month: "long", year: "numeric"
        });
        const filledStars = "★".repeat(rev.rating) + "☆".repeat(5 - rev.rating);
        return `
            <div class="review-item-card">
                <div class="review-item-header">
                    <span class="reviewer-name">${escapeHTML(rev.name)}</span>
                    <span class="review-item-stars">${filledStars}</span>
                </div>
                <p class="reviewer-text">"${escapeHTML(rev.text)}"</p>
                ${fotoHTML(rev.photo_urls)}
                <div class="review-item-date">${dateFormatted}</div>
            </div>
        `;
    }).join("");
}

function updateOverviewStats(avg, count) {
    const avgText = document.getElementById("reviewsAverageRating");
    const avgStars = document.getElementById("reviewsAverageStars");
    const cntText = document.getElementById("reviewsCount");

    if (avgText) avgText.innerText = count > 0 ? avg : "0.0";
    if (cntText) cntText.innerText = `(${count} ulasan)`;
    if (avgStars) {
        const round = Math.round(parseFloat(avg));
        avgStars.innerText = count > 0
            ? "★".repeat(round) + "☆".repeat(5 - round)
            : "☆☆☆☆☆";
    }

    // Sinkronkan chip rating di kartu detail
    const ratingChip = document.getElementById("destRating");
    if (ratingChip && count > 0) {
        ratingChip.textContent = "⭐ " + avg;
    }
}

// ── STAR INPUT ──
function highlightStarsOnHover(val) {
    document.querySelectorAll("#ratingInputStars span").forEach(s => {
        const v = parseInt(s.getAttribute("data-value"));
        s.innerText = v <= val ? "★" : "☆";
        s.classList.toggle("hover", v <= val);
    });
}

function updateInputStars(val) {
    document.querySelectorAll("#ratingInputStars span").forEach(s => {
        const v = parseInt(s.getAttribute("data-value"));
        s.innerText = v <= val ? "★" : "☆";
        s.classList.toggle("active", v <= val);
    });
}

function resetInputStars() {
    selectedRatingInput = 0;
    document.querySelectorAll("#ratingInputStars span").forEach(s => {
        s.innerText = "☆";
        s.classList.remove("active", "hover");
    });
}

// ── DOM READY ──
document.addEventListener("DOMContentLoaded", () => {
    loadDetail();
    loadDestinationReviews();

    const reviewForm = document.getElementById("reviewForm");
    const btnToggleForm = document.getElementById("btnToggleForm");
    const btnCancelReview = document.getElementById("btnCancelReview");
    const starContainer = document.getElementById("ratingInputStars");

        btnToggleForm?.addEventListener("click", async () => {
        if (!(await perluLogin())) return;
        reviewForm.classList.remove("hidden");
        reviewForm.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    btnCancelReview?.addEventListener("click", () => {
        reviewForm.classList.add("hidden");
        reviewForm.reset();
        resetInputStars();
    });

    starContainer?.querySelectorAll("span").forEach(star => {
        star.addEventListener("click", e => {
            selectedRatingInput = parseInt(e.target.getAttribute("data-value"));
            updateInputStars(selectedRatingInput);
        });
        star.addEventListener("mouseenter", e => {
            highlightStarsOnHover(parseInt(e.target.getAttribute("data-value")));
        });
        star.addEventListener("mouseleave", () => {
            highlightStarsOnHover(selectedRatingInput);
        });
    });

        // ── SUBMIT ULASAN KE SUPABASE (wajib login, bisa dengan foto) ──
    reviewForm?.addEventListener("submit", async e => {
        e.preventDefault();
        const user = await perluLogin();
        if (!user) return;

        const reviewerName = document.getElementById("reviewName").value.trim();
        const reviewerText = document.getElementById("reviewText").value.trim();
        if (!reviewerName) { showToast("Masukkan nama kamu dulu ya!"); return; }
        if (selectedRatingInput === 0) { showToast("Pilih rating bintang dulu ya!"); return; }
        if (!reviewerText) { showToast("Ceritakan pengalamanmu dulu!"); return; }

        const btnSubmit = document.getElementById("btnSubmitReview");
        btnSubmit.disabled = true;
        try {
            const urls = [];
            for (let n = 0; n < fotoDipilih.length; n++) {
                btnSubmit.textContent = `Mengunggah foto ${n + 1}/${fotoDipilih.length}...`;
                urls.push(await unggahFoto(fotoDipilih[n], user.id, n));
            }
            btnSubmit.textContent = "Mengirim...";
            const { error } = await supabaseClient.from("reviews").insert([{
                dest_id: currentDestId, name: reviewerName, rating: selectedRatingInput,
                text: reviewerText, photo_urls: urls, user_id: user.id,
            }]);
            if (error) throw error;
        } catch (err) {
            console.error("Gagal mengirim ulasan:", err);
            showToast("❌ Gagal mengirim: " + (err.message || "coba lagi"));
            btnSubmit.disabled = false; btnSubmit.textContent = "Kirim Ulasan";
            return;
        }
        btnSubmit.disabled = false; btnSubmit.textContent = "Kirim Ulasan";
        reviewForm.classList.add("hidden");
        reviewForm.reset();
        resetInputStars(); resetFoto();
        showToast("✨ Ulasan kamu berhasil dikirim!");
        loadDestinationReviews();
    });
});

/* ══════════════════════════════════════
   LOGOUT HANDLER
══════════════════════════════════════ */
document.body.addEventListener('click', async (e) => {
    if (!e.target.closest('#btnLogout')) return;
    try { await supabaseClient.auth.signOut({ scope: 'global' }); } catch (_) { }
    Object.keys(localStorage).forEach(k => {
        if (k.startsWith('sb-') || k.includes('supabase') || k.includes('kisahanda')) localStorage.removeItem(k);
    });
    sessionStorage.clear();
    showToast('Berhasil keluar. Sampai jumpa! 👋');
    setTimeout(() => { location.href = location.pathname + location.search; }, 900);
});

/* ══════════════════════════════════════
   LOGIN + FOTO ULASAN
══════════════════════════════════════ */
const MAKS_FOTO = 3, MAKS_MB = 10;
let fotoDipilih = [];
let userUlasan = null;

async function ambilUser() {
    const { data: { session } } = await supabaseClient.auth.getSession();
    userUlasan = session?.user || null;
    return userUlasan;
}

async function perluLogin() {
    const u = await ambilUser();
    if (u) return u;
    showToast("Masuk dulu untuk menulis ulasan ya!");
    if (typeof window.openAuthModal === "function") window.openAuthModal({ tab: "login" });
    return null;
}

async function segarkanStatusLogin() {
    const u = await ambilUser();
    const btn = document.getElementById("btnToggleForm");
    if (btn) btn.textContent = u ? "Tulis Ulasan" : "Masuk untuk Menulis Ulasan";
    const nama = document.getElementById("reviewName");
    if (u && nama && !nama.value) {
        nama.value = u.user_metadata?.full_name || u.user_metadata?.name || u.email.split("@")[0];
    }
}

// Kecilkan foto (maks 1600px, JPEG) supaya unggahan ringan
function kecilkanFoto(file) {
    return new Promise(res => {
        const img = new Image(), url = URL.createObjectURL(file);
        img.onload = () => {
            const s = Math.min(1, 1600 / Math.max(img.width, img.height));
            const c = document.createElement("canvas");
            c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
            c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
            c.toBlob(b => { URL.revokeObjectURL(url); res(b || file); }, "image/jpeg", 0.82);
        };
        img.onerror = () => { URL.revokeObjectURL(url); res(file); };
        img.src = url;
    });
}

async function unggahFoto(file, userId, n) {
    const blob = await kecilkanFoto(file);
    const path = `reviews/${currentDestId}/${userId}-${Date.now()}-${n}.jpg`;
    const { error } = await supabaseClient.storage
        .from("destinasi-photos").upload(path, blob, { contentType: "image/jpeg" });
    if (error) throw new Error("Upload foto gagal: " + error.message);
    return supabaseClient.storage.from("destinasi-photos").getPublicUrl(path).data.publicUrl;
}

function fotoHTML(urls) {
    if (!Array.isArray(urls) || !urls.length) return "";
    return `<div class="rv-foto">${urls.map(u =>
        `<img src="${escapeHTML(u)}" alt="Foto ulasan" loading="lazy" data-full="${escapeHTML(u)}">`).join("")}</div>`;
}

function resetFoto() { fotoDipilih = []; gambarPratinjau(); }

function gambarPratinjau() {
    const daftar = document.getElementById("rfDaftar");
    const tambah = document.getElementById("rfTambah");
    if (!daftar) return;
    daftar.innerHTML = "";
    fotoDipilih.forEach((f, i) => {
        const d = document.createElement("div");
        d.className = "rf-item";
        const im = document.createElement("img");
        im.src = URL.createObjectURL(f); im.alt = "Pratinjau foto";
        im.onload = () => URL.revokeObjectURL(im.src);
        const x = document.createElement("button");
        x.type = "button"; x.textContent = "✕"; x.setAttribute("aria-label", "Hapus foto");
        x.onclick = () => { fotoDipilih.splice(i, 1); gambarPratinjau(); };
        d.append(im, x); daftar.appendChild(d);
    });
    if (tambah) tambah.style.display = fotoDipilih.length >= MAKS_FOTO ? "none" : "";
}

function pasangUIFoto() {
    const form = document.getElementById("reviewForm");
    const aksi = form?.querySelector(".form-actions");
    if (!form || !aksi || document.getElementById("rfInput")) return;
    const wrap = document.createElement("div");
    wrap.className = "form-group";
    wrap.innerHTML = `
        <label>Foto (opsional, maksimal ${MAKS_FOTO})</label>
        <div class="rf-daftar" id="rfDaftar"></div>
        <button type="button" class="rf-tambah" id="rfTambah">📷 Tambah Foto</button>
        <input type="file" id="rfInput" accept="image/*" multiple hidden>`;
    form.insertBefore(wrap, aksi);
    const input = wrap.querySelector("#rfInput");
    wrap.querySelector("#rfTambah").onclick = () => input.click();
    input.onchange = () => {
        for (const f of input.files) {
            if (!f.type.startsWith("image/")) { showToast("File harus berupa gambar."); continue; }
            if (f.size > MAKS_MB * 1024 * 1024) { showToast(`Foto maksimal ${MAKS_MB} MB.`); continue; }
            if (fotoDipilih.length >= MAKS_FOTO) { showToast(`Maksimal ${MAKS_FOTO} foto.`); break; }
            fotoDipilih.push(f);
        }
        input.value = ""; gambarPratinjau();
    };
}

// Perbesar foto saat diklik
document.addEventListener("click", e => {
    const im = e.target.closest(".rv-foto img");
    if (!im) return;
    const lb = document.createElement("div");
    lb.className = "rv-lightbox";
    lb.innerHTML = `<img src="${escapeHTML(im.dataset.full)}" alt="Foto ulasan">`;
    lb.onclick = () => lb.remove();
    document.body.appendChild(lb);
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape") document.querySelector(".rv-lightbox")?.remove();
});

document.head.insertAdjacentHTML("beforeend", `<style>
.rf-daftar{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px}
.rf-item{position:relative;width:84px;height:84px}
.rf-item img{width:100%;height:100%;object-fit:cover;border-radius:10px;border:1px solid #e0d9cc}
.rf-item button{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border:0;border-radius:50%;background:#c0392b;color:#fff;font-size:12px;cursor:pointer}
.rf-tambah{padding:8px 16px;border-radius:20px;border:1.5px dashed #c9b99a;background:#f5f0e4;color:#555;font-size:13px;font-weight:600;cursor:pointer}
.rf-tambah:hover{background:#ece8de}
.rv-foto{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}
.rv-foto img{width:96px;height:96px;object-fit:cover;border-radius:10px;cursor:zoom-in;transition:transform .2s}
.rv-foto img:hover{transform:scale(1.04)}
.rv-lightbox{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:20px;cursor:zoom-out}
.rv-lightbox img{max-width:100%;max-height:100%;border-radius:12px}
</style>`);

document.addEventListener("DOMContentLoaded", () => {
    pasangUIFoto();
    segarkanStatusLogin();
});
supabaseClient.auth.onAuthStateChange(() => { segarkanStatusLogin(); });