/* ========= Données (exemples) ========= */
const PRODUCTS = [
  { id: 'p1', title:'Gousses de vanille', price:15, category:'transformes', commune:'Sainte-Suzanne', img:'https://images.unsplash.com/photo-1604908177522-0f0c6b7b8d2f?auto=format&fit=crop&w=800&q=60', desc:'Vanille locale, séchée naturellement.', featured:true },
  { id: 'p2', title:'Miel péi', price:8, category:'transformes', commune:'Saint-Pierre', img:'https://images.unsplash.com/photo-1516685018646-5493a1d3b4f2?auto=format&fit=crop&w=800&q=60', desc:'Miel multifloral de La Réunion.', featured:true },
  { id: 'p3', title:'Letchis séchés', price:6, category:'secs', commune:'Saint-Paul', img:'https://images.unsplash.com/photo-1622974606602-0c0c4fb9a2f3?auto=format&fit=crop&w=800&q=60', desc:'Letchis séchés (saison).', featured:true },
  { id: 'p4', title:'Café torréfié péi', price:10, category:'infusions', commune:'Saint-Denis', img:'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=60', desc:'Café local artisan.', featured:false },
  { id: 'p5', title:'Coffret Maloya', price:35, category:'coffrets', commune:'Saint-Pierre', img:'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=800&q=60', desc:'Coffret gourmand et artisanal.', featured:false }
];

const PRODUCERS = [
  { id:'pr1', name:'Mamie Lontan', commune:'Saint-Paul', bio:'Confitures traditionnelles', img:'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=60' },
  { id:'pr2', name:'Atelier Vacoa', commune:'Saint-Pierre', bio:'Vannerie & artisanat', img:'https://images.unsplash.com/photo-1524777316153-1d5f6f46a7f3?auto=format&fit=crop&w=600&q=60' },
  { id:'pr3', name:'Ruche Péi', commune:'Sainte-Suzanne', bio:'Apiculteurs locaux', img:'https://images.unsplash.com/photo-1565098772266-1c0b3f3d1a7b?auto=format&fit=crop&w=600&q=60' }
];

/* ========= Helpers & Cart (localStorage) ========= */
const CART_KEY = 'zistoir_cart_v1';
function loadCart(){ try{ return JSON.parse(localStorage.getItem(CART_KEY))||[] }catch(e){return []}}
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCount(); }
function updateCartCount(){
  const cnt = loadCart().reduce((s,i)=>s+i.qty,0);
  document.querySelectorAll('#cartCount').forEach(el=>el.textContent = cnt);
}
function addToCart(productId, qty=1){
  const cart = loadCart();
  const idx = cart.findIndex(i=>i.id===productId);
  if(idx>-1) cart[idx].qty += qty;
  else cart.push({ id:productId, qty });
  saveCart(cart);
  toast('Produit ajouté au panier');
}
function setQty(productId, qty){
  let cart = loadCart();
  cart = cart.map(i => i.id===productId?({...i, qty:Math.max(0, qty)}):i).filter(i=>i.qty>0);
  saveCart(cart);
}
function removeFromCart(productId){
  let cart = loadCart();
  cart = cart.filter(i=>i.id!==productId);
  saveCart(cart);
}
function clearCart(){ localStorage.removeItem(CART_KEY); updateCartCount(); }

/* ========= Rendering ========= */
function el(tag, cls='', html=''){ const e = document.createElement(tag); if(cls) e.className=cls; if(html) e.innerHTML=html; return e; }

function renderHomeProducts(){
  const ct = document.getElementById('homeProducts');
  if(!ct) return;
  ct.innerHTML = '';
  const featured = PRODUCTS.filter(p=>p.featured).slice(0,4);
  featured.forEach(p=>{
    const card = el('div','product-card');
    card.innerHTML = `<img src="${p.img}" alt="${p.title}"><h3>${p.title}</h3><p class="price">${p.price}€</p><div class="small">${p.commune}</div><div class="center" style="margin-top:10px"><button class="btn add" data-id="${p.id}">Ajouter</button> <button class="btn ghost view" data-id="${p.id}">Voir</button></div>`;
    ct.appendChild(card);
  });
  ct.querySelectorAll('.add').forEach(b=>b.addEventListener('click', e=> addToCart(e.currentTarget.dataset.id)));
  ct.querySelectorAll('.view').forEach(b=> b.addEventListener('click', e=> openProductModal(e.currentTarget.dataset.id)));
}

