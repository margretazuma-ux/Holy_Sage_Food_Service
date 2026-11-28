/* =====================================================================
   GATHER SETTINGS: change these values to update the website.
   paymentUrl: your iDEAL payment link (for example a Mollie or Stripe
   payment link). After someone books, they are sent there to pay.
   capacity: the maximum number of guests (adults + children).
   ===================================================================== */
const GATHER = {
  kerstavond: {
    date: { nl: 'Kerstavond', en: 'Christmas Eve' },   // e.g. { nl: 'Donderdag 24 december', en: 'Thursday 24 December' }
    time: '',                          // e.g. '18:00 – 21:30'
    venue: 'Enschede',                 // e.g. 'FRIDA, Enschede'
    price: 30,                         // price per adult in euros
    childPrice: 15,                    // price per child (13 and under) in euros
    capacity: 50,                      // maximum number of guests
    paymentUrl: ''                     // e.g. 'https://...'
  },
  oudejaarsavond: {
    date: { nl: 'Oudejaarsavond', en: "New Year's Eve" },   // e.g. { nl: 'Donderdag 31 december', en: 'Thursday 31 December' }
    time: '',
    venue: 'Enschede',
    price: 30,
    childPrice: 15,
    capacity: 50,
    paymentUrl: ''
  }
};
/* SEAT COUNTDOWN: paste the web app link of your Google Sheet booking
   script here (see the instructions). Leave it empty and bookings go
   by email only, and the page shows "max. 50 seats". */
const SHEET_URL = '';
const FORM_ID = "info@holysagefoodservice.com"; // FormSubmit: bookings are emailed to this address
const WHATSAPP = "31626048792";
/* ===================================================================== */

