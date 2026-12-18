/* visit-tracker.js — mencatat kunjungan halaman ke Supabase (fungsi track_visit).
   Pengunjung dikenali lewat ID acak di browser (tanpa data pribadi). Tidak butuh library Supabase. */
(function () {
  try {
    if (localStorage.getItem('kk_no_track') === '1') return;   // set manual untuk mengecualikan perangkat tertentu
    let id = localStorage.getItem('kk_visitor_id');
    if (!id) {
      id = (crypto.randomUUID && crypto.randomUUID()) ||
        'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
        });
      localStorage.setItem('kk_visitor_id', id);
    }
    // Satu halaman dihitung sekali per sesi tab (refresh berulang tidak menggandakan)
    const kunci = 'kk_seen_' + location.pathname;
    if (sessionStorage.getItem(kunci)) return;
    sessionStorage.setItem(kunci, '1');

    fetch('https://fvyjlwwurapxbddakdpq.supabase.co/rest/v1/rpc/track_visit', {
      method: 'POST',
      keepalive: true,
      headers: {
        'Content-Type': 'application/json',
        apikey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ2eWpsd3d1cmFweGJkZGFrZHBxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkwNjkxMjUsImV4cCI6MjA5NDY0NTEyNX0.76JVhpxtplY4B0dY7VhBmh2XP_Mzooi84yPA6-vNtb0'
      },
      body: JSON.stringify({ p_visitor: id })
    }).catch(() => {});
  } catch (_) {}
})();