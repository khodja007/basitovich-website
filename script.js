// Local fallback keeps the layout attractive if an external photo host is unavailable.
document.querySelectorAll('.property-image img, .about-image img').forEach(img => {
  img.loading = 'lazy';
  img.addEventListener('error', () => {
    if (!img.dataset.fallbackApplied) {
      img.dataset.fallbackApplied = '1';
      img.src = '/images/home-fallback.svg';
    }
  });
});

// Basitovich booking frontend
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (menuToggle && nav) {
  menuToggle.addEventListener('click', () => {
    const opened = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(opened));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
}
document.querySelectorAll('.heart').forEach(button => button.addEventListener('click', () => {
  button.classList.toggle('active');
  button.textContent = button.classList.contains('active') ? '♥' : '♡';
}));

const dialog = document.getElementById('bookingDialog');
const bookingForm = document.getElementById('bookingForm');
if (dialog && bookingForm) {
  document.querySelectorAll('.book-btn').forEach(button => button.addEventListener('click', () => {
    document.getElementById('bookingName').textContent = button.dataset.name || 'Uy';
    document.getElementById('bookingPrice').textContent = button.dataset.price || '';
    document.getElementById('bookingMessage').textContent = '';
    bookingForm.reset();
    dialog.showModal();
  }));
  document.querySelector('.dialog-close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });

  const dateInput = document.getElementById('bookingDate');
  const now = new Date();
  dateInput.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  bookingForm.addEventListener('submit', async event => {
    event.preventDefault();
    const button = bookingForm.querySelector('button[type="submit"]');
    const message = document.getElementById('bookingMessage');
    if (!bookingForm.reportValidity()) return;
    const payload = {
      property: document.getElementById('bookingName').textContent,
      price: document.getElementById('bookingPrice').textContent,
      date: dateInput.value,
      time: document.getElementById('bookingTime').value,
      phone: document.getElementById('bookingPhone').value.trim()
    };
    button.disabled = true;
    button.textContent = 'Yuborilmoqda...';
    message.textContent = '';
    try {
      const response = await fetch('/.netlify/functions/bookings', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(result.error || `Server xatosi (${response.status})`);
      window.location.href = '/success.html';
    } catch (error) {
      message.textContent = error.message || 'So‘rov yuborilmadi. Serverni tekshiring.';
      message.classList.add('error-message');
    } finally {
      button.disabled = false;
      button.innerHTML = 'Zayavka yuborish <span>↗</span>';
    }
  });
}
