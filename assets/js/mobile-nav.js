// Mobile Navigation Toggle
function toggleMobileNav() {
  const nav = document.querySelector('.main-nav');
  const backdrop = document.querySelector('.nav-backdrop');
  const hamburger = document.querySelector('.hamburger-toggle');
  
  if (nav && backdrop) {
    nav.classList.toggle('open');
    backdrop.classList.toggle('show');
    
    // Hide hamburger when nav is open to prevent overlap
    if (hamburger) {
      hamburger.classList.toggle('hidden');
    }
    
    // Prevent body scroll when menu is open
    if (nav.classList.contains('open')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }
}

// Close menu when clicking a link
document.addEventListener('DOMContentLoaded', () => {
  const navLinks = document.querySelectorAll('.main-nav a');
  
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const nav = document.querySelector('.main-nav');
      const backdrop = document.querySelector('.nav-backdrop');
      const hamburger = document.querySelector('.hamburger-toggle');
      
      if (nav && backdrop && nav.classList.contains('open')) {
        nav.classList.remove('open');
        backdrop.classList.remove('show');
        if (hamburger) {
          hamburger.classList.remove('hidden');
        }
        document.body.style.overflow = '';
      }
    });
  });
  
  // Close menu on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const nav = document.querySelector('.main-nav');
      const backdrop = document.querySelector('.nav-backdrop');
      const hamburger = document.querySelector('.hamburger-toggle');
      
      if (nav && backdrop && nav.classList.contains('open')) {
        nav.classList.remove('open');
        backdrop.classList.remove('show');
        if (hamburger) {
          hamburger.classList.remove('hidden');
        }
        document.body.style.overflow = '';
      }
    }
  });
  
  // Handle window resize - close mobile nav when switching to desktop
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (window.innerWidth > 768) {
        const nav = document.querySelector('.main-nav');
        const backdrop = document.querySelector('.nav-backdrop');
        const hamburger = document.querySelector('.hamburger-toggle');
        
        if (nav && backdrop) {
          nav.classList.remove('open');
          backdrop.classList.remove('show');
          if (hamburger) {
            hamburger.classList.remove('hidden');
          }
          document.body.style.overflow = '';
        }
      }
    }, 250); // Debounce for smooth transition
  });
});
