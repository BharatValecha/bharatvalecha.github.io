const filters = document.querySelector('.filters');
const projects = [...document.querySelectorAll('.project')];
filters.hidden = false;
filters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (!button) return;
  for (const filter of filters.querySelectorAll('button')) {
    filter.setAttribute('aria-pressed', String(filter === button));
  }
  let visible = 0;
  for (const project of projects) {
    project.hidden = button.dataset.filter !== 'all' && project.dataset.category !== button.dataset.filter;
    if (!project.hidden) visible += 1;
  }
  document.querySelector('#filter-status').textContent = `${visible} projects shown.`;
});

const contactForm = document.querySelector('#contact-form');
const contactButton = contactForm.querySelector('button[type="submit"]');
const contactStatus = document.querySelector('#contact-status');
const submissionsUrl = 'https://script.google.com/macros/s/AKfycbzWRkj38tleGnwJ0_hyO1cgKOlHOoRuiN24e9lf0kQza3okwY8W_IG6UEX7FIbRFZFV/exec';
let requestId;

contactForm.addEventListener('input', () => {
  requestId = undefined;
  contactStatus.textContent = '';
});

contactForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (contactButton.disabled) return;

  requestId ??= crypto.randomUUID();
  const fields = new URLSearchParams(new FormData(contactForm));
  fields.set('requestId', requestId);
  contactButton.disabled = true;
  contactStatus.textContent = 'Sending…';

  try {
    const response = await fetch(submissionsUrl, {
      method: 'POST',
      body: fields,
      credentials: 'omit',
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok || (await response.json()).ok !== true) {
      throw new Error('The message could not be saved.');
    }
    contactForm.reset();
    requestId = undefined;
    contactStatus.textContent = 'Thanks. Your message was sent.';
  } catch {
    contactStatus.textContent = 'Your message could not be confirmed. Please try again.';
  } finally {
    contactButton.disabled = false;
  }
});
