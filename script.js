'use strict';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Alt bilgideki yıl
const yearEl = $('#year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Mobil menü
const menuButton = $('#menu-toggle');
const navLinks = $('#nav-links');
if (menuButton && navLinks) {
  menuButton.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
}

// Açık / koyu tema (tercih tarayıcıda saklanır)
const themeButton = $('#theme-toggle');
if (themeButton) {
  function setTheme(isDark) {
    document.body.classList.toggle('dark', isDark);
    themeButton.textContent = isDark ? 'Açık tema' : 'Koyu tema';
    themeButton.setAttribute('aria-pressed', String(isDark));
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('theme');
  } catch (error) {
    console.warn('Tema tercihi okunamadı.', error);
  }
  setTheme(savedTheme === 'dark');

  themeButton.addEventListener('click', () => {
    const isDark = !document.body.classList.contains('dark');
    setTheme(isDark);
    try {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    } catch (error) {
      console.warn('Tema tercihi kaydedilemedi.', error);
    }
  });
}

// Ana sayfa: daktilo efekti
const typed = $('#typed');
if (typed && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const words = typed.dataset.words.split('|');
  let wordIndex = 0;
  let length = 0;
  const type = () => {
    const word = words[wordIndex];
    length += 1;
    typed.textContent = word.slice(0, length);
    if (length < word.length) {
      setTimeout(type, 60);
    } else {
      length = 0;
      wordIndex = (wordIndex + 1) % words.length;
      setTimeout(type, 1800);
    }
  };
  type();
}

// Projeler: filtreleme
const filterButtons = $$('[data-filter]');
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((other) => {
      other.classList.toggle('active', other === button);
      other.setAttribute('aria-pressed', String(other === button));
    });
    $$('.card').forEach((card) => {
      const show =
        button.dataset.filter === 'all' || card.dataset.category === button.dataset.filter;
      card.classList.toggle('hidden', !show);
    });
  });
});

// Projeler: ayrıntı aç / kapat
$$('.details-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    const details = button.closest('.card').querySelector('.details');
    const isHidden = details.classList.toggle('hidden');
    button.textContent = isHidden ? 'Ayrıntıları göster' : 'Ayrıntıları gizle';
    button.setAttribute('aria-expanded', String(!isHidden));
  });
});

// İletişim formu doğrulaması
const form = $('#contact-form');
if (form) {
  const fields = form.querySelectorAll('input, textarea');
  const status = $('#form-status');
  const counter = $('#counter');
  const emailPattern = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

  const validate = (field) => {
    const value = field.value.trim();
    let message = '';
    if (!value) {
      message = 'Bu alan boş bırakılamaz.';
    } else if (field.type === 'email' && !emailPattern.test(value)) {
      message = 'Geçerli bir e-posta girin (örnek: ad@alan.com).';
    }
    $(`#${field.id}-error`).textContent = message;
    field.classList.toggle('invalid', message !== '');
    field.setAttribute('aria-invalid', String(message !== ''));
    return message === '';
  };

  fields.forEach((field) => {
    field.addEventListener('input', () => {
      status.textContent = '';
      if (field.classList.contains('invalid')) validate(field);
      if (field.id === 'message' && counter) {
        counter.textContent = `${field.value.length} / 500`;
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const invalid = [...fields].filter((field) => !validate(field));
    if (invalid.length) {
      status.className = 'fail';
      status.textContent = 'Lütfen işaretli alanları düzeltin.';
      invalid[0].focus();
      alert(status.textContent);
      return;
    }
    form.reset();
    if (counter) counter.textContent = '0 / 500';
    status.className = 'success';
    status.textContent = 'Form doğrulandı ve sıfırlandı. (Demo: mesaj bir sunucuya gönderilmez.)';
    alert('Gönderim başarılı!');
  });
}
