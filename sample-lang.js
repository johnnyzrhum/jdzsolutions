(function () {
  Array.prototype.slice.call(document.querySelectorAll('.lang-select')).forEach(function (select) {
    var name = select.getAttribute('data-sample');
    var video = select.closest('.proof').querySelector('.film-player video');
    if (!video) return;
    var source = video.querySelector('source');
    var track = video.querySelector('track');
    var english = source.getAttribute('src');

    select.addEventListener('change', function () {
      var lang = select.value;
      video.pause();
      source.setAttribute('src', lang === 'en' ? english : 'assets/video/sample-' + name + '-' + lang + '.mp4?v=1');
      // English captions only match the English voice-over.
      if (track) {
        if (lang === 'en') { if (!track.parentNode) video.appendChild(track); }
        else if (track.parentNode) { track.parentNode.removeChild(track); }
      }
      video.load();
    });
  });
})();