function renderProductGrid(products){
  const grid = document.getElementById('productGrid');
  if(!grid) return;
  grid.innerHTML = '';
  if(!products.length) grid.innerHTML = '<p>Aucun produit trouvé.</p>';
  products.forEach(p=>{
    const card = el('div','product-card');
    card.innerHTML = `<img src="${p.img}" alt="${p.title}"><h3>${p.title}</h3><p class="price">${p.price}€</p><div class="small">${p.commune} • ${p.category}</div><div style="margin-top:8px"><button class="btn add" data-id="${p.id}">Ajouter</button> <button class="btn ghost view" data-id="${p.id}">Voir</button></div>`;
    grid.appendChild(card);
  });
  grid.querySelectorAll('.add').forEach(b=>b.addEventListener('click', e=> addToCart(e.currentTarget.dataset.id)));
  grid.querySelectorAll('.view').forEach(b=> b.addEventListener('click', e=> openProductModal(e.currentTarget.dataset.id)));
}

function renderProducers(){
  const grid = document.getElementById('producerGrid');
  if(!grid) return;
  grid.innerHTML = '';
  PRODUCERS.forEach(p=>{
    const card = el('div','producer-card');
    card.innerHTML = `<img src="${p.img}" alt="${p.name}" style="width:100%;height:140px;object-fit:cover;border-radius:8px;margin-bottom:8px"><h3>${p.name}</h3><p class="small">${p.commune}</p><p>${p.bio}</p>`;
    grid.appendChild(card);
  });
}

/* ========= Modal ========== */
function openProductModal(id){
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) return;
  const modal = document.getElementById('productModal');
  const body = document.getElementById('modalBody');
  body.innerHTML = `
    <div style="display:flex;gap:16px;flex-wrap:wrap">
      <div style="flex:1;min-width:260px"><img src="${p.img}" style="width:100%;border-radius:8px" alt=""></div>
      <div style="flex:1;min-width:260px">
        <h2>${p.title}</h2>
        <p class="price">${p.price}€</p>
        <p>${p.desc}</p>
        <p class="small">Localisation : ${p.commune}</p>
        <div style="margin-top:12px">
          <label>Quantité <input id="modalQty" type="number" min="1" value="1" style="width:80px;margin-left:8px"></label>
        </div>
        <div style="margin-top:12px">
          <button id="modalAdd" class="btn">Ajouter au panier</button>
          <button id="modalClose" class="btn ghost">Fermer</button>
        </div>
      </div>
    </div>
  `;
  modal.style.display = 'flex';
  document.getElementById('modalAdd').addEventListener('click', ()=>{
    const q = parseInt(document.getElementById('modalQty').value || 1, 10);
    addToCart(id, q);
    modal.style.display = 'none';
  });
  document.getElementById('modalClose').addEventListener('click', ()=> modal.style.display='none');
}

function closeModalIfAny(){ const mod = document.getElementById('productModal'); if(mod) mod.style.display='none' }

/* ========= Catalog filtering & search ========= */
function getFilters(){
  const category = document.getElementById('categoryFilter') ? document.getElementById('categoryFilter').value : '';
  const commune = document.getElementById('communeFilter') ? document.getElementById('communeFilter').value : '';
  const sort = document.getElementById('sortSelect') ? document.getElementById('sortSelect').value : 'popular';
  const search = document.getElementById('globalSearch') ? document.getElementById('globalSearch').value.trim().toLowerCase() : '';
  return { category, commune, sort, search };
}

function applyFiltersAndRender(){
  let list = [...PRODUCTS];
  const {category, commune, sort, search} = getFilters();
  if(category) list = list.filter(p=>p.category===category);
  if(commune) list = list.filter(p=>p.commune===commune);
  if(search) list = list.filter(p=> (p.title+p.desc+p.commune).toLowerCase().includes(search));
  if(sort==='price-asc') list.sort((a,b)=>a.price-b.price);
  else if(sort==='price-desc') list.sort((a,b)=>b.price-a.price);
  else list.sort((a,b)=> (b.featured?1:0) - (a.featured?1:0));
  renderProductGrid(list);
}

