/* intro-tour-destinasi.js — tutorial untuk destinasi.html dan detaildestinasi.html.
   Otomatis mengenali halaman. Muncul sekali per halaman, bisa dilewati, bisa diulang lewat tombol "Tutorial". */
(function () {
  const DETAIL = /detaildestinasi/i.test(location.pathname);
  const KUNCI = DETAIL ? 'kk_intro_detail_v1' : 'kk_intro_dest_v1';

  const DAFTAR = {
    judul: 'Selamat datang di Destinasi',
    isi: 'Di sini kamu bisa menjelajahi semua tempat di Bandung, lalu menyaringnya sesuai harga, jarak, dan kategori. Mau lihat caranya? Sebentar saja, dan bisa dilewati.',
    langkah: [
      { target: ['.filter-bar'], judul: 'Pilih kategori',
        isi: 'Cultural, Nature, Culinary, atau Cozy. Di tampilan Semua, tiap kategori menampilkan 5 destinasi terbaru. Pilih satu kategori untuk melihat semuanya.' },
      { target: ['#navRangeHarga', '#mbnRangeHarga'], judul: 'Range Harga',
        isi: 'Buka panelnya, lalu geser dua penggeser untuk menentukan harga terendah dan tertinggi. Kartu di luar rentang itu disembunyikan.' },
      { target: ['#navRangeJarak', '#mbnRangeJarak'], judul: 'Jarak',
        isi: 'Sama seperti harga, tetapi berdasarkan jarak destinasi dalam kilometer. Pilihan 50 km+ berarti 50 km ke atas.' },
      { target: ['.top-nav-center a[href="history-ulasan.html"]', '.mobile-bottom-nav a[href="history-ulasan.html"]'], judul: 'Ulasan semua destinasi',
        isi: 'Baca ulasan terbaru dari para pengunjung untuk seluruh destinasi.' },
      { target: ['.section-header-right'], judul: 'Pengaturan tiap kategori',
        isi: 'Setiap kategori punya Range Harga sendiri untuk menyaring harga di kategori itu saja, dan Ulasan untuk melihat ulasan terbaru kategori tersebut.' },
      { target: ['.dest-card:not(.view-all-card)'], judul: 'Kartu destinasi',
        isi: 'Ketuk kartu untuk membuka detail tempatnya. Ikon hati di pojok foto menyimpan destinasi ke wishlist.' },
      { target: ['.view-all-card'], judul: 'View All',
        isi: 'Tekan View All untuk menampilkan semua destinasi di kategori itu, termasuk yang lebih lama.' },
      { target: ['#navAuthArea'], judul: 'Masuk atau daftar',
        isi: 'Dengan akun, wishlistmu tersimpan dan tersinkron, dan kamu bisa menulis ulasan.' }
    ]
  };

  const RINCIAN = {
    judul: 'Selamat datang di halaman detail',
    isi: 'Di sini ada semua yang perlu kamu tahu tentang satu destinasi, termasuk cerita dari pengunjung lain. Mau lihat bagian-bagiannya? Sebentar saja, dan bisa dilewati.',
    langkah: [
      { target: ['.detail-meta'], judul: 'Kategori, rating, dan jarak',
        isi: 'Ringkasan cepat: jenis tempatnya, rating rata-rata dari ulasan pengunjung, dan jaraknya dalam kilometer.' },
      { target: ['.detail-actions'], judul: 'Location dan More Information',
        isi: 'Location membuka tempat ini di Google Maps. More Information mencari info tambahan tentang destinasi di Google.' },
      { target: ['.reviews-overview'], judul: 'Tulis ulasan',
        isi: 'Lihat rating rata-rata dan jumlah ulasan. Untuk menulis ulasan kamu perlu masuk dulu. Kamu juga bisa melampirkan sampai 3 foto.' },
      { target: ['.reviews-list'], judul: 'Cerita penjelajah',
        isi: 'Ulasan dari pengunjung lain, yang terbaru di atas. Ketuk foto di ulasan untuk memperbesarnya.' },
      { target: ['.other-section'], judul: 'Destinasi lainnya',
        isi: 'Rekomendasi tempat lain untuk dijelajahi berikutnya. Ketuk salah satunya untuk pindah ke detailnya.' }
    ]
  };

  const DATA = DETAIL ? RINCIAN : DAFTAR;

  const css = `
  .kt-blok{position:fixed;inset:0;z-index:100000}
  .kt-spot{position:fixed;z-index:100001;border-radius:18px;pointer-events:none;box-shadow:0 0 0 9999px rgba(20,35,40,.66);transition:left .3s,top .3s,width .3s,height .3s}
  .kt-spot.kosong{left:50%;top:50%;width:0;height:0}
  .kt-kartu{position:fixed;z-index:100002;width:min(380px,calc(100vw - 24px));background:#fff;color:#222225;border-radius:18px;padding:20px 22px 16px;box-shadow:0 18px 50px rgba(0,0,0,.3);font-family:'DM Sans',sans-serif}
  .kt-kartu h3{font:700 19px/1.25 'Playfair Display',serif;margin:0 0 8px}
  .kt-kartu p{font-size:14px;line-height:1.55;color:#555;margin:0 0 16px}
  .kt-bawah{display:flex;align-items:center;gap:8px}
  .kt-titik{flex:1;min-width:0;font-size:12px;font-weight:700;color:#75a9b3;white-space:nowrap}
  .kt-bawah button{flex-shrink:0;white-space:nowrap}
  .kt-kartu button,.kt-bantu{font-family:'DM Sans',sans-serif;cursor:pointer}
  .kt-lewati{background:none;border:0;color:#888;font-size:13px;font-weight:600;padding:8px 6px}
  .kt-lewati:hover{color:#c0392b}
  .kt-kembali{background:#f5f0e4;border:0;border-radius:20px;color:#555;font-size:13px;font-weight:700;padding:9px 16px}
  .kt-lanjut{background:#222225;border:0;border-radius:20px;color:#fff;font-size:13px;font-weight:700;padding:9px 20px}
  .kt-lanjut:hover{background:#444}
  .kt-bantu{position:fixed;left:16px;bottom:16px;z-index:900;background:#fff;color:#2f5f69;border:1.5px solid #75a9b3;border-radius:24px;padding:8px 14px;font-size:12px;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,.12)}
  .kt-bantu:hover{background:#75a9b3;color:#fff}
  @media (max-width:560px){.kt-bantu{bottom:78px}}
  .kt-kartu button:focus-visible,.kt-bantu:focus-visible{outline:3px solid #e0a63a;outline-offset:2px}
  @media (prefers-reduced-motion:reduce){.kt-spot{transition:none}}`;

  let langkah = [], i = 0, blok, spot, kartu, target = null, jalan = false;

  const sudah = () => { try { return localStorage.getItem(KUNCI) === '1'; } catch (_) { return false; } };
  const tandai = () => { try { localStorage.setItem(KUNCI, '1'); } catch (_) {} };

  // Ambil elemen pertama yang benar-benar terlihat dari daftar selector
  function cari(selectors) {
    for (const sel of selectors) {
      for (const el of document.querySelectorAll(sel)) {
        if (el.getClientRects().length && el.getBoundingClientRect().width > 0) return el;
      }
    }
    return null;
  }

  function posisi() {
    if (!jalan) return;
    if (!target) {
      spot.classList.add('kosong');
      Object.assign(kartu.style, { left: '50%', top: '50%', bottom: 'auto', transform: 'translate(-50%,-50%)' });
      return;
    }
    spot.classList.remove('kosong');
    kartu.style.transform = 'none';
    const r = target.getBoundingClientRect(), pad = 8, vw = innerWidth, vh = innerHeight;
    const w = kartu.offsetWidth, h = kartu.offsetHeight;
    let atas = r.top - pad, tinggi = r.height + pad * 2;
    kartu.style.left = Math.min(Math.max(r.left + r.width / 2 - w / 2, 12), vw - w - 12) + 'px';
    if (r.top >= h + 28) { kartu.style.top = r.top - h - 20 + 'px'; kartu.style.bottom = 'auto'; }
    else if (vh - r.bottom >= h + 28) { kartu.style.top = r.bottom + 20 + 'px'; kartu.style.bottom = 'auto'; }
    else {
      // Elemen terlalu tinggi: kartu di bawah layar, sorotan dipotong supaya tidak tertimpa kartu
      kartu.style.top = 'auto'; kartu.style.bottom = '12px';
      atas = Math.max(atas, 8);
      tinggi = Math.max(Math.min(r.bottom + pad, vh - h - 28) - atas, 24);
    }
    Object.assign(spot.style, { left: r.left - pad + 'px', top: atas + 'px', width: r.width + pad * 2 + 'px', height: tinggi + 'px' });
  }

  function tampil() {
    const s = langkah[i], akhir = i === langkah.length - 1;
    kartu.innerHTML = `
      <h3>${s.judul}</h3><p>${s.isi}</p>
      <div class="kt-bawah">
        <div class="kt-titik">${i + 1} / ${langkah.length}</div>
        <button class="kt-lewati" type="button" data-a="lewati">${akhir ? '' : 'Lewati'}</button>
        ${i > 0 ? '<button class="kt-kembali" type="button" data-a="kembali">Kembali</button>' : ''}
        <button class="kt-lanjut" type="button" data-a="lanjut">${i === 0 ? 'Mulai tur' : akhir ? 'Selesai' : 'Lanjut'}</button>
      </div>`;
    kartu.setAttribute('aria-label', s.judul);
    target = null; posisi();
    if (s.target) {
      target = cari(s.target);
      const tinggi = target ? target.getBoundingClientRect().height : 0;
      target?.scrollIntoView({ block: tinggi > innerHeight * 0.45 ? 'start' : 'center', behavior: 'smooth' });
      posisi();
    }
    kartu.querySelector('.kt-lanjut').focus({ preventScroll: true });
  }

  function mulai() {
    if (jalan) return;
    // Lewati langkah yang elemennya tidak ada (mis. kategori kosong, tombol admin)
    langkah = [DATA, ...DATA.langkah.filter(s => cari(s.target))];
    if (langkah.length < 2) return;
    jalan = true; i = 0; bantu.style.display = 'none';
    blok = Object.assign(document.createElement('div'), { className: 'kt-blok' });
    spot = Object.assign(document.createElement('div'), { className: 'kt-spot kosong' });
    kartu = Object.assign(document.createElement('div'), { className: 'kt-kartu' });
    kartu.setAttribute('role', 'dialog'); kartu.setAttribute('aria-modal', 'true');
    document.body.append(blok, spot, kartu);
    kartu.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'lewati') tutup();
      if (a === 'kembali') { i--; tampil(); }
      if (a === 'lanjut') { i === langkah.length - 1 ? tutup() : (i++, tampil()); }
    });
    addEventListener('keydown', tombol, true);
    (function ikuti() { if (!jalan) return; posisi(); requestAnimationFrame(ikuti); })();   // ikut saat scroll/layout berubah
    tampil();
  }

  function tombol(e) {
    if (!jalan) return;
    if (e.key === 'Escape') { e.stopPropagation(); tutup(); }
    if (e.key === 'ArrowRight' && i < langkah.length - 1) { i++; tampil(); }
    if (e.key === 'ArrowLeft' && i > 0) { i--; tampil(); }
  }

  function tutup() {
    jalan = false; tandai(); bantu.style.display = '';
    blok.remove(); spot.remove(); kartu.remove();
    removeEventListener('keydown', tombol, true);
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  const bantu = Object.assign(document.createElement('button'),
    { className: 'kt-bantu', type: 'button', textContent: '? Tutorial' });
  bantu.addEventListener('click', mulai);
  document.body.appendChild(bantu);

  // Tunggu kartu/ulasan selesai dimuat dari Supabase (maks. 5 detik), baru mulai otomatis
  addEventListener('load', () => {
    if (sudah()) return;
    const siap = DETAIL ? '.detail-meta' : '.dest-card';
    const t0 = Date.now();
    (function tunggu() {
      if (document.querySelector(siap) || Date.now() - t0 > 5000) return setTimeout(mulai, 600);
      setTimeout(tunggu, 250);
    })();
  });
})();