const root = document.documentElement;
const themeButtons = document.querySelectorAll('.theme-toggle');
const themeLabel = document.querySelector('.theme-label');

function updateThemeLabel() {
  if (themeLabel) themeLabel.textContent = root.dataset.theme === 'dark' ? 'Light mode' : 'Dark mode';
}

themeButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('portfolio-theme', next);
    updateThemeLabel();
  });
});
updateThemeLabel();

const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-menu');

function closeMenu() {
  menuButton.classList.remove('open');
  mobileMenu.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  mobileMenu.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

menuButton.addEventListener('click', () => {
  const opening = !mobileMenu.classList.contains('open');
  menuButton.classList.toggle('open', opening);
  mobileMenu.classList.toggle('open', opening);
  menuButton.setAttribute('aria-expanded', String(opening));
  mobileMenu.setAttribute('aria-hidden', String(!opening));
  document.body.style.overflow = opening ? 'hidden' : '';
});

mobileMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeMenu(); });

const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .08 });
reveals.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 70 + 50, 330)}ms`;
  observer.observe(item);
});

const sections = [...document.querySelectorAll('main section[id]')];
const navLinks = [...document.querySelectorAll('.sidebar .nav-link')];
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((link) => link.classList.toggle('active', link.hash === `#${entry.target.id}`));
    }
  });
}, { rootMargin: '-35% 0px -55%' });
sections.forEach((section) => sectionObserver.observe(section));

// Scroll progress
const progress = document.querySelector('.scroll-progress');
function updateProgress() {
  const distance = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${distance > 0 ? (scrollY / distance) * 100 : 0}%`;
}
addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// Project filters
const filterButtons = document.querySelectorAll('.project-filters button');
const projectCards = document.querySelectorAll('.project-card');
const filterCount = document.querySelector('.filter-count');
filterButtons.forEach((button) => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  let visible = 0;
  filterButtons.forEach((item) => item.classList.toggle('active', item === button));
  projectCards.forEach((card) => {
    const show = filter === 'all' || card.dataset.categories.split(' ').includes(filter);
    card.classList.toggle('filtered-out', !show);
    if (show) visible += 1;
  });
  filterCount.textContent = `${String(visible).padStart(2, '0')} ${visible === 1 ? 'project' : 'projects'}`;
}));

// Local time
const localTime = document.querySelector('.local-time');
function updateLocalTime() {
  localTime.textContent = `${new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date())} PHT`;
}
updateLocalTime();
setInterval(updateLocalTime, 30000);

// Copy email
const copyButton = document.querySelector('.copy-email');
copyButton.addEventListener('click', async () => {
  const label = copyButton.querySelector('span');
  try {
    await navigator.clipboard.writeText(copyButton.dataset.email);
    label.textContent = 'Email copied';
  } catch {
    label.textContent = copyButton.dataset.email;
  }
  setTimeout(() => { label.textContent = 'Copy email address'; }, 1800);
});

// Command palette
const palette = document.querySelector('.command-palette');
const paletteInput = palette.querySelector('input');
const commandItems = [...palette.querySelectorAll('.command-results > *')];
const commandEmpty = palette.querySelector('.command-empty');
let previousFocus = null;

function openPalette() {
  previousFocus = document.activeElement;
  palette.classList.add('open');
  palette.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  paletteInput.value = '';
  commandItems.forEach((item) => { item.hidden = false; });
  commandEmpty.classList.remove('visible');
  requestAnimationFrame(() => paletteInput.focus());
}

function closePalette() {
  palette.classList.remove('open');
  palette.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  previousFocus?.focus();
}

document.querySelector('.command-open').addEventListener('click', openPalette);
palette.querySelector('.command-close').addEventListener('click', closePalette);
palette.querySelector('.command-backdrop').addEventListener('click', closePalette);
paletteInput.addEventListener('input', () => {
  const query = paletteInput.value.toLowerCase().trim();
  let matches = 0;
  commandItems.forEach((item) => {
    const match = `${item.textContent} ${item.dataset.keywords || ''}`.toLowerCase().includes(query);
    item.hidden = !match;
    if (match) matches += 1;
  });
  commandEmpty.classList.toggle('visible', matches === 0);
});
palette.querySelectorAll('a').forEach((link) => link.addEventListener('click', closePalette));
palette.querySelector('[data-command="theme"]').addEventListener('click', () => {
  themeButtons[0].click();
  closePalette();
});
document.addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    palette.classList.contains('open') ? closePalette() : openPalette();
  } else if (event.key === 'Escape' && palette.classList.contains('open')) {
    closePalette();
  }
});

// Booking inquiry form — validates locally, then submits to the email endpoint.
const bookingForm = document.querySelector('.booking-form');
const bookingStatus = bookingForm.querySelector('.form-status');
const bookingSubmit = bookingForm.querySelector('button[type="submit"]');
const bookingSubmitLabel = bookingSubmit.childNodes[0];

function showBookingAlert(icon, title, text) {
  if (typeof Swal === 'undefined') return;
  Swal.fire({
    icon,
    title,
    text,
    confirmButtonText: 'Okay',
    iconColor: getComputedStyle(document.documentElement).getPropertyValue('--ink').trim(),
    customClass: { popup: 'bryl-alert' }
  });
}

bookingForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const requiredFields = [...bookingForm.querySelectorAll('[required]')];
  requiredFields.forEach((field) => field.classList.remove('invalid'));
  const invalidFields = requiredFields.filter((field) => !field.checkValidity());

  if (invalidFields.length) {
    invalidFields.forEach((field) => field.classList.add('invalid'));
    bookingStatus.textContent = 'Please complete all required fields with valid information.';
    bookingStatus.classList.add('error');
    showBookingAlert('warning', 'A few details are missing', 'Please complete the required fields before sending your booking request.');
    invalidFields[0].focus();
    return;
  }

  const data = new FormData(bookingForm);
  data.set('_subject', `Project booking inquiry — ${data.get('projectType')} — ${data.get('name')}`);
  data.set('_url', window.location.href.split('#')[0]);
  bookingStatus.textContent = 'Sending your booking request…';
  bookingStatus.classList.remove('error');
  bookingSubmit.disabled = true;
  bookingSubmitLabel.textContent = 'Sending request ';

  try {
    const response = await fetch('https://formsubmit.co/ajax/1febd34c85d66729c2e37c9743e5bad9', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data
    });
    const result = await response.json();
    if (!response.ok || result.success === false) throw new Error('Submission failed');

    bookingForm.reset();
    bookingStatus.textContent = 'Booking request accepted for email delivery.';
    bookingSubmitLabel.textContent = 'Request accepted ';
    showBookingAlert('success', 'Request accepted', 'Your booking was accepted for email delivery. I’ll respond immediately.');
  } catch {
    bookingStatus.textContent = 'Could not send right now. Please call 0930 237 4431 or email me directly.';
    bookingStatus.classList.add('error');
    bookingSubmitLabel.textContent = 'Try again ';
    showBookingAlert('error', 'Request not sent', 'Please try again, call 0930 237 4431, or email me directly.');
  } finally {
    bookingSubmit.disabled = false;
  }
});

bookingForm.addEventListener('input', (event) => {
  if (event.target.matches('input, select, textarea')) event.target.classList.remove('invalid');
  bookingStatus.textContent = 'Required fields are marked with *';
  bookingStatus.classList.remove('error');
});
