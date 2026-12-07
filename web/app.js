/* Bazar Ahan six-domain client. Live records only; no fabricated listings. */
(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const MAIN_API = 'https://bazar-ahan-api.torkahmad.workers.dev';
  const CORE_SLUGS = {
    steel: ['steel-plate','steel-rebar','steel-beam','steel-pipe','metal-sheets','galvanized-sheet'],
    roofing: ['roofing-materials','metal-sheets','flashing','corrugated-sheet','roof-panels','tools-equipment'],
    producers: ['services','jobs','tools-equipment','producer-support','production-jobs','producer-equipment']
  };
  const MODULES = {
    steel: { title: 'بازار آهن', description: 'خریدوفروش محصولات فولادی، ورق، میلگرد، تیرآهن و مقاطع فلزی.', base: () => state.api, categories: '/api/market/v1/categories', listings: '/api/market/v1/listings', core: true },
    roofing: { title: 'شیروانی و سوله', description: 'مصالح پوشش سقف، ورق کرکره، فلاشینگ، آبرو، اجرا و پیمانکاران.', base: () => state.api, categories: '/api/market/v1/categories', listings: '/api/market/v1/listings', core: true },
    agriculture: { title: 'تولید تا مصرف', description: 'عرضه مستقیم محصولات کشاورزی، فصلی، محلی و مواد غذایی.', base: () => 'https://bazar-ahan-grocery-api.torkahmad.workers.dev', categories: '/api/grocery/v1/categories', listings: '/api/grocery/v1/listings' },
    crafts: { title: 'صنایع دستی و تولیدات محلی', description: 'بازار عرضه مستقیم آثار دست‌ساز، هنرهای بومی و تولیدات کارگاه‌های محلی.', base: () => 'https://bazar-ahan-crafts-api.torkahmad.workers.dev', categories: '/api/crafts/v1/categories', listings: '/api/crafts/v1/listings' },
    producers: { title: 'حمایت از تولیدکنندگان', description: 'خدمات فنی، تجهیزات، همکاری، فرصت‌های شغلی و پشتیبانی تولیدکنندگان و کشاورزان.', base: () => state.api, categories: '/api/market/v1/categories', listings: '/api/market/v1/listings', core: true },
    payments: { title: 'پرداخت امن', description: 'مدیریت معامله، حمل، امانت کالا، بازرسی و تسویه مرحله‌ای بر پایه MIRSSST.' }
  };
  const state = {
    api: localStorage.getItem('market_api') || MAIN_API,
    token: '', page: 1, limit: 50, loading: false,
    module: new URLSearchParams(location.search).get('module') || 'steel', categoryIds: new Set(), coreApiReady: false
  };
  if (state.api.includes('araye-niyara.workers.dev')) state.api = MAIN_API;
  const activeModule = MODULES[state.module] ? state.module : 'steel';
  state.module = activeModule;
  const config = () => MODULES[state.module];
  const endpoint = (path) => path.startsWith('https://') ? path : `${state.api.replace(/\/$/, '')}${path}`;
  const moduleUrl = (resource) => `${config().base()}${config()[resource]}`;
  const toast = (message, error = false) => {
    const el = $('#toast'); el.textContent = message; el.dataset.type = error ? 'error' : 'success';
    el.hidden = false; clearTimeout(toast.timer); toast.timer = setTimeout(() => { el.hidden = true; }, 5000);
  };
  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  async function api(path, options = {}) {
    const headers = { accept: 'application/json', ...(options.auth ? { authorization: `Bearer ${state.token}` } : {}), ...(options.body ? { 'content-type': 'application/json' } : {}) };
    let response;
    try {
      response = await fetch(path.startsWith('https://') ? path : endpoint(path), {
        method: options.method || 'GET', headers, body: options.body, credentials: 'omit'
      });
    } catch { throw new Error('ارتباط با سرویس برقرار نشد؛ اتصال اینترنت را بررسی کنید.'); }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || data.error || `خطای سرویس (${response.status})`);
    return data;
  }
  function updateConnection(message, connected = false) {
    $('#apiState').textContent = message;
    $('#apiState').dataset.connected = connected ? 'true' : 'false';
  }
  function setOptions(select, items, placeholder) {
    select.innerHTML = `<option value="">${esc(placeholder)}</option>` + items.map(([value, label]) => `<option value="${esc(value)}">${esc(label)}</option>`).join('');
  }
  function showField(id, visible) {
    const label = document.querySelector(`label[for=\"${id}\"]`);
    if (label) label.hidden = !visible;
    const input = document.getElementById(id);
    if (input) input.hidden = !visible;
  }
  function configureModule() {
    const m = config();
    document.title = `${m.title} | بازار آهن`;
    $('#moduleTitle').textContent = m.title;
    $('#moduleDescription').textContent = m.description;
    $('#listingHeading').textContent = `آگهی‌های ${m.title}`;
    document.querySelectorAll('[data-module]').forEach(a => {
      if (a.dataset.module === state.module) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    const kind = $('#kind');
    if (state.module === 'agriculture') {
      setOptions(kind, [['seasonal_produce','محصولات فصلی'],['grain_legume','غلات و حبوبات'],['fruit_vegetable','میوه و سبزیجات'],['honey_dairy','عسل و لبنیات'],['local_food','خوراکی‌های محلی'],['grocery','سوپرمارکتی']], 'همه محصولات');
    } else if (state.module === 'crafts') {
      setOptions(kind, [], 'همه آثار');
      kind.disabled = true;
    } else if (state.module === 'producers') {
      kind.disabled = false;
      setOptions(kind, [['service','خدمات'],['job','فرصت شغلی']], 'همه خدمات و فرصت‌ها');
    } else {
      kind.disabled = false;
      setOptions(kind, [['product','محصول'],['service','خدمات'],['job','استخدام']], 'همه موارد');
    }
    if (state.module !== 'crafts') kind.disabled = false;
    const isCore = !!m.core;
    showField('listingType', isCore);
    showField('sellerKind', !isCore);
    showField('productType', state.module === 'agriculture');
    showField('material', state.module === 'crafts');
    showField('technique', state.module === 'crafts');
    showField('madeToOrder', state.module === 'crafts');
    if (state.module === 'agriculture') setOptions($('#sellerKind'), [['farmer','کشاورز'],['producer','تولیدکننده'],['shop','فروشگاه'],['individual','فروشنده محلی']], 'نوع عرضه‌کننده');
    else if (state.module === 'crafts') setOptions($('#sellerKind'), [['artisan','هنرمند و صنعتگر'],['maker','سازنده'],['cooperative','تعاونی'],['shop','فروشگاه'],['individual','فروشنده محلی']], 'نوع تولیدکننده');
    if (state.module === 'producers') setOptions($('#listingType'), [['service','خدمات'],['job','فرصت شغلی']], 'نوع فعالیت');
    else if (isCore) setOptions($('#listingType'), [['sell','عرضه / فروش'],['buy','درخواست خرید'],['service','خدمات'],['job','استخدام']], 'نوع آگهی');
    $('#listingForm').hidden = state.module === 'payments';
    updateListingAvailability();
  }
  function updateListingAvailability() {
    const button = $('#listingForm button[type="submit"]');
    if (state.module === 'payments') {
      button.disabled = true;
      $('#listingHelp').textContent = 'ثبت آگهی در بخش پرداخت امن انجام نمی‌شود.';
    } else if (config().core && !state.coreApiReady) {
      button.disabled = true;
      $('#listingHelp').textContent = 'ثبت آگهی در این حوزه پس از استقرار Worker نسخه ۰٫۹٫۶ فعال می‌شود. فرم به API قدیمی ارسال نمی‌کند.';
    } else {
      button.disabled = false;
      $('#listingHelp').textContent = 'ارسال آگهی نیازمند نشست معتبر حساب فعال است؛ آگهی پس از ثبت برای بررسی مدیر می‌رود.';
    }
  }
  async function checkCoreApi() {
    try {
      const health = await api('/health');
      state.coreApiReady = health.version === '0.9.6';
    } catch { state.coreApiReady = false; }
    updateListingAvailability();
  }
  async function loadCategories() {
    if (state.module === 'payments') return;
    try {
      const suffix = config().core ? `?module=${encodeURIComponent(state.module)}` : '';
      const data = await api(`${moduleUrl('categories')}${suffix}`);
      let items = Array.isArray(data.items) ? data.items : [];
      if (config().core) items = items.filter(c => CORE_SLUGS[state.module].includes(c.slug));
      state.categoryIds = new Set(items.map(c => c.id));
      const options = items.map(c => `<option value="${esc(c.id)}">${esc(c.title || c.name_fa || c.name || '')}</option>`).join('');
      $('#category').innerHTML = '<option value="">انتخاب دسته‌بندی</option>' + options;
      $('#categoryFilter').innerHTML = '<option value="">همه دسته‌بندی‌ها</option>' + options;
      if (!items.length) { $('#category').innerHTML = '<option value="">دسته‌بندی در دسترس نیست</option>'; $('#categoryFilter').innerHTML = '<option value="">دسته‌بندی در دسترس نیست</option>'; }
    } catch (error) {
      $('#category').innerHTML = '<option value="">دریافت دسته‌بندی ناموفق بود</option>';
      toast(error.message, true);
    }
  }
  function sellerLabel(value) {
    return ({farmer:'کشاورز',producer:'تولیدکننده',shop:'فروشگاه',individual:'فروشنده محلی',artisan:'هنرمند و صنعتگر',maker:'سازنده',cooperative:'تعاونی'})[value] || value || 'فروشنده ثبت‌شده';
  }
  function listingCard(item) {
    const amount = item.price_amount ?? item.price_amount_minor;
    const currency = item.price_currency || item.currency_code || 'IRR';
    const mode = item.price_mode || item.price_basis || '';
    const price = amount == null || mode === 'contact' || mode === 'quote_only'
      ? 'استعلام قیمت' : mode === 'negotiable' ? 'قیمت توافقی' : `${Number(amount).toLocaleString('fa-IR')} ${esc(currency)}`;
    const kind = item.listing_type || item.product_type || item.seller_kind || '';
    const kindNames = {sell:'عرضه',buy:'درخواست خرید',product:'محصول',service:'خدمات',job:'استخدام',worker:'نیروی کار',contractor:'پیمانکار',seasonal_produce:'محصول فصلی',grain_legume:'غلات و حبوبات',fruit_vegetable:'میوه و سبزیجات',honey_dairy:'عسل و لبنیات',local_food:'خوراکی محلی',grocery:'سوپرمارکتی'};
    const category = item.category_title || item.category_name || '';
    const seller = item.business_name || sellerLabel(item.seller_kind);
    return `<article class="card"><div class="card-meta"><span>${esc(category)}</span><span>${esc(kindNames[kind] || kind)}</span></div><h3>${esc(item.title)}</h3><p>${esc(item.description || 'توضیحی ثبت نشده است.')}</p><div class="card-footer"><span>${esc(seller)}${item.city ? ` · ${esc(item.city)}` : ''}</span><strong>${price}</strong></div></article>`;
  }
  async function loadListings(reset = false) {
    if (state.module === 'payments' || state.loading) return;
    if (reset) state.page = 1;
    state.loading = true; $('#searchBtn').disabled = true;
    const box = $('#cards'); box.setAttribute('aria-busy', 'true');
    if (state.page === 1) box.innerHTML = '<div class="empty">در حال دریافت آگهی‌های منتشرشده…</div>';
    try {
      const params = new URLSearchParams({ page: String(state.page), limit: String(state.limit) });
      const q = $('#q').value.trim(), kind = $('#kind').value, category = $('#categoryFilter').value;
      if (q) params.set('q', q);
      if (category) params.set('category', category);
      if (config().core) {
        params.set('module', state.module);

      } else if (state.module === 'agriculture' && kind) params.set('type', kind);
      const data = await api(`${moduleUrl('listings')}?${params}`);
      const rawItems = Array.isArray(data.items) ? data.items : [];
      let items = rawItems;
      if (config().core) {
        items = items.filter(item => state.categoryIds.has(item.category_id));
        if (kind === 'product') items = items.filter(item => ['sell','buy'].includes(item.listing_type));
        else if (kind) items = items.filter(item => item.listing_type === kind);
      }
      updateConnection(`اتصال برقرار · ${items.length} آگهی در این صفحه`, true);
      if (state.page === 1) box.innerHTML = items.length ? items.map(listingCard).join('') : '<div class="empty">آگهی منتشرشده‌ای در این حوزه پیدا نشد.</div>';
      else if (items.length) box.insertAdjacentHTML('beforeend', items.map(listingCard).join(''));
      $('#moreBtn').hidden = rawItems.length < state.limit;
    } catch (error) {
      updateConnection('دریافت اطلاعات ناموفق بود', false);
      if (state.page === 1) box.innerHTML = `<div class="empty">${esc(error.message)}<br><button type="button" class="outline" id="retryBtn">تلاش دوباره</button></div>`;
      $('#retryBtn')?.addEventListener('click', () => loadListings(true));
      $('#moreBtn').hidden = true;
    } finally { state.loading = false; $('#searchBtn').disabled = false; box.setAttribute('aria-busy', 'false'); }
  }
  async function submitRegistration(event) {
    event.preventDefault(); const form = event.currentTarget; const button = form.querySelector('button[type="submit"]'); button.disabled = true;
    try {
      const values = Object.fromEntries(new FormData(form).entries());
      const result = await api('/api/market/v1/registration-requests', { method: 'POST', body: JSON.stringify(values) });
      toast(`${result.message || 'درخواست ثبت شد.'} شناسه: ${result.requestId || ''}`); form.reset();
    } catch (error) { toast(error.message, true); }
    finally { button.disabled = false; }
  }
  async function submitListing(event) {
    event.preventDefault();
    if (config().core && !state.coreApiReady) { toast('API نسخه ۰٫۹٫۶ هنوز مستقر نشده است؛ درخواست ثبت آگهی ارسال نشد.', true); return; }
    if (!state.token) { toast('برای ثبت آگهی نشست معتبر لازم است. ابتدا درخواست ثبت‌نام و سپس ورود رسمی را تکمیل کنید.', true); openSettings(); return; }
    const form = event.currentTarget, button = form.querySelector('button[type="submit"]'); button.disabled = true;
    const v = Object.fromEntries(new FormData(form).entries());
    const n = v.priceAmount.trim() === '' ? null : Number(v.priceAmount);
    const quantity = v.quantity.trim() === '' ? null : Number(v.quantity);
    let path, body;
    if (state.module === 'agriculture') {
      path = `${moduleUrl('listings')}`;
      body = { categoryId:v.categoryId, sellerKind:v.sellerKind, productType:v.productType, title:v.title, description:v.description, quantity, quantityUnit:v.quantityUnit, priceAmount:n, currencyCode:'IRR', priceMode:v.priceMode, province:v.province, city:v.city };
    } else if (state.module === 'crafts') {
      path = `${moduleUrl('listings')}`;
      body = { categoryId:v.categoryId, sellerKind:v.sellerKind, title:v.title, description:v.description, material:v.material, technique:v.technique, quantity, quantityUnit:v.quantityUnit, priceAmount:n, currencyCode:'IRR', priceMode:v.priceMode, madeToOrder:v.madeToOrder === '1', province:v.province, city:v.city };
    } else {
      path = '/api/market/v1/listings';
      body = { categoryId:v.categoryId, title:v.title, description:v.description, listingType:v.listingType, priceAmount:n, province:v.province, city:v.city, module:state.module };
    }
    try {
      const result = await api(path, { method:'POST', auth:true, body:JSON.stringify(body) });
      toast(result.message || `آگهی ثبت شد؛ شناسه ${result.listing?.id || ''}`); form.reset(); await loadCategories();
    } catch (error) { toast(error.message, true); }
    finally { button.disabled = false; }
  }
  function openSettings() { $('#apiBase').value = state.api; $('#apiToken').value = state.token; $('#tokenDialog').showModal(); }
  $('#tokenBtn').addEventListener('click', openSettings);
  $('#tokenBtn2').addEventListener('click', openSettings);
  $('#cancelSettings').addEventListener('click', () => $('#tokenDialog').close());
  $('#saveToken').addEventListener('click', event => {
    event.preventDefault(); const base = $('#apiBase').value.trim().replace(/\/$/, '');
    if (!/^https:\/\//i.test(base)) { toast('نشانی API باید با https:// شروع شود.', true); return; }
    state.api = base; state.token = $('#apiToken').value.trim(); localStorage.setItem('market_api', base);
    $('#tokenDialog').close(); $('#authState').textContent = state.token ? 'توکن نشست فقط در حافظه همین صفحه نگهداری می‌شود.' : 'نشستی متصل نشده است.';
    checkCoreApi(); loadCategories(); loadListings(true);
  });
  $('#registrationForm').addEventListener('submit', submitRegistration);
  $('#listingForm').addEventListener('submit', submitListing);
  $('#searchBtn').addEventListener('click', () => loadListings(true));
  $('#q').addEventListener('keydown', event => { if (event.key === 'Enter') loadListings(true); });
  $('#kind').addEventListener('change', () => loadListings(true));
  $('#categoryFilter').addEventListener('change', () => loadListings(true));
  $('#moreBtn').addEventListener('click', () => { state.page += 1; loadListings(false); });
  $('#apiBase').value = state.api;
  configureModule();
  checkCoreApi();
  if (state.module === 'payments') {
    $('#cards').innerHTML = '<div class="empty">این حوزه به ساختار معامله MIRSSST متصل است؛ پرداخت واقعی تا اتصال ارائه‌دهنده مجاز و آزمون تسویه فعال نمی‌شود.</div>';
    $('#searchBtn').disabled = true; $('#kind').disabled = true; $('#categoryFilter').disabled = true;
    updateConnection('عملیات مالی هنوز فعال نیست');
  } else {
    updateConnection('در حال اتصال به سرویس حوزه…');
    loadCategories().then(() => loadListings(true));
  }
})();
