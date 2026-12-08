document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function () {
  function safely(fn) {
    try { fn(); } catch (err) { /* one block failing must not stop the others */ }
  }

  // A. Year in the footer.
  safely(function () {
    var year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
  });

  // B. Navigation disclosure on small screens.
  safely(function () {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    toggle.removeAttribute('hidden');

    function isOpen() {
      return nav.getAttribute('data-open') === 'true';
    }

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        nav.setAttribute('data-open', 'true');
      } else {
        nav.removeAttribute('data-open');
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(!isOpen());
    });

    document.addEventListener('keydown', function (e) {
      var escape = e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27;
      if (escape && isOpen()) {
        setOpen(false);
        toggle.focus();
      }
    });

    nav.addEventListener('click', function (e) {
      var el = e.target;
      while (el && el !== nav) {
        if (el.tagName === 'A') {
          setOpen(false);
          return;
        }
        el = el.parentNode;
      }
    });

    // Close the sheet when keyboard focus moves out of the header.
    // A null relatedTarget (window blur, tap on plain content) is ignored.
    var header = document.querySelector('.site-header');
    if (header) {
      header.addEventListener('focusout', function (e) {
        if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget)) setOpen(false);
      });
    }

    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 900px)');
      var onChange = function () { setOpen(false); };
      if (wide.addEventListener) {
        wide.addEventListener('change', onChange);
      } else if (wide.addListener) {
        wide.addListener(onChange);
      }
    }
  });

  // C. Skip link: move focus to the main content.
  safely(function () {
    var skip = document.querySelector('.skip');
    var main = document.getElementById('main');
    if (!skip || !main) return;

    skip.addEventListener('click', function (e) {
      e.preventDefault();
      main.focus();
      main.scrollIntoView();
    });
  });

  // D. Contact form.
  safely(function () {
    var form = document.getElementById('contact-form');
    var status = document.getElementById('form-status');
    if (!form) return;

    function say(text, kind) {
      status.textContent = text;
      status.className = 'form-status' + (kind ? ' ' + kind : '');
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var ok = true;
      Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (el) {
        var bad = !el.value.trim() || (el.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value.trim()));
        el.closest('.field').classList.toggle('invalid', bad);
        el.setAttribute('aria-invalid', bad ? 'true' : 'false');
        if (bad) ok = false;
      });
      if (!ok) {
        say('Please fill in your name, a valid email and a message.', 'err');
        return;
      }

      // The form service address is added when the site is published.
      if (form.action.indexOf('REPLACE_WITH_FORM_ID') !== -1) {
        say('This form is not connected yet.', 'err');
        return;
      }

      var button = form.querySelector('button[type="submit"]');
      button.disabled = true;
      say('Sending…');

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (res) {
        if (!res.ok) throw new Error('send failed');
        form.reset();
        say('Thanks. Your message was sent, and I will reply by email.', 'ok');
      }).catch(function () {
        say('Sorry, the message did not send. Please try again in a few minutes.', 'err');
      }).then(function () {
        button.disabled = false;
      });
    });
  });

  // E. Preselect the topic when a service page links to the contact form.
  safely(function () {
    var select = document.getElementById('topic');
    if (!select) return;

    var match = /[?&]topic=([^&#]*)/.exec(window.location.search);
    if (!match) return;

    var key = decodeURIComponent(match[1]);
    var allowed = ['assessment', 'hardening', 'training', 'support'];
    if (allowed.indexOf(key) === -1) return;

    Array.prototype.forEach.call(select.options, function (option) {
      if (option.getAttribute('data-key') === key) option.selected = true;
    });
  });

  // F. Print button on the checklist.
  safely(function () {
    var print = document.getElementById('print-button');
    if (!print) return;

    print.removeAttribute('hidden');
    print.addEventListener('click', function () {
      window.print();
    });
  });
});
