// Match the station's eight locales, including browser regional variants.
const stationLocale = (() => {
  const locales = ['en','it','fr','de','es','pt-BR','zh-CN','hi'];
  const storageKey = 'radio-vulkan.language';
  const match = input => typeof input === 'string' &&
    locales.find(code => code.split('-')[0] === input.toLowerCase().split(/[-_]/)[0]);
  let saved;
  try { saved = localStorage.getItem(storageKey); } catch {}
  const initial = match(new URLSearchParams(location.search).get('lang')) ||
    match(saved) || (navigator.languages || [navigator.language]).map(match).find(Boolean) || 'en';
  const dictionaries = new Map();
  function load(code) {
    if (!dictionaries.has(code)) {
      dictionaries.set(code, fetch('./i18n/' + code + '.json').then(response => {
        if (!response.ok) throw Error(response.status);
        return response.json();
      }).catch(() => {
        dictionaries.delete(code);
        return {};
      }));
    }
    return dictionaries.get(code);
  }

  // Keep link destinations outside the translation dictionaries.
  const links = new Map(Object.entries({
    "[HomeGenie]": "https://homegenie.it/",
    "[Radio Vulkan]": "https://genielabs.github.io/HomeGenie/#radio",
    "[AI Genie]": "https://github.com/genielabs/ai-genie#readme",
    "[Web Publisher]": "https://github.com/genielabs/radio-vulkan/blob/main/automation/Radio-Vulkan-Web-Publisher.hgx",
    "[GitHub Pages]": "https://pages.github.com/"
  }));
  function render(el, value) {
    if (el.dataset.localeTarget === 'aria-label') {
      el.setAttribute('aria-label', value);
      return;
    }
    const parts = value.split(/(\*\*[^*]+\*\*|\[[^\]]+\])/g);
    el.replaceChildren(...parts.map(part => {
      if (links.has(part)) {
        const a = document.createElement('a');
        a.href = links.get(part);
        a.textContent = part.slice(1, -1);
        return a;
      }
      if (!part.startsWith('**')) return part;
      const strong = document.createElement('strong');
      strong.textContent = part.slice(2, -2);
      return strong;
    }));
  }

  let request = 0;
  let messages = {};
  async function apply(code) {
    const current = ++request;
    const [english, selected] = await Promise.all([load('en'), load(code)]);
    if (current !== request || !english.title && !selected.title) return;
    messages = {...english, ...selected};
    document.documentElement.lang = selected.title ? code : 'en';
    document.querySelectorAll('[data-locale-id]').forEach(el => {
      const text = messages[el.dataset.localeId];
      if (text) render(el, text);
    });
    document.querySelector('meta[name="description"]').content = messages.description;
    window.dispatchEvent(new Event('station-localized'));
  }

  let preference = initial;
  function setLanguage(value) {
    const code = match(value);
    if (!code) return;
    preference = code;
    try { localStorage.setItem(storageKey, code); } catch {}
    return apply(code);
  }

  return {
    start: () => apply(initial),
    get language() { return preference; },
    setLanguage,
    text: (key, fallback) => messages[key] || fallback
  };
})();
