// ── history-ulasan.js ──
// Menampilkan semua ulasan (dengan foto), 5 per halaman, lengkap dengan tombol Sebelumnya / Berikutnya.

const SUPABASE_URL      = "https://fvyjlwwurapxbddakdpq.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2eWpsd3d1cmFweGJkZGFrZHBxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNjkxMjUsImV4cCI6MjA5NDY0NTEyNX0.76JVhpxtplY4B0dY7VhBmh2XP_Mzooi84yPA6-vNtb0";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const PER_HALAMAN = 5;

// Cadangan nama destinasi (dipakai kalau destinasinya sudah tidak ada di tabel destinations)
const DEST_NAME_MAP = {
    "museum-sribaduga": "Museum Sribaduga", "saung-angklung-udjo": "Saung Angklung Udjo",
    "great-asia-africa": "The Great Asia Africa", "situ-patenggang": "Situ Patenggang",
    "gunung-putri": "Gunung Putri", "ranca-upas": "Ranca Upas", "kawah-putih": "Kawah Putih",
    "tebing-keraton": "Tebing Keraton", "tahura-juanda": "Taman Hutan Raya Juanda",
    "geger-kalong": "Geger Kalong Girang", "warung-sebelah": "Warung Sebelah",
    "kampung-daun": "Kampung Kecil", "deli-bakes": "Deli Bakes",
    "sudut-pandang-cafe": "Sudut Pandang Cafe", "nara-park": "Nara Park",
    "peach-of-cake": "Peach Of Cake", "dago-dreampark": "Dago Dreampark",
    "orchid-forest": "Orchid Forest Cikole",
};

let halaman = 1;
let totalUlasan = 0;
let namaDestinasi = {};          // id → nama, dari tabel destinations

function escapeHTML(str) {
    if (!str) return "";
    return String(str).replace(/[&<>'"]/g, tag => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
    }[tag] || tag));
}

const namaDest = id => namaDestinasi[id] || DEST_NAME_MAP[id] || String(id).replace(/-/g, " ");

function fotoHTML(urls) {
    if (!Array.isArray(urls) || !urls.length) return "";
    return `<div class="rv-foto">${urls.map(u =>
        `<img src="${escapeHTML(u)}" alt="Foto ulasan" loading="lazy" data-full="${escapeHTML(u)}">`).join("")}</div>`;
}

async function muatNamaDestinasi() {
    const { data } = await supabaseClient.from("destinations").select("id, name");
    (data || []).forEach(d => { namaDestinasi[d.id] = d.name; });
}

async function muatHalaman(n) {
    const wadah = document.getElementById("globalHistoryLog");
    const dari = (n - 1) * PER_HALAMAN;

    const { data, count, error } = await supabaseClient
        .from("reviews")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(dari, dari + PER_HALAMAN - 1);

    if (error) {
        console.error("Gagal menarik histori global:", error);
        wadah.innerHTML = "<p class='empty-text' style='color:#c94a4a;'>Gagal terhubung dengan server database.</p>";
        gambarNavigasi();
        return;
    }

    totalUlasan = count || 0;
    const totalHalaman = Math.max(1, Math.ceil(totalUlasan / PER_HALAMAN));

    // Halaman melewati batas (mis. ulasan terhapus) → mundur ke halaman terakhir
    if (n > totalHalaman) { halaman = totalHalaman; return muatHalaman(halaman); }

    if (!data || data.length === 0) {
        wadah.innerHTML = "<p class='empty-text'>Belum ada riwayat ulasan yang terekam di dalam database.</p>";
        gambarNavigasi();
        return;
    }

    wadah.innerHTML = data.map(review => {
        const tanggal = new Date(review.created_at).toLocaleDateString("id-ID", {
            day: "numeric", month: "long", year: "numeric"
        });
        const rating = Math.min(Math.max(Number(review.rating) || 0, 0), 5);
        const bintang = "★".repeat(rating) + "☆".repeat(5 - rating);
        return `
            <div class="history-item">
                <a href="detaildestinasi.html?id=${encodeURIComponent(review.dest_id)}" class="dest-badge" style="text-decoration:none;">
                    ${escapeHTML(namaDest(review.dest_id))}
                </a>
                <div class="item-row">
                    <span class="user-title">${escapeHTML(review.name)}</span>
                    <span class="stars-display">${bintang}</span>
                </div>
                <p class="text-quote">"${escapeHTML(review.text)}"</p>
                ${fotoHTML(review.photo_urls)}
                <div class="date-footer">${tanggal}</div>
            </div>`;
    }).join("");

    gambarNavigasi();
}

function gambarNavigasi() {
    const wadah = document.getElementById("globalHistoryLog");
    let nav = document.getElementById("hlNav");
    if (!nav) {
        nav = document.createElement("div");
        nav.id = "hlNav";
        nav.className = "hl-nav";
        wadah.after(nav);
        nav.addEventListener("click", e => {
            const b = e.target.closest("[data-arah]");
            if (!b || b.disabled) return;
            halaman += b.dataset.arah === "next" ? 1 : -1;
            muatHalaman(halaman);
            document.querySelector(".history-header-block")?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    }
    const total = Math.max(1, Math.ceil(totalUlasan / PER_HALAMAN));
    nav.style.display = totalUlasan > PER_HALAMAN ? "" : "none";
    nav.innerHTML = `
        <button type="button" data-arah="prev" ${halaman <= 1 ? "disabled" : ""}>← Sebelumnya</button>
        <span>Halaman ${halaman} dari ${total}</span>
        <button type="button" data-arah="next" ${halaman >= total ? "disabled" : ""}>Berikutnya →</button>`;
}

// Perbesar foto saat diklik (sama seperti di halaman detail)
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
.rv-foto{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 4px}
.rv-foto img{width:96px;height:96px;object-fit:cover;border-radius:10px;cursor:zoom-in;transition:transform .2s}
.rv-foto img:hover{transform:scale(1.04)}
.rv-lightbox{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:20px;cursor:zoom-out}
.rv-lightbox img{max-width:100%;max-height:100%;border-radius:12px}
.hl-nav{display:flex;align-items:center;justify-content:center;gap:16px;margin:22px auto 40px;font-family:'DM Sans',sans-serif;font-size:13px;color:#777;flex-wrap:wrap}
.hl-nav button{font:700 13px 'DM Sans',sans-serif;padding:9px 20px;border-radius:20px;border:0;background:#222225;color:#fff;cursor:pointer;transition:background .2s}
.hl-nav button:hover:not(:disabled){background:#444}
.hl-nav button:disabled{background:#d8d2c4;color:#fff;cursor:not-allowed}
.hl-nav button:focus-visible{outline:3px solid #e0a63a;outline-offset:2px}
</style>`);

document.addEventListener("DOMContentLoaded", async () => {
    if (!document.getElementById("globalHistoryLog")) return;
    await muatNamaDestinasi();
    await muatHalaman(halaman);
});