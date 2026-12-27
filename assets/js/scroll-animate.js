(function(){
  var observer = new IntersectionObserver(function(entries){
    entries.forEach(function(entry){
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // appears once, then stays put
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -30px 0px'
  });

  function tagElements(){
    var fadeSelectors = [
      '.desc-box',
      '.hero-section h2',
      '.hero-description',
      '.hero-warning',
      '.challenges-section h2',
      '.section-intro',
      '.challenge-flip-card',
      '.intro-card',
      '.info-box',
      '.prog-tracker',
      '.contact-form',
      '.btn-primary[style*="font-size: 1.4rem"]'
    ];

    fadeSelectors.forEach(function(sel){
      document.querySelectorAll(sel).forEach(function(el){
        if(!el.classList.contains('scroll-fade') &&
           !el.classList.contains('scroll-slide-left') &&
           !el.classList.contains('scroll-scale')){
          el.classList.add('scroll-fade');
        }
      });
    });

    document.querySelectorAll('.info-cards-row').forEach(function(row){
      var cards = row.querySelectorAll('.info-3d-card');
      cards.forEach(function(card, i){
        card.classList.add('scroll-fade');
        card.classList.add('delay-' + (i + 1));
      });
    });

    document.querySelectorAll('.challenges-grid .challenge-flip-card').forEach(function(card, i){
      card.classList.add('delay-' + (((i) % 3) + 1));
    });

    document.querySelectorAll('.hero-card').forEach(function(card, i){
      card.classList.add('scroll-fade');
      card.classList.add('delay-' + Math.min(i + 1, 3));
    });

    document.querySelectorAll('.scroll-fade, .scroll-slide-left, .scroll-slide-right, .scroll-scale').forEach(function(el){
      observer.observe(el);
    });
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', tagElements);
  } else {
    tagElements();
  }
})();
