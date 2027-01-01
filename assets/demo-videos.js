/* Pause other demo clips, and pause a clip that has scrolled out of view. */
(function () {
  var videos = Array.prototype.slice.call(document.querySelectorAll('video.demo-clip'));
  if (!videos.length) return;

  videos.forEach(function (video) {
    video.addEventListener('play', function () {
      videos.forEach(function (other) {
        if (other !== video && !other.paused) other.pause();
      });
    });
  });

  if (!('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (!entry.isIntersecting && !video.paused) video.pause();
    });
  }, { threshold: 0.2 });

  videos.forEach(function (video) { observer.observe(video); });
})();
