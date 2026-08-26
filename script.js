/* ==========================================================================
   HARSHII — PORTFOLIO
   Vanilla JS — modular, no dependencies
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* 1. LOADER                                                          */
  /* ------------------------------------------------------------------ */
  const Loader = {
    init(){
      this.el = document.getElementById('loader');
      this.fill = document.getElementById('loaderFill');
      this.percent = document.getElementById('loaderPercent');
      if (!this.el) return;
      this.progress = 0;
      this.tick();
    },
    tick(){
      const step = () => {
        this.progress += Math.random() * 18 + 6;
        if (this.progress >= 100) this.progress = 100;
        this.fill.style.width = this.progress + '%';
        this.percent.textContent = Math.round(this.progress) + '%';
        if (this.progress < 100){
          setTimeout(step, 120);
        } else {
          setTimeout(() => this.hide(), 250);
        }
      };
      step();
    },
    hide(){
      this.el.classList.add('is-hidden');
      document.body.style.overflow = '';
      setTimeout(() => { this.el.style.display = 'none'; }, 700);
      ScrollReveal.refresh();
    }
  };

  /* ------------------------------------------------------------------ */
  /* 2. CUSTOM CURSOR                                                   */
  /* ------------------------------------------------------------------ */
  const Cursor = {
    init(){
      if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;
      this.dot = document.querySelector('.cursor-dot');
      this.ring = document.querySelector('.cursor-ring');
      if (!this.dot || !this.ring) return;

      this.ringX = 0; this.ringY = 0;
      this.mouseX = 0; this.mouseY = 0;

      window.addEventListener('mousemove', (e) => {
        this.mouseX = e.clientX; this.mouseY = e.clientY;
        this.dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
      });

      document.querySelectorAll('a, button, [data-tilt], .field-input').forEach(el => {
        el.addEventListener('mouseenter', () => this.ring.classList.add('is-active'));
        el.addEventListener('mouseleave', () => this.ring.classList.remove('is-active'));
      });

      const loop = () => {
        this.ringX += (this.mouseX - this.ringX) * 0.15;
        this.ringY += (this.mouseY - this.ringY) * 0.15;
        this.ring.style.transform = `translate(${this.ringX}px, ${this.ringY}px) translate(-50%,-50%)`;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    }
  };

  /* ------------------------------------------------------------------ */
  /* 3. NAVIGATION                                                      */
  /* ------------------------------------------------------------------ */
  const Nav = {
    init(){
      this.nav = document.getElementById('nav');
      this.toggle = document.getElementById('navToggle');
      this.links = document.getElementById('navLinks');
      this.navLinkEls = document.querySelectorAll('[data-nav]');
      this.sections = document.querySelectorAll('main section[id]');

      window.addEventListener('scroll', () => {
        this.nav.classList.toggle('is-scrolled', window.scrollY > 40);
        this.updateActive();
      }, { passive: true });

      this.toggle.addEventListener('click', () => {
        const isOpen = this.links.classList.toggle('is-open');
        this.toggle.setAttribute('aria-expanded', isOpen);
      });

      this.navLinkEls.forEach(link => {
        link.addEventListener('click', () => {
          this.links.classList.remove('is-open');
          this.toggle.setAttribute('aria-expanded', 'false');
        });
      });
    },
    updateActive(){
      let current = this.sections[0]?.id;
      const scrollPos = window.scrollY + 140;
      this.sections.forEach(sec => {
        if (scrollPos >= sec.offsetTop) current = sec.id;
      });
      this.navLinkEls.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* 4. HERO — TYPING ANIMATION                                         */
  /* ------------------------------------------------------------------ */
  const Typing = {
    words: ['Software Engineer', 'AWS Cloud Enthusiast', 'AI Developer', 'Problem Solver'],
    init(){
      this.el = document.getElementById('typingText');
      if (!this.el) return;
      if (prefersReducedMotion){
        this.el.textContent = this.words[0];
        return;
      }
      this.wordIndex = 0;
      this.charIndex = 0;
      this.deleting = false;
      this.loop();
    },
    loop(){
      const word = this.words[this.wordIndex];
      let delay = this.deleting ? 45 : 85;

      if (!this.deleting && this.charIndex <= word.length){
        this.el.textContent = word.slice(0, this.charIndex);
        this.charIndex++;
        if (this.charIndex > word.length){
          this.deleting = true;
          delay = 1500;
        }
      } else if (this.deleting && this.charIndex >= 0){
        this.el.textContent = word.slice(0, this.charIndex);
        this.charIndex--;
        if (this.charIndex < 0){
          this.deleting = false;
          this.wordIndex = (this.wordIndex + 1) % this.words.length;
          delay = 300;
        }
      }
      setTimeout(() => this.loop(), delay);
    }
  };

  /* ------------------------------------------------------------------ */
  /* 5. HERO — MOUSE SPOTLIGHT                                          */
  /* ------------------------------------------------------------------ */
  const Spotlight = {
    init(){
      this.hero = document.querySelector('.hero');
      this.el = document.getElementById('spotlight');
      if (!this.hero || !this.el || prefersReducedMotion) return;

      this.hero.addEventListener('mousemove', (e) => {
        const rect = this.hero.getBoundingClientRect();
        this.el.style.left = (e.clientX - rect.left) + 'px';
        this.el.style.top = (e.clientY - rect.top) + 'px';
        this.el.classList.add('is-visible');
      });
      this.hero.addEventListener('mouseleave', () => this.el.classList.remove('is-visible'));
    }
  };

  /* ------------------------------------------------------------------ */
  /* 6. HERO — FLOATING PARTICLES (canvas)                              */
  /* ------------------------------------------------------------------ */
  const Particles = {
    init(){
      this.canvas = document.getElementById('particlesCanvas');
      if (!this.canvas || prefersReducedMotion) return;
      this.ctx = this.canvas.getContext('2d');
      this.hero = document.querySelector('.hero');
      this.particles = [];
      this.resize();
      this.build();
      window.addEventListener('resize', () => { this.resize(); this.build(); });
      requestAnimationFrame(() => this.animate());
    },
    resize(){
      const rect = this.hero.getBoundingClientRect();
      this.width = this.canvas.width = rect.width;
      this.height = this.canvas.height = rect.height;
    },
    build(){
      const count = Math.min(60, Math.floor((this.width * this.height) / 22000));
      this.particles = Array.from({ length: count }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: Math.random() * 1.8 + 0.6,
        vy: Math.random() * 0.3 + 0.08,
        vx: (Math.random() - 0.5) * 0.15,
        alpha: Math.random() * 0.5 + 0.15
      }));
    },
    animate(){
      this.ctx.clearRect(0, 0, this.width, this.height);
      this.ctx.fillStyle = '#00C896';
      this.particles.forEach(p => {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -10) p.y = this.height + 10;
        if (p.x < -10) p.x = this.width + 10;
        if (p.x > this.width + 10) p.x = -10;
        this.ctx.globalAlpha = p.alpha;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        this.ctx.fill();
      });
      this.ctx.globalAlpha = 1;
      requestAnimationFrame(() => this.animate());
    }
  };

  /* ------------------------------------------------------------------ */
  /* 7. SCROLL REVEAL (Intersection Observer)                           */
  /* ------------------------------------------------------------------ */
  const ScrollReveal = {
    init(){
      this.els = document.querySelectorAll('.reveal-up');
      if (prefersReducedMotion){
        this.els.forEach(el => el.classList.add('is-visible'));
        return;
      }
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting){
            entry.target.classList.add('is-visible');
            this.observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

      this.els.forEach(el => this.observer.observe(el));
    },
    refresh(){
      // re-check elements already in view above the fold once loader hides
      this.els.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0){
          el.classList.add('is-visible');
        }
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* 8. ANIMATED COUNTERS                                               */
  /* ------------------------------------------------------------------ */
  const Counters = {
    init(){
      this.els = document.querySelectorAll('.stat-num');
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting){
            this.animate(entry.target);
            this.observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      this.els.forEach(el => this.observer.observe(el));
    },
    animate(el){
      const target = parseInt(el.dataset.count, 10) || 0;
      const suffix = el.dataset.suffix || '';
      if (prefersReducedMotion){
        el.textContent = target + suffix;
        return;
      }
      const duration = 1600;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target) + suffix;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  };

  /* ------------------------------------------------------------------ */
  /* 9. SKILL BARS                                                      */
  /* ------------------------------------------------------------------ */
  const SkillBars = {
    init(){
      this.items = document.querySelectorAll('.skill-item');
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting){
            const fill = entry.target.querySelector('.skill-bar-fill');
            const level = entry.target.dataset.level || 0;
            fill.style.width = level + '%';
            this.observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      this.items.forEach(el => this.observer.observe(el));
    }
  };

  /* ------------------------------------------------------------------ */
  /* 10. LEETCODE RING                                                  */
  /* ------------------------------------------------------------------ */
  const LeetRing = {
    init(){
      this.ring = document.querySelector('.leet-ring-fill');
      if (!this.ring) return;
      this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting){
            const value = parseFloat(this.ring.dataset.value) || 0;
            const circumference = 2 * Math.PI * 60;
            this.ring.style.strokeDashoffset = circumference * (1 - value);
            this.observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.5 });
      this.observer.observe(this.ring);
    }
  };

  /* ------------------------------------------------------------------ */
  /* 11. GITHUB CONTRIBUTION GRAPH (placeholder generator)              */
  /* ------------------------------------------------------------------ */
  const ContribGraph = {
    init(){
      this.el = document.getElementById('contribGraph');
      if (!this.el) return;
      const totalCells = 26 * 7;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < totalCells; i++){
        const cell = document.createElement('div');
        cell.className = 'contrib-cell';
        const intensity = Math.random();
        let bg = 'rgba(255,255,255,.05)';
        if (intensity > 0.85) bg = '#00C896';
        else if (intensity > 0.65) bg = 'rgba(0,200,150,.6)';
        else if (intensity > 0.45) bg = 'rgba(0,200,150,.3)';
        cell.style.background = bg;
        frag.appendChild(cell);
      }
      this.el.appendChild(frag);
    }
  };

  /* ------------------------------------------------------------------ */
  /* 12. PROJECT TILT EFFECT                                            */
  /* ------------------------------------------------------------------ */
  const Tilt = {
    init(){
      if (prefersReducedMotion || window.matchMedia('(hover: none)').matches) return;
      document.querySelectorAll('[data-tilt]').forEach(card => {
        card.addEventListener('mousemove', (e) => {
          const rect = card.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          card.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
        });
        card.addEventListener('mouseleave', () => {
          card.style.transform = '';
        });
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* 13. MAGNETIC BUTTONS                                               */
  /* ------------------------------------------------------------------ */
  const Magnetic = {
    init(){
      if (prefersReducedMotion || window.matchMedia('(hover: none)').matches) return;
      document.querySelectorAll('.magnetic').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          btn.style.transform = `translate(${x * 0.25}px, ${y * 0.4}px)`;
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.transform = '';
        });
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* 14. CERTIFICATE LIGHTBOX                                           */
  /* ------------------------------------------------------------------ */
  const Lightbox = {
    init(){
      this.el = document.getElementById('lightbox');
      this.art = document.getElementById('lightboxArt');
      this.title = document.getElementById('lightboxTitle');
      this.issuer = document.getElementById('lightboxIssuer');
      if (!this.el) return;

      document.querySelectorAll('[data-lightbox]').forEach(card => {
        card.addEventListener('click', () => this.open(card));
      });
      document.querySelectorAll('[data-lightbox-close]').forEach(btn => {
        btn.addEventListener('click', () => this.close());
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.close();
      });
    },
    open(card){
      this.art.innerHTML = card.querySelector('.cert-art').outerHTML;
      this.title.textContent = card.dataset.title;
      this.issuer.textContent = card.dataset.issuer;
      this.el.classList.add('is-open');
      this.el.setAttribute('aria-hidden', 'false');
      this.lastFocused = document.activeElement;
      this.el.querySelector('.lightbox-close').focus();
      document.body.style.overflow = 'hidden';
    },
    close(){
      this.el.classList.remove('is-open');
      this.el.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (this.lastFocused) this.lastFocused.focus();
    }
  };

  /* ------------------------------------------------------------------ */
  /* 15. CONTACT FORM VALIDATION                                        */
  /* ------------------------------------------------------------------ */
  const ContactForm = {
    init(){
      this.form = document.getElementById('contactForm');
      this.status = document.getElementById('formStatus');
      if (!this.form) return;
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    },
    validators: {
      fname: v => v.trim().length > 1,
      femail: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      fsubject: v => v.trim().length > 2,
      fmessage: v => v.trim().length > 9
    },
    handleSubmit(e){
      e.preventDefault();
      let valid = true;

      Object.keys(this.validators).forEach(id => {
        const input = document.getElementById(id);
        const group = input.closest('.field-group');
        const ok = this.validators[id](input.value);
        group.classList.toggle('has-error', !ok);
        if (!ok) valid = false;
      });

      if (!valid){
        this.status.textContent = 'Please fix the highlighted fields.';
        this.status.style.color = '#E85D5D';
        return;
      }

      const btn = document.getElementById('submitBtn');
      btn.querySelector('span').textContent = 'Sending…';
      btn.disabled = true;

      // Simulated send — replace with real endpoint integration.
      setTimeout(() => {
        this.status.style.color = 'var(--emerald)';
        this.status.textContent = 'Message sent — thank you! I\'ll reply soon.';
        btn.querySelector('span').textContent = 'Send Message';
        btn.disabled = false;
        this.form.reset();
      }, 900);
    }
  };

  /* ------------------------------------------------------------------ */
  /* 16. BACK TO TOP                                                    */
  /* ------------------------------------------------------------------ */
  const BackToTop = {
    init(){
      this.btn = document.getElementById('backToTop');
      if (!this.btn) return;
      this.btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
  };

  /* ------------------------------------------------------------------ */
  /* 17. MISC — footer year                                             */
  /* ------------------------------------------------------------------ */
  const Footer = {
    init(){
      const year = document.getElementById('year');
      if (year) year.textContent = new Date().getFullYear();
    }
  };

  /* ------------------------------------------------------------------ */
  /* BOOTSTRAP                                                          */
  /* ------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    document.body.style.overflow = 'hidden';
    Loader.init();
    Cursor.init();
    Nav.init();
    Typing.init();
    Spotlight.init();
    Particles.init();
    ScrollReveal.init();
    Counters.init();
    SkillBars.init();
    LeetRing.init();
    ContribGraph.init();
    Tilt.init();
    Magnetic.init();
    Lightbox.init();
    ContactForm.init();
    BackToTop.init();
    Footer.init();
  });

})();