/* ========= Cart page rendering ========= */
function renderCartPage(){
  const container = document.getElementById('cartItems');
  if(!container) return;
  const cart = loadCart();
  container.innerHTML = '';
  if(cart.length===0){
    container.innerHTML = '<p>Ton panier est vide.</p>';
    document.getElementById('cartSummary').innerHTML = '';
    return;
  }
  const rows = cart.map(item=>{
    const prod = PRODUCTS.find(p=>p.id===item.id);
    return { ...prod, qty: item.qty };
  });
  rows.forEach(r=>{
    const row = el('div','cart-item');
    row.innerHTML = `<div style="flex:1"><strong>${r.title}</strong><div class="small">${r.commune} • ${r.category}</div></div>
      <div style="width:160px; text-align:right">
        <div class="qty">
          <button class="qty-dec btn ghost" data-id="${r.id}">-</button>
          <span>${r.qty}</span>
          <button class="qty-inc btn" data-id="${r.id}">+</button>
        </div>
        <div class="small" style="margin-top:6px">${(r.price*r.qty).toFixed(2)}€</div>
        <div style="margin-top:6px"><button class="btn ghost remove" data-id="${r.id}">Supprimer</button></div>
      </div>`;
    container.appendChild(row);
  });
  container.querySelectorAll('.qty-inc').forEach(b=>b.addEventListener('click', e=>{
    const id = e.currentTarget.dataset.id; const q = (loadCart().find(i=>i.id===id)||{}).qty||0; setQty(id,q+1); renderCartPage();
  }));
  container.querySelectorAll('.qty-dec').forEach(b=>b.addEventListener('click', e=>{
    const id = e.currentTarget.dataset.id; const q = (loadCart().find(i=>i.id===id)||{}).qty||0; setQty(id, Math.max(0,q-1)); renderCartPage();
  }));
  container.querySelectorAll('.remove').forEach(b=>b.addEventListener('click', e=>{ removeFromCart(e.currentTarget.dataset.id); renderCartPage(); }));
  // summary
  const subtotal = rows.reduce((s,r)=>s + r.price*r.qty, 0);
  const shipping = subtotal >= 50 ? 0 : (subtotal>0?4.9:0);
  const total = subtotal + shipping;
  document.getElementById('cartSummary').innerHTML = `<div class="cart-summary"><div>Sous-total : ${subtotal.toFixed(2)}€</div><div>Livraison : ${shipping.toFixed(2)}€</div><div style="font-weight:800;margin-top:8px">Total : ${total.toFixed(2)}€</div></div>`;
}

/* ========= Contact form handling (maquette) ========= */
function setupContactForm(){
  const form = document.getElementById('contactForm');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const name = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const msg = document.getElementById('contactMessage').value;
    document.getElementById('contactResult').innerHTML = `<div class="card"><strong>Merci ${name} — message reçu.</strong><p>Nous répondrons à ${email} sous 48h (simulation).</p></div>`;
    form.reset();
  });
}

/* ========= Small UI helpers ========= */
function toast(txt){
  const t = el('div','toast',txt);
  t.style.position='fixed'; t.style.right='16px'; t.style.bottom='16px'; t.style.background='var(--green)'; t.style.color='#fff'; t.style.padding='10px 14px'; t.style.borderRadius='10px'; t.style.boxShadow='0 6px 14px rgba(0,0,0,0.12)';
  document.body.appendChild(t);
  setTimeout(()=> t.style.opacity=0,1200);
  setTimeout(()=> t.remove(),1700);
}

/* ========= Global init (runs on every page) ========= */
function initSite(){
  // header search
  document.getElementById('searchBtn')?.addEventListener('click', ()=> {
    const s = document.getElementById('globalSearch').value.trim();
    if(s) location.href = `produits.html?search=${encodeURIComponent(s)}`;
  });
  document.getElementById('globalSearch')?.addEventListener('keydown', e=>{
    if(e.key==='Enter') document.getElementById('searchBtn')?.click();
  });

  updateCartCount();
  renderHomeProducts();
  renderProducers();
  applyFiltersAndRender();
  renderCartPage();
  setupContactForm();

  // product modal close on outside click
  document.getElementById('productModal')?.addEventListener('click', (ev)=> {
    if(ev.target === ev.currentTarget) ev.currentTarget.style.display='none';
  });

  // attach close button if exists
  document.getElementById('closeModal')?.addEventListener('click', ()=> closeModalIfAny());

  // filters change
  document.getElementById('categoryFilter')?.addEventListener('change', applyFiltersAndRender);
  document.getElementById('communeFilter')?.addEventListener('change', applyFiltersAndRender);
  document.getElementById('sortSelect')?.addEventListener('change', applyFiltersAndRender);
  document.getElementById('clearFilters')?.addEventListener('click', ()=>{
    if(document.getElementById('categoryFilter')) document.getElementById('categoryFilter').value='';
    if(document.getElementById('communeFilter')) document.getElementById('communeFilter').value='';
    if(document.getElementById('sortSelect')) document.getElementById('sortSelect').value='popular';
    applyFiltersAndRender();
  });

  // load query params (search)
  const params = new URLSearchParams(location.search);
  if(params.get('search')){
    const s = params.get('search');
    if(document.getElementById('globalSearch')) document.getElementById('globalSearch').value = s;
    applyFiltersAndRender();
  }

  // checkout simulation
  document.getElementById('checkoutBtn')?.addEventListener('click', ()=>{
    const cart = loadCart();
    if(!cart.length){ toast('Panier vide'); return; }
    // simulate order creation
    clearCart();
    renderCartPage();
    toast('Commande simulée — Merci !');
  });

  // update cart count when storage changes (in other tab)
  window.addEventListener('storage', ()=> updateCartCount());
}

/* Run init on DOM ready */
document.addEventListener('DOMContentLoaded', initSite);
