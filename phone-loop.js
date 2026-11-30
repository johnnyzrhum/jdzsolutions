// Plays the landing-page recording inside each phone frame (muted, looping) only while it is on
// screen and its tab is showing, and leaves the still image for visitors who prefer reduced
// motion. Nothing downloads until a recording is first played.
(function () {
  var videos = document.querySelectorAll('.proof-phone video');
  if (!videos.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.4 && !video.userPaused) {
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    });
  }, { threshold: [0, 0.4, 0.7] });

  // A Pause / Play control on each phone, so a visitor can stop the moving preview.
  videos.forEach(function (video) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'phone-toggle';
    function label() {
      button.textContent = video.userPaused ? 'Play' : 'Pause';
      button.setAttribute('aria-label', (video.userPaused ? 'Play' : 'Pause') + ' the landing page preview');
    }
    button.addEventListener('click', function () {
      video.userPaused = !video.userPaused;
      if (video.userPaused) { video.pause(); }
      else { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
      label();
    });
    label();
    video.parentElement.appendChild(button);
    observer.observe(video);
  });
})();
