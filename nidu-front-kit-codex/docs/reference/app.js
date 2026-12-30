(() => {
  'use strict';
  const services = ['HOME_VISIT', 'HOST_HOME', 'DAYCARE'];
  const kinds = ['OWNER', 'PROVIDER', 'PREMIUM'];
  const dialog = document.getElementById('dialog');
  const form = document.getElementById('interest');
  const result = document.getElementById('result');
  const submit = form.querySelector('button[type="submit"]');
  const modality = document.getElementById('modalidad');
  const cityField = document.getElementById('city-field');
  const species = document.getElementById('species');
  const texts = {
    OWNER: {
      title: 'Encuentra el cuidado ideal',
      desc: 'Inscríbete para recibir información cuando Nidú abra la búsqueda de cuidadores. Esta versión todavía no ofrece disponibilidad ni reservas.'
    },
    PROVIDER: {
      title: 'Ofrece tus servicios con Nidú',
      desc: 'Déjanos tus datos para conocer más sobre el lanzamiento del plan Básico. No estás contratando una membresía.'
    },
    PREMIUM: {
      title: 'Nidú Premium',
      desc: 'Déjanos tus datos para conocer cuándo estará disponible el plan Premium. Todavía no se puede contratar y no realizaremos cobros.'
    }
  };
  let kind = 'OWNER';
  let requestInFlight = false;
  let opener = null;

  document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
    if (requestInFlight || !kinds.includes(button.dataset.mode)) return;
    opener = button;
    kind = button.dataset.mode;
    form.reset();
    form.hidden = false;
    result.textContent = '';
    result.removeAttribute('data-state');
    document.getElementById('dialog-title').textContent = texts[kind].title;
    document.getElementById('dialog-desc').textContent = texts[kind].desc;
    const owner = kind === 'OWNER';
    const premium = kind === 'PREMIUM';
    cityField.hidden = premium;
    form.elements.city.disabled = premium;
    form.elements.city.required = !premium;
    modality.hidden = premium;
    form.elements.service.required = !premium;
    form.elements.service.disabled = premium;
    species.hidden = !owner;
    form.elements.pet.disabled = !owner;
    form.elements.service.value = services.includes(button.dataset.service) ? button.dataset.service : '';
    dialog.showModal();
    form.elements.email.focus();
  }));

  document.getElementById('close').addEventListener('click', () => {
    if (!requestInFlight) dialog.close();
  });
  dialog.addEventListener('cancel', event => {
    if (requestInFlight) event.preventDefault();
  });
  dialog.addEventListener('close', () => {
    // No retained PII in an inactive form.
    form.reset();
    if (opener) opener.focus();
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (requestInFlight || !form.reportValidity()) return;
    const payload = {
      kind,
      email: form.elements.email.value.trim(),
      consent: form.elements.consent.checked
    };
    if (!form.elements.city.disabled) payload.city = form.elements.city.value.trim();
    if (!form.elements.service.disabled && form.elements.service.value) {
      payload.service = form.elements.service.value;
    }
    if (!form.elements.pet.disabled && form.elements.pet.value) {
      payload.pet = form.elements.pet.value;
    }
    if (kind !== 'PREMIUM' && (!payload.city || payload.city.length < 2)) {
      result.dataset.state = 'error';
      result.textContent = 'Escribe una ciudad válida.';
      return;
    }
    requestInFlight = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    submit.textContent = 'Enviando…';
    result.textContent = '';
    result.removeAttribute('data-state');
    const signal = AbortSignal.timeout ? AbortSignal.timeout(10000) : undefined;
    try {
      const response = await fetch('/api/v1/interests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal
      });
      const json = response.headers.get('content-type')?.includes('application/json') ? await response.json() : null;
      if (!response.ok || response.status !== 201 || !json?.id || json.status !== 'RECEIVED') {
        const safeServerMessage = response.status >= 400 && response.status < 500 && typeof json?.message === 'string';
        throw new Error(safeServerMessage ? json.message : 'No pudimos confirmar la recepción. Inténtalo más tarde; la vista preliminar no permite guardar solicitudes sin el backend.');
      }
      form.reset();
      form.hidden = true;
      result.dataset.state = 'success';
      result.textContent = '¡Gracias! Recibimos tu solicitud de interés.';
      result.focus();
    } catch (error) {
      result.dataset.state = 'error';
      result.textContent = error instanceof Error && error.message && !['Failed to fetch', 'Load failed'].includes(error.message)
        && !['TimeoutError','AbortError','TypeError','SyntaxError'].includes(error.name)
        ? error.message : 'No pudimos confirmar el registro. Comprueba la conexión o vuelve a intentarlo más tarde.';
    } finally {
      requestInFlight = false;
      submit.disabled = false;
      submit.textContent = 'Enviar mi interés';
      form.removeAttribute('aria-busy');
    }
  });

  const formatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
  async function loadPlans() {
    try {
      const signal = AbortSignal.timeout ? AbortSignal.timeout(5000) : undefined;
      const response = await fetch('/api/v1/plans', { headers: {'Accept': 'application/json'}, signal });
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data.plans)) return;
      for (const plan of data.plans) {
        if (!['BASIC', 'PREMIUM'].includes(plan.code) ||
            !Number.isSafeInteger(plan.priceCop) || plan.priceCop <= 0) continue;
        const card = document.querySelector('[data-plan="' + plan.code + '"]');
        if (typeof plan.name === 'string' && plan.name.trim()) card.querySelector('h3').textContent = plan.name;
        card.querySelector('.price strong').textContent = formatter.format(plan.priceCop);
        if (Array.isArray(plan.features) && plan.features.length && plan.features.every(item => typeof item === 'string')) {
          const items = plan.features.map(item => {
            const li = document.createElement('li');
            li.textContent = item;
            return li;
          });
          card.querySelector('ul').replaceChildren(...items);
        }
        // A catalog response NEVER enables Premium purchases in this release.
      }
    } catch {
      // Static catalog is valid for unauthenticated preview. No network or persistence claim.
    }
  }

  document.getElementById('credits').addEventListener('click', () => document.getElementById('credit-dialog').showModal());
  document.getElementById('credit-close').addEventListener('click', () => document.getElementById('credit-dialog').close());
  loadPlans();
})();
