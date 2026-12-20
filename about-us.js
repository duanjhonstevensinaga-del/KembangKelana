/* about-us.js — menu "About Us" + Meet Our Team. Gambar ada di folder team/ */
(function () {
  const TIM = [
    ['Tabina Alilatulbariza', 'CEO'],
    ['Athaya Nala Shaumi Tisnawinata', 'Operational Manager'],
    ['Olga Rizqia Fitrianti', 'Editor Manager'],
    ['Nayla Nurhaliza Bilqis', 'Treasury'],
    ['Siti Yaasmiin Nuur Lathiifah', 'Sales Manager'],
    ['Syahla Latifah', 'Staff of the Data Inventory']
  ];
  // Tautan portofolio, urutan sama dengan TIM (null = belum ada)
  const PORTOFOLIO = [
    null,
    'https://sites.google.com/view/athayanalaportofoliowebsite/home',
    'https://sites.google.com/student.upi.edu/olgarizqia/home',
    'https://sites.google.com/student.upi.edu/nayla-portfolio/about-me',
    'https://sites.google.com/view/my-personal-portopolio/home',
    null
  ];
  // Area klik (persen): [kiri, lebar]
  const DI_SAMPUL = [[6,17],[23,14],[37,12],[49,12],[61,13],[74,15]];
  const DI_PROFIL = [[2,15],[18,15],[34,15],[50,15],[66,15],[82,15]];

  const css = `
  .about-btn{pointer-events:auto;cursor:pointer;font:700 15px 'DM Sans',sans-serif;color:#fff;background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.4);border-radius:30px;padding:11px 30px;margin-top:4px}
  .about-btn:hover{background:#fff;color:#2f5f69}
  .about{position:fixed;inset:0;z-index:100000;background:#e9f3e8;display:flex;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s ease,visibility 0s linear .25s;flex-direction:column;align-items:center;justify-content:safe center;gap:14px;padding:64px 12px 20px;overflow:auto;font-family:'DM Sans',sans-serif}
  .about.buka{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .25s ease}
  @media (prefers-reduced-motion:reduce){.about,.about.buka{transition:none}}
  .about-x{position:fixed;top:14px;right:16px;width:44px;height:44px;border:0;border-radius:50%;background:#2f5f69;color:#fff;font-size:26px;line-height:1;cursor:pointer}
  .about-slide{position:relative;flex-shrink:0;width:min(100%,1366px,calc((100vh - 190px) * 1366 / 768));min-width:min(100%,520px);aspect-ratio:1366/768;border-radius:14px;overflow:hidden;box-shadow:0 10px 36px rgba(20,60,70,.18)}
  .about-slide img{width:100%;height:100%;display:block}
  .about-slide img.masuk{animation:aboutMasuk .35s ease}
  @keyframes aboutMasuk{from{opacity:.2}to{opacity:1}}
  .about-hot{position:absolute;background:transparent;border:0;border-radius:12px;cursor:pointer}
  .about-hot:hover{background:rgba(117,169,179,.18)}
  .about-port{flex-shrink:0;font:700 14px 'DM Sans',sans-serif;color:#fff;background:#2f5f69;border-radius:24px;padding:10px 24px;text-decoration:none;transition:background .2s}
  .about-port:hover{background:#244b53}
  .about-port[hidden]{display:inline-block;visibility:hidden}
  .about-nav{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;max-width:900px}
  .about-nav button{font:600 13px 'DM Sans',sans-serif;border:1.5px solid #75a9b3;background:#fff;color:#2f5f69;border-radius:20px;padding:7px 14px;cursor:pointer}
  .about-nav button.aktif{background:#2f5f69;border-color:#2f5f69;color:#fff}
  .about button:focus-visible,.about-btn:focus-visible{outline:3px solid #e0a63a;outline-offset:2px}
  @media (prefers-reduced-motion:reduce){.about-slide img.masuk{animation:none}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const box = document.createElement('div');
  box.className = 'about';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Meet Our Team');
  box.innerHTML = `
    <button class="about-x" type="button" aria-label="Tutup">×</button>
    <div class="about-slide"><img alt=""><div class="about-area"></div></div>
    <a class="about-port" target="_blank" rel="noopener noreferrer" hidden>Lihat Portofolio →</a>
    <div class="about-nav"></div>`;
  document.body.appendChild(box);

  const img = box.querySelector('img');
  const area = box.querySelector('.about-area');
  const nav = box.querySelector('.about-nav');
  const port = box.querySelector('.about-port');
  let aktif = 0, pemicu = null, sentuhX = null;

  function tombol(induk, teks, i, label) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = teks; b.dataset.i = i;
    if (label) b.setAttribute('aria-label', label);
    induk.appendChild(b);
    return b;
  }
  tombol(nav, 'Semua Tim', 0);
  TIM.forEach(([nama], i) => tombol(nav, nama.split(' ')[0], i + 1));

  function tampil(i) {
    aktif = (i + 7) % 7;
    img.src = `team/${aktif + 1}.webp`;
    img.alt = aktif ? TIM[aktif - 1].join(', ') : 'Meet Our Team';
    img.classList.remove('masuk'); void img.offsetWidth; img.classList.add('masuk');
    area.innerHTML = '';
    (aktif ? DI_PROFIL : DI_SAMPUL).forEach(([kiri, lebar], n) => {
      const b = tombol(area, '', n + 1, TIM[n].join(', '));
      b.className = 'about-hot';
      b.style.cssText = `left:${kiri}%;width:${lebar}%;top:${aktif ? 77 : 28}%;height:${aktif ? 22 : 62}%`;
    });
    const link = aktif ? PORTOFOLIO[aktif - 1] : null;
    port.hidden = !link;
    if (link) { port.href = link; port.textContent = `Lihat Portofolio ${TIM[aktif - 1][0].split(' ')[0]} →`; }
    nav.querySelectorAll('button').forEach((b, n) => b.classList.toggle('aktif', n === aktif));
  }

  function buka(e) {
    e.preventDefault(); e.stopPropagation();
    pemicu = e.currentTarget;
    tampil(0);
    box.classList.add('buka');
    box.querySelector('.about-x').focus();
  }
  function tutup() {
    // Menu hamburger disembunyikan seketika (tanpa animasi turun dan tanpa isinya muncul lagi),
    // sementara skrip menu menutup dirinya sendiri di belakang layar supaya statusnya tetap benar.
    const menu = document.getElementById('menu');
    const drawer = document.getElementById('mobileNavDrawer');
    const toggle = document.getElementById('navToggle');
    if ((menu?.classList.contains('is-open') || drawer?.classList.contains('is-open')) && toggle) {
      const st = document.createElement('style');
      st.textContent = '#menu,#mobileNavDrawer,#mobileNavOverlay{visibility:hidden!important;transition:none!important}';
      document.head.appendChild(st);
      toggle.click();
      setTimeout(() => st.remove(), 2200);   // animasi tutup bawaan selesai ±1,4 detik
    }
    box.classList.remove('buka');
  }

  box.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target.closest('.about-x')) return tutup();
    const b = e.target.closest('[data-i]');
    if (b) tampil(Number(b.dataset.i));
  });
  box.addEventListener('touchstart', e => { sentuhX = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', e => {
    const geser = e.changedTouches[0].clientX - sentuhX;
    if (Math.abs(geser) > 60) tampil(aktif + (geser < 0 ? 1 : -1));
  }, { passive: true });
  document.addEventListener('keydown', e => {
    if (!box.classList.contains('buka')) return;
    if (e.key === 'Escape') { e.stopPropagation(); tutup(); }
    if (e.key === 'ArrowRight') tampil(aktif + 1);
    if (e.key === 'ArrowLeft') tampil(aktif - 1);
  }, true);

  // Tombol di menu hamburger (desktop)
  const wadah = document.querySelector('#menu .button-container:not([style])') &&
    !document.querySelector('#menu .menu-brand-center')
      ? document.querySelector('#menu .button-container')
      : document.querySelector('#menu .menu-brand-center');
  if (wadah) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = 'About Us';
    b.className = wadah.classList.contains('button-container') ? 'block-btn' : 'about-btn';
    b.addEventListener('click', buka);
    wadah.appendChild(b);
  }
  // Link di drawer (HP)
  const daftar = document.querySelector('#mobileNavDrawer ul');
  if (daftar) {
    daftar.insertAdjacentHTML('beforeend', '<li><a href="#">About Us</a></li>');
    daftar.lastElementChild.firstElementChild.addEventListener('click', buka);
  }
})();