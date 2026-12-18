/* intro-tour.js — tutorial singkat beranda: Eksplore, Discovery+, Voyager.
   Muncul otomatis sekali saja; bisa dilewati kapan saja; ulangi lewat tombol "Tutorial". */
(function () {
  const KUNCI = 'kk_intro_v1';
  const LANGKAH = [
    { judul: 'Selamat datang di Kembang Kelana',
      isi: 'Ada tiga cara merencanakan perjalananmu di Bandung. Mau lihat singkatnya? Cuma sebentar, dan bisa dilewati.' },
    { tab: 'eksplore', judul: 'Eksplore: cari tempat dan langsung ke rutenya',
      isi: 'Ketik nama destinasi atau pilih kategori (Cultural, Cozy, Nature, Culinary). Kalau sudah terisi, tekan Cari dan Google Maps terbuka dengan rute dari lokasimu.' },
    { tab: 'discovery', judul: 'Discovery +: temukan tempat sesuai selera',
      isi: 'Pilih jenis tempat dan budget, lalu tekan Cari. Kamu dibawa ke halaman Destinasi dengan daftar yang sudah disaring.' },
    { tab: 'voyager', judul: 'Voyager: susun perjalanan lengkap',
      isi: 'Isi lokasi asal, kategori, dan durasi. Voyager membantu menyusun itinerary, rute, dan rincian budget dalam satu tempat.' }
  ];

  const css = `
  .kt-blok{position:fixed;inset:0;z-index:100000}
  .kt-spot{position:fixed;z-index:100001;border-radius:18px;pointer-events:none;box-shadow:0 0 0 9999px rgba(20,35,40,.66);transition:left .3s,top .3s,width .3s,height .3s}
  .kt-spot.kosong{left:50%;top:50%;width:0;height:0}
  .kt-kartu{position:fixed;z-index:100002;width:min(380px,calc(100vw - 24px));background:#fff;color:#222225;border-radius:18px;padding:20px 22px 16px;box-shadow:0 18px 50px rgba(0,0,0,.3);font-family:'DM Sans',sans-serif}
  .kt-kartu h3{font:700 19px/1.25 'Playfair Display',serif;margin:0 0 8px}
  .kt-kartu p{font-size:14px;line-height:1.55;color:#555;margin:0 0 16px}
  .kt-bawah{display:flex;align-items:center;gap:8px}
  .kt-titik{display:flex;gap:6px;flex:1}
  .kt-titik i{width:7px;height:7px;border-radius:50%;background:#d8e4e6}
  .kt-titik i.on{background:#75a9b3;width:20px;border-radius:4px}
  .kt-kartu button,.kt-bantu{font-family:'DM Sans',sans-serif;cursor:pointer}
  .kt-lewati{background:none;border:0;color:#888;font-size:13px;font-weight:600;padding:8px 6px}
  .kt-lewati:hover{color:#c0392b}
  .kt-kembali{background:#f5f0e4;border:0;border-radius:20px;color:#555;font-size:13px;font-weight:700;padding:9px 16px}
  .kt-lanjut{background:#222225;border:0;border-radius:20px;color:#fff;font-size:13px;font-weight:700;padding:9px 20px}
  .kt-lanjut:hover{background:#444}
  .kt-bantu{position:fixed;left:16px;bottom:16px;z-index:900;background:#fff;color:#2f5f69;border:1.5px solid #75a9b3;border-radius:24px;padding:8px 14px;font-size:12px;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,.12)}
  .kt-bantu:hover{background:#75a9b3;color:#fff}
  /* sembunyikan saat menu hamburger / About Us terbuka; muncul lagi setelah ditutup */
  body:has(#menu.is-open) .kt-bantu,body:has(#mobileNavDrawer.is-open) .kt-bantu,body:has(.about.buka) .kt-bantu{display:none}
  .kt-kartu button:focus-visible,.kt-bantu:focus-visible{outline:3px solid #e0a63a;outline-offset:2px}
  @media (prefers-reduced-motion:reduce){.kt-spot{transition:none}}`;

  let i = 0, blok, spot, kartu, target = null, jalan = false;

  function sudah() { try { return localStorage.getItem(KUNCI) === '1'; } catch (_) { return false; } }
  function tandai() { try { localStorage.setItem(KUNCI, '1'); } catch (_) {} }

  function pilihTab(nama) {
    document.querySelector(`.tab[data-tab="${nama}"]`)?.click();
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
    const r = target.getBoundingClientRect(), pad = 8;
    Object.assign(spot.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
    const w = kartu.offsetWidth, h = kartu.offsetHeight, vw = innerWidth, vh = innerHeight;
    const kiri = Math.min(Math.max(r.left + r.width / 2 - w / 2, 12), vw - w - 12);
    kartu.style.left = kiri + 'px';
    if (r.top >= h + 28) { kartu.style.top = r.top - h - 20 + 'px'; kartu.style.bottom = 'auto'; }
    else if (vh - r.bottom >= h + 28) { kartu.style.top = r.bottom + 20 + 'px'; kartu.style.bottom = 'auto'; }
    else { kartu.style.top = 'auto'; kartu.style.bottom = '12px'; }
  }

  function cariTarget() {
    const card = document.querySelector('.search-card');
    if (!card) return null;
    // Kartu terlalu tinggi (HP / mode Voyager) → sorot baris tab saja
    return card.getBoundingClientRect().height > innerHeight * 0.6
      ? (card.querySelector('.search-tabs') || card) : card;
  }

  function tampil() {
    const s = LANGKAH[i], akhir = i === LANGKAH.length - 1;
    if (s.tab) pilihTab(s.tab);
    kartu.innerHTML = `
      <h3>${s.judul}</h3><p>${s.isi}</p>
      <div class="kt-bawah">
        <div class="kt-titik">${LANGKAH.map((_, n) => `<i class="${n === i ? 'on' : ''}"></i>`).join('')}</div>
        <button class="kt-lewati" type="button" data-a="lewati">${akhir ? '' : 'Lewati'}</button>
        ${i > 0 ? '<button class="kt-kembali" type="button" data-a="kembali">Kembali</button>' : ''}
        <button class="kt-lanjut" type="button" data-a="lanjut">${i === 0 ? 'Mulai tur' : akhir ? 'Selesai' : 'Lanjut'}</button>
      </div>`;
    kartu.setAttribute('aria-label', s.judul);
    target = null; posisi();
    if (s.tab) {
      setTimeout(() => {
        target = cariTarget();
        target?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        posisi(); setTimeout(posisi, 450);
      }, 120);
    }
    kartu.querySelector('.kt-lanjut').focus({ preventScroll: true });
  }

  function mulai() {
    if (jalan) return;
    jalan = true; i = 0;
    blok = document.createElement('div'); blok.className = 'kt-blok';
    spot = document.createElement('div'); spot.className = 'kt-spot kosong';
    kartu = document.createElement('div'); kartu.className = 'kt-kartu';
    kartu.setAttribute('role', 'dialog'); kartu.setAttribute('aria-modal', 'true');
    document.body.append(blok, spot, kartu);
    kartu.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'lewati') tutup();
      if (a === 'kembali') { i--; tampil(); }
      if (a === 'lanjut') { i === LANGKAH.length - 1 ? tutup() : (i++, tampil()); }
    });
    addEventListener('resize', posisi);
    addEventListener('scroll', posisi, { passive: true });
    addEventListener('keydown', tombolKeyboard, true);
    tampil();
  }

  function tombolKeyboard(e) {
    if (!jalan) return;
    if (e.key === 'Escape') { e.stopPropagation(); tutup(); }
    if (e.key === 'ArrowRight' && i < LANGKAH.length - 1) { i++; tampil(); }
    if (e.key === 'ArrowLeft' && i > 0) { i--; tampil(); }
  }

  function tutup() {
    jalan = false; tandai();
    blok.remove(); spot.remove(); kartu.remove();
    removeEventListener('resize', posisi);
    removeEventListener('scroll', posisi);
    removeEventListener('keydown', tombolKeyboard, true);
    pilihTab('discovery');                 // kembali ke tab bawaan
    scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);
  const bantu = document.createElement('button');
  bantu.className = 'kt-bantu'; bantu.type = 'button'; bantu.textContent = '? Tutorial';
  bantu.addEventListener('click', mulai);
  document.body.appendChild(bantu);

  addEventListener('load', () => { if (!sudah()) setTimeout(mulai, 900); });
})();