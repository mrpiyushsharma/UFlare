/**
 * Preload fonts and critical resources
 */
document.addEventListener('DOMContentLoaded', function(){
  // Lazy load non-critical images
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.classList.add('loaded');
          observer.unobserve(img);
        }
      });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => imageObserver.observe(img));
  }
});

// Optimize performance: defer non-critical functionality
document.addEventListener('DOMContentLoaded', function(){
  // Delay non-critical video loading
  const videos = document.querySelectorAll('video');
  videos.forEach(video => {
    if (!video.autoplay) {
      video.addEventListener('play', function() {
        this.removeAttribute('preload');
      });
    }
  });
});

// Service Worker registration for offline support
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('/sw.js').catch(function(err) {
      console.log('Service Worker registration failed:', err);
    });
  });
}
