(function () {
  var modal = document.createElement('div');
  modal.className = 'player-modal';
  modal.innerHTML = '<div class="player-box"><button class="player-close" aria-label="Close">✕</button><video controls autoplay playsinline></video><div class="player-title"></div><div class="player-error" dir="rtl"></div></div>';
  document.body.appendChild(modal);
  var video = modal.querySelector('video'), titleEl = modal.querySelector('.player-title'), errEl = modal.querySelector('.player-error'), hls = null;
  var ERR = 'پخش این ویدیو ممکن نشد';

  function normalize(url) {
    try {
      var u = new URL(url);
      if (u.hostname.indexOf('dropbox.com') !== -1) {
        u.hostname = 'dl.dropboxusercontent.com';
        u.searchParams.delete('dl');
        u.searchParams.set('raw', '1');
        return u.toString();
      }
    } catch (e) {}
    return url;
  }
  function isShare(url) {
    var l = url.toLowerCase();
    return ['internxt.com', 'drive.google.com/file', 'mega.nz', 'mediafire.com', 'onedrive.live.com'].some(function (p) { return l.indexOf(p) !== -1; });
  }
  function stop() {
    if (hls) { hls.destroy(); hls = null; }
    video.pause(); video.removeAttribute('src'); video.load();
  }
  function close() { stop(); modal.classList.remove('open'); }
  function open(url, title) {
    if (isShare(url)) { window.open(url, '_blank', 'noopener'); return; }
    stop();
    errEl.textContent = ''; titleEl.textContent = title || '';
    modal.classList.add('open');
    url = normalize(url);
    if (url.indexOf('.m3u8') !== -1 && window.Hls && Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, lowLatencyMode: true, maxBufferLength: 30, maxMaxBufferLength: 60 });
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, function () { video.play().catch(function () {}); });
      hls.on(Hls.Events.ERROR, function (_, data) {
        if (!data.fatal) return;
        errEl.textContent = ERR;
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
      });
    } else {
      video.src = url;
      video.play().catch(function () {});
    }
  }
  video.addEventListener('error', function () { if (modal.classList.contains('open') && video.getAttribute('src')) errEl.textContent = ERR; });
  video.addEventListener('playing', function () { errEl.textContent = ''; });
  modal.querySelector('.player-close').addEventListener('click', close);
  modal.addEventListener('click', function (ev) { if (ev.target === modal) close(); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
  document.querySelectorAll('.playable').forEach(function (card) {
    card.addEventListener('click', function () { open(card.getAttribute('data-stream'), card.getAttribute('data-title')); });
  });
})();