(function () {
  const body = document.body;
  const key = body.dataset.event;
  const lang = body.dataset.lang || 'nl';
  const ev = GATHER[key];
  if (!ev) return;

  const T = {
    nl: { date: 'Datum volgt binnenkort', venue: 'Locatie volgt binnenkort', price: 'Prijs volgt', time: 'Tijd volgt',
          left: n => n === 1 ? 'Nog 1 plek vrij' : 'Nog ' + n + ' plekken vrij', max: n => 'Max. ' + n + ' gasten', soldout: 'Uitgeboekt',
          pp: ' p.p.', kids: ' · kinderen t/m 13 jaar ', sending: 'Versturen...', send: 'Verder naar betalen',
          fail: 'Versturen is niet gelukt. Probeer het nog eens of stuur je reservering via WhatsApp.',
          wa: 'Hallo Holy Sage, ik wil graag een plek reserveren voor Gather.' },
    en: { date: 'Date coming soon', venue: 'Venue coming soon', price: 'Price to follow', time: 'Time to follow',
          left: n => n === 1 ? '1 seat left' : n + ' seats left', max: n => 'Max. ' + n + ' guests', soldout: 'Fully booked',
          pp: ' per person', kids: ' · children 13 and under ', sending: 'Sending...', send: 'Continue to payment',
          fail: 'Something went wrong. Please try again or send your booking on WhatsApp.',
          wa: 'Hello Holy Sage, I would like to book a seat for Gather.' }
  }[lang];

  const money = n => '€' + Number(n).toFixed(2).replace('.', lang === 'nl' ? ',' : '.').replace(/[,.]00$/, '');
  let seatsLeft = null; // known only when the Google Sheet is connected

  const render = () => {
    const seatsText = seatsLeft === null ? (ev.capacity ? T.max(ev.capacity) : '')
                    : seatsLeft <= 0 ? T.soldout : T.left(seatsLeft);
    const fill = {
      date: ev.date && ev.date[lang] ? ev.date[lang] : T.date,
      time: ev.time || T.time,
      venue: ev.venue || T.venue,
      price: ev.price ? money(ev.price) + T.pp + (ev.childPrice ? T.kids + money(ev.childPrice) : '') : T.price,
      seats: seatsText
    };
    document.querySelectorAll('[data-fill]').forEach(el => {
      const v = fill[el.dataset.fill];
      el.textContent = v || ''; el.hidden = !v;
    });
  };
  render();

  if (SHEET_URL) {
    fetch(SHEET_URL + '?event=' + encodeURIComponent(key))
      .then(r => r.json())
      .then(d => { seatsLeft = Math.max(0, (ev.capacity || 0) - Number(d.booked || 0)); render(); updateFull(); })
      .catch(() => {});
  }

  /* Booking dialog */
  const dlg = document.getElementById('book');
  if (!dlg) return;
  const form = dlg.querySelector('form');
  const done = dlg.querySelector('.done');
  const status = dlg.querySelector('.status');
  const sendBtn = form.querySelector('[type="submit"]');
  const seatsSel = form.querySelector('[name="seats"]');
  const kidsSel = form.querySelector('[name="children"]');
  const totalEl = dlg.querySelector('[data-total]');
  const payLink = dlg.querySelector('[data-pay]');
  const calc = (a, k) => (ev.price || 0) * Number(a || 0) + (ev.childPrice || ev.price || 0) * Number(k || 0);

  const updateTotal = () => {
    if (!totalEl) return;
    totalEl.textContent = ev.price ? money(calc(seatsSel.value, kidsSel ? kidsSel.value : 0)) : T.price;
  };
  seatsSel.addEventListener('change', updateTotal);
  if (kidsSel) kidsSel.addEventListener('change', updateTotal);
  updateTotal();

  function updateFull() {
    if (seatsLeft !== null && seatsLeft <= 0) {
      sendBtn.disabled = true;
      status.textContent = body.dataset.full; status.hidden = false;
    }
  }

  /* Falling snowflakes (or sparkles) behind the booking card */
  const flakes = dlg.querySelector('.flakes');
  if (flakes && !flakes.children.length) {
    const shape = flakes.dataset.shape === 'sparkle'
      ? '<path d="M12 2l1.6 8.4L22 12l-8.4 1.6L12 22l-1.6-8.4L2 12l8.4-1.6z"/>'
      : '<path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10M12 2l-2 2.2M12 2l2 2.2M12 22l-2-2.2M12 22l2-2.2M3.3 7l.6 2.9M3.3 7l2.9-.9M20.7 17l-.6-2.9M20.7 17l-2.9.9M3.3 17l2.9.9M3.3 17l.6-2.9M20.7 7l-2.9-.9M20.7 7l-.6 2.9"/>';
    for (let i = 0; i < 18; i++) {
      const s = [12, 14, 16, 18, 22, 26][i % 6];
      const d = 11 + (i * 7) % 12;
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('class', 'flake'); el.setAttribute('width', s); el.setAttribute('height', s);
      el.setAttribute('viewBox', '0 0 24 24'); el.setAttribute('fill', 'none'); el.setAttribute('stroke', '#E8EEEA');
      el.setAttribute('stroke-width', '1.4'); el.setAttribute('stroke-linecap', 'round'); el.setAttribute('aria-hidden', 'true');
      el.style.left = (i * 5.6 + (i % 3)) + '%';
      el.style.animationDuration = d + 's';
      el.style.animationDelay = (-(i * 3) % d) + 's';
      el.style.opacity = [0.35, 0.45, 0.55, 0.7][i % 4];
      el.innerHTML = shape;
      flakes.appendChild(el);
    }
  }

  const open = () => {
    form.hidden = false; done.hidden = true; status.hidden = true; sendBtn.disabled = false;
    updateFull();
    if (!dlg.open) dlg.showModal();
  };
  const close = () => {
    dlg.close();
    if (location.hash === '#reserveer' || location.hash === '#book') history.replaceState(null, '', location.pathname);
  };
  document.querySelectorAll('[data-book]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); open(); }));
  dlg.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', close));
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  /* A link ending in #reserveer or #book opens the pop-up straight away (for Facebook, Instagram, etc.) */
  if (location.hash === '#reserveer' || location.hash === '#book') open();

  const summary = () => {
    const lines = [];
    for (const [k, v] of new FormData(form).entries()) if (k[0] !== '_' && String(v).trim()) lines.push(k + ': ' + v);
    return lines.join('\n');
  };
  const waBtn = dlg.querySelector('[data-wa]');
  if (waBtn) waBtn.addEventListener('click', () => {
    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(T.wa + '\n\n' + body.dataset.title + '\n' + summary()), '_blank', 'noopener');
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    status.hidden = true;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const data = Object.fromEntries(new FormData(form).entries());
    const guests = Number(data.seats || 0) + Number(data.children || 0);
    if (seatsLeft !== null && guests > seatsLeft) { status.textContent = body.dataset.toomany + ' (' + T.left(seatsLeft) + ')'; status.hidden = false; return; }
    data.event = body.dataset.title;
    data.eventKey = key;
    data.guestCount = guests;
    data.total = ev.price ? money(calc(data.seats, data.children)) : '-';
    sendBtn.disabled = true; sendBtn.textContent = T.sending;
    try {
      if (SHEET_URL) {
        /* Google Sheet: saves the booking, counts seats and emails you */
        const res = await fetch(SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
        const json = await res.json();
        if (json.full) { seatsLeft = Number(json.left || 0); render(); throw new Error(body.dataset.toomany); }
        if (!json.ok) throw new Error(json.error || 'error');
        seatsLeft = Number(json.left); render();
      } else {
        /* Email only (FormSubmit) */
        data._subject = 'Gather reservering: ' + body.dataset.title + ' · ' + data.name + ' · ' + guests + (lang === 'nl' ? ' gasten' : ' guests');
        data._replyto = data.email; data._template = 'table'; data._captcha = 'false';
        const res = await fetch('https://formsubmit.co/ajax/' + FORM_ID, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data)
        });
        const json = await res.json().catch(() => ({}));
        if (!(res.ok && String(json.success) === 'true')) throw new Error(json.message || ('HTTP ' + res.status));
      }
      form.reset(); updateTotal(); form.hidden = true; done.hidden = false;
      if (ev.paymentUrl && payLink) { payLink.href = ev.paymentUrl; payLink.hidden = false; }
      dlg.querySelector('[data-paid-later]').hidden = !!ev.paymentUrl;
    } catch (err) {
      status.textContent = (err.message === body.dataset.toomany ? err.message : T.fail + ' (' + err.message + ')');
      status.hidden = false;
    } finally {
      sendBtn.disabled = seatsLeft !== null && seatsLeft <= 0; sendBtn.textContent = T.send;
    }
  });
})();
