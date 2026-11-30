// Voice-over language picker on the Agencies samples. One choice switches the video, the
// landing-page preview and the postcard images together. If a translated postcard image is
// missing (e.g. a Hindi back the handwriting font cannot draw), the English one stays and a
// short note says so. English captions only match the English voice-over, so they are removed
// for other languages.
(function () {
  var NOTE = { es: 'Mensaje mostrado en inglés', it: 'Messaggio mostrato in inglese', fr: 'Message affiché en anglais', hi: 'संदेश अंग्रेज़ी में दिखाया गया है' };

  function withLang(url, lang) {
    // assets/samples/card-g1-back.jpg?v=2 -> assets/samples/card-g1-back-es.jpg?v=1
    return url.split('?')[0].replace(/\.(\w+)$/, '-' + lang + '.$1') + '?v=1';
  }

  Array.prototype.slice.call(document.querySelectorAll('.lang-select')).forEach(function (select) {
    var name = select.getAttribute('data-sample');
    var panel = select.closest('.proof');
    var video = panel.querySelector('.film-player video');
    if (!video) return;
    var source = video.querySelector('source');
    var track = video.querySelector('track');
    var english = source.getAttribute('src');

    var phone = panel.querySelector('.proof-phone video');
    var phoneSource = phone && phone.querySelector('source');
    var phoneEn = phoneSource && { src: phoneSource.getAttribute('src'), poster: phone.getAttribute('poster') };

    var cards = Array.prototype.slice.call(panel.querySelectorAll('.proof-cards img')).map(function (img) {
      // Wrap each card so its note sits under it, inside the same grid cell.
      var wrap = document.createElement('div');
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
      var note = document.createElement('p');
      note.className = 'card-lang-note';
      note.hidden = true;
      wrap.appendChild(note);
      return { img: img, en: img.getAttribute('src'), note: note };
    });

    select.addEventListener('change', function () {
      var lang = select.value;
      var en = lang === 'en';

      video.pause();
      source.setAttribute('src', en ? english : 'assets/video/sample-' + name + '-' + lang + '.mp4?v=1');
      if (track) {
        if (en) { if (!track.parentNode) video.appendChild(track); }
        else if (track.parentNode) { track.parentNode.removeChild(track); }
      }
      video.load();

      if (phone) {
        var playing = !phone.paused;
        phone.setAttribute('poster', en ? phoneEn.poster : withLang(phoneEn.poster, lang));
        phoneSource.setAttribute('src', en ? phoneEn.src : withLang(phoneEn.src, lang));
        phone.load();
        if (playing) { var p = phone.play(); if (p && p.catch) p.catch(function () {}); }
      }

      cards.forEach(function (c) {
        c.note.hidden = true;
        c.img.onerror = null;
        if (en) { c.img.setAttribute('src', c.en); return; }
        c.img.onerror = function () {
          c.img.onerror = null;
          c.img.setAttribute('src', c.en);
          c.note.textContent = NOTE[lang] || 'Shown in English';
          c.note.setAttribute('lang', lang);
          c.note.hidden = false;
        };
        c.img.setAttribute('src', withLang(c.en, lang));
      });
    });
  });
})();
