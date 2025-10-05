document.addEventListener('DOMContentLoaded', () => {
  const moviesContainer = document.querySelector('.movies');
  const movieNodes = moviesContainer ? Array.from(moviesContainer.querySelectorAll('.movie')) : [];
  const searchInput = document.getElementById('search');
  const modal = document.getElementById('modal');
  const playerContainer = document.getElementById('playerContainer') || (modal && modal.querySelector('.modal-content') && (function(){
    const pc = document.createElement('div'); pc.id = 'playerContainer'; pc.className = 'player'; modal.querySelector('.modal-content').appendChild(pc); return pc;
  })());
  const closeBtn = modal && modal.querySelector('.modal-close');

  if (!moviesContainer) console.warn('Warning: .movies container topilmadi.');
  if (!modal) console.warn('Warning: #modal topilmadi.');
  if (!playerContainer) console.warn('Warning: #playerContainer topilmadi.');
  if (!closeBtn) console.warn('Warning: .modal-close topilmadi.');

  const placeholderSVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270">' +
    '<rect width="100%" height="100%" fill="#111"/>' +
    '<text x="50%" y="50%" fill="#777" font-size="20" text-anchor="middle" dominant-baseline="middle">No Preview</text>' +
    '</svg>'
  );

  movieNodes.forEach(m => {
    const img = m.querySelector('img');
    if (img) {
      if (!img.getAttribute('loading')) img.setAttribute('loading', 'lazy');
      img.onerror = () => { img.onerror = null; img.src = placeholderSVG; };
      if (!img.src || img.src.trim() === '') img.src = placeholderSVG;
    }
    if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '0');
  });

  function extractYouTubeId(src) {
    if (!src || typeof src !== 'string') return null;
    const ytRegex = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
    const m = src.match(ytRegex);
    if (m && m[1]) return m[1];
    const idOnly = src.match(/^([A-Za-z0-9_-]{11})$/);
    if (idOnly) return idOnly[1];
    return null;
  }

  function isDirectVideoFile(src) {
    if (!src || typeof src !== 'string') return false;
    const s = src.split('?')[0].toLowerCase();
    return s.endsWith('.mp4') || s.endsWith('.webm') || s.endsWith('.ogg');
  }

  function toEmbedUrl(raw) {
    if (!raw) return '';
    const id = extractYouTubeId(raw);
    if (id) return 'https://www.youtube.com/embed/' + id;
    if (isDirectVideoFile(raw)) return null;
    if (raw.includes('youtube.com/embed/')) return raw;
    return raw;
  }

  let lastFocused = null;
  function openModalFor(movieEl) {
    if (!movieEl) return;
    const raw = movieEl.dataset.src || '';
    const embed = toEmbedUrl(raw);
    playerContainer.innerHTML = '';

    if (embed === null) {
      const video = document.createElement('video');
      video.controls = true; video.autoplay = true; video.playsInline = true;
      video.style.width = '100%'; video.style.height = '100%';
      const srcEl = document.createElement('source');
      srcEl.src = raw;
      const ext = raw.split('?')[0].split('.').pop().toLowerCase();
      srcEl.type = (ext === 'webm') ? 'video/webm' : (ext === 'ogg' ? 'video/ogg' : 'video/mp4');
      video.appendChild(srcEl);
      playerContainer.appendChild(video);
    } else if (embed) {
      const iframe = document.createElement('iframe');
      iframe.src = embed + '?autoplay=1&rel=0';
      iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      iframe.setAttribute('allowfullscreen', ''); iframe.setAttribute('frameborder', '0');
      iframe.style.width = '100%'; iframe.style.height = '100%';
      playerContainer.appendChild(iframe);
    } else {
      const msg = document.createElement('div');
      msg.style.padding = '18px';
      msg.style.color = '#ddd';
      msg.textContent = 'Video manbasi aniqlanmadi yoki noto‘g‘ri. Iltimos data-src ni tekshiring.';
      playerContainer.appendChild(msg);
    }

    if (modal) {
      modal.classList.add('open');
      document.body.classList.add('modal-open');
      modal.setAttribute('aria-hidden', 'false');
    }

    lastFocused = document.activeElement;
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (playerContainer) {
      const child = playerContainer.firstElementChild;
      if (child) {
        if (child.tagName === 'IFRAME') child.src = '';
        else if (child.tagName === 'VIDEO') {
          try { child.pause(); } catch (e) {}
          if (child.removeAttribute) child.removeAttribute('src');
          try { child.load && child.load(); } catch (e) {}
        }
      }
      playerContainer.innerHTML = '';
    }
    if (modal) {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('modal-open');
    if (lastFocused && lastFocused.focus) lastFocused.focus();
  }

  if (moviesContainer) {
    moviesContainer.addEventListener('click', (e) => {
      const movieEl = e.target.closest('.movie');
      if (movieEl && moviesContainer.contains(movieEl)) openModalFor(movieEl);
    });

    moviesContainer.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('movie')) {
        e.preventDefault();
        openModalFor(e.target);
      }
    });
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (modal) modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const q = (e.target.value || '').trim().toLowerCase();
      movieNodes.forEach(m => {
        const t = (m.dataset.title || '').toLowerCase();
        m.classList.toggle('hidden', q !== '' ? !t.includes(q) : false);
      });
    });
  }

  console.info('Kinolar yuklandi:', movieNodes.length);
});
const scrollTopBtn = document.getElementById("scrollTopBtn");

window.onscroll = function() {
  if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
    scrollTopBtn.classList.remove("hide");
  } else {
    scrollTopBtn.classList.add("hide");
  }
};

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
