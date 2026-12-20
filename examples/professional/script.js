// Juniper & Sage — Professional package example
// Mobile nav, scroll reveal, project filters, FAQ accordion, contact form validation.
(function () {
  'use strict';

  // ---------- Mobile nav ----------
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        links.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open menu');
      });
    });
  }

  // ---------- Header shadow ----------
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ---------- Reveal on scroll ----------
  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealItems.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

  // ---------- Project filters (projects.html) ----------
  var filterBtns = document.querySelectorAll('.filter-btn');
  if (filterBtns.length) {
    var cards = Array.prototype.slice.call(document.querySelectorAll('#projects-grid .project-card'));
    var countEl = document.getElementById('filter-count');
    var emptyEl = document.getElementById('empty-state');

    var applyFilter = function (filter) {
      var shown = 0;
      cards.forEach(function (card) {
        var match = filter === 'all' || card.getAttribute('data-category') === filter;
        card.classList.toggle('is-hidden', !match);
        card.classList.remove('is-entering');
        if (match) {
          shown += 1;
          // restart the small entrance animation
          void card.offsetWidth;
          card.classList.add('is-entering');
          card.classList.add('is-visible');
        }
      });
      if (countEl) countEl.textContent = 'Showing ' + shown + ' of ' + cards.length + ' projects';
      if (emptyEl) emptyEl.classList.toggle('is-visible', shown === 0);
    };

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        applyFilter(btn.getAttribute('data-filter'));
      });
    });
  }

  // ---------- FAQ accordion ----------
  var accBtns = document.querySelectorAll('.acc-btn');
  if (accBtns.length) {
    var setPanel = function (btn, open, animate) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      if (!panel) return;
      btn.setAttribute('aria-expanded', String(open));
      if (open) {
        if (animate) {
          panel.style.height = panel.scrollHeight + 'px';
        } else {
          panel.style.transition = 'none';
          panel.style.height = 'auto';
          void panel.offsetHeight;
          panel.style.transition = '';
        }
      } else {
        if (animate) {
          panel.style.height = panel.scrollHeight + 'px';
          void panel.offsetHeight;
          panel.style.height = '0px';
        } else {
          panel.style.height = '0px';
        }
      }
    };

    accBtns.forEach(function (btn) {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      // Set the starting state (first item is open in the HTML)
      setPanel(btn, btn.getAttribute('aria-expanded') === 'true', false);

      btn.addEventListener('click', function () {
        var isOpen = btn.getAttribute('aria-expanded') === 'true';
        if (isOpen) {
          setPanel(btn, false, true);
        } else {
          setPanel(btn, true, true);
          // close the others so only one answer is open at a time
          accBtns.forEach(function (other) {
            if (other !== btn && other.getAttribute('aria-expanded') === 'true') {
              setPanel(other, false, true);
            }
          });
        }
      });
    });
  }

  // ---------- Contact form (contact.html) ----------
  var form = document.getElementById('contact-form');
  if (form) {
    var successBox = document.getElementById('form-success');
    var successTitle = document.getElementById('success-title');
    var successSummary = document.getElementById('success-summary');
    var resetBtn = document.getElementById('reset-form');

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var phonePattern = /^[0-9+()\-.\s]{7,}$/;

    var rules = {
      name: function (v) { return v.trim().length >= 2; },
      email: function (v) { return emailPattern.test(v.trim()); },
      phone: function (v) { return v.trim() === '' || phonePattern.test(v.trim()); },
      projectType: function (v) { return v !== ''; },
      message: function (v) { return v.trim().length >= 15; }
    };

    var getFieldWrap = function (name) {
      return form.querySelector('.field[data-field="' + name + '"]');
    };

    var validateField = function (name) {
      var input = form.elements[name];
      var wrap = getFieldWrap(name);
      if (!input || !wrap || !rules[name]) return true;
      var valid = rules[name](input.value);
      wrap.classList.toggle('invalid', !valid);
      input.setAttribute('aria-invalid', String(!valid));
      return valid;
    };

    Object.keys(rules).forEach(function (name) {
      var input = form.elements[name];
      if (!input) return;
      input.addEventListener('blur', function () { validateField(name); });
      input.addEventListener('input', function () {
        var wrap = getFieldWrap(name);
        if (wrap && wrap.classList.contains('invalid')) validateField(name);
      });
      input.addEventListener('change', function () {
        var wrap = getFieldWrap(name);
        if (wrap && wrap.classList.contains('invalid')) validateField(name);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        var ok = validateField(name);
        if (!ok && !firstInvalid) firstInvalid = form.elements[name];
      });

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var name = form.elements.name.value.trim();
      var email = form.elements.email.value.trim();
      var type = form.elements.projectType.value;
      var message = form.elements.message.value.trim();
      var firstName = name.split(/\s+/)[0];

      successTitle.textContent = 'Thank you, ' + firstName + '!';
      successSummary.innerHTML = '';

      var lines = [
        ['From', name + ' (' + email + ')'],
        ['Project', type],
        ['Message', message.length > 90 ? message.slice(0, 90) + '…' : message]
      ];
      lines.forEach(function (pair) {
        var row = document.createElement('div');
        var strong = document.createElement('strong');
        strong.textContent = pair[0] + ': ';
        row.appendChild(strong);
        row.appendChild(document.createTextNode(pair[1]));
        row.style.marginBottom = '4px';
        successSummary.appendChild(row);
      });

      form.classList.add('is-hidden');
      successBox.classList.add('is-visible');
      successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        form.querySelectorAll('.field').forEach(function (wrap) {
          wrap.classList.remove('invalid');
        });
        form.querySelectorAll('[aria-invalid]').forEach(function (input) {
          input.removeAttribute('aria-invalid');
        });
        successBox.classList.remove('is-visible');
        form.classList.remove('is-hidden');
        var first = form.elements.name;
        if (first) first.focus();
      });
    }
  }

  // ---------- Footer year ----------
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
