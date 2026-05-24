//* === DATA === */
function getFarmers(){let f=JSON.parse(localStorage.getItem('farmers'));if(!f||!f.length){f=seed();}return f;}
function saveFarmers(a){localStorage.setItem('farmers',JSON.stringify(a));}
function getCart(){return JSON.parse(localStorage.getItem('cart'))||[];}
function saveCart(c){localStorage.setItem('cart',JSON.stringify(c));}
function getUser(){return JSON.parse(localStorage.getItem('currentUser'));}

function seed(){
  const d=[
    {id:'f1',name:'Kaypian Lettuce Farm',email:'kaypian@farm.com',password:'demo123',location:'Lot-78 Blk-62, Carrisa 4A, Kaypian, SJDM, 3023 Bulacan',contact:'09298019696',product:'Lettuce & Vegetables',rating:4.8,reviews:87,bio:'A dedicated lettuce farm in the heart of Kaypian, San Jose del Monte, offering fresh and quality produce direct from the farm.',products:[{id:'p1',name:'Fresh Lettuce',price:35,unit:'bundle',icon:'🥬'},{id:'p2',name:'Romaine Lettuce',price:45,unit:'bundle',icon:'🥬'},{id:'p3',name:'Iceberg Lettuce',price:40,unit:'head',icon:'🥬'}]},
    {id:'f2',name:'Paradise Hill Farm',email:'paradise@farm.com',password:'demo123',location:'Paradise III, Bulakan, Bulacan',contact:'0917 674 3604',product:'Fresh Farm Produce',rating:4.7,reviews:63,bio:'Nestled in the scenic hills of Bulakan, Paradise Hill Farm delivers fresh, sustainably grown produce to your table.',products:[{id:'p4',name:'Fresh Vegetables',price:50,unit:'bundle',icon:'🥦'},{id:'p5',name:'Organic Herbs',price:30,unit:'bundle',icon:'🌿'},{id:'p6',name:'Farm Greens',price:40,unit:'bundle',icon:'🥗'}]},
    {id:'f3',name:'Duran Farm',email:'duran@farm.com',password:'demo123',location:'Salupungan-Basuit Road, San Ildefonso, Bulacan',contact:'09175258161',product:'Mixed Farm Products',rating:4.6,reviews:45,bio:'A family-run farm in San Ildefonso offering a wide variety of fresh produce grown with care and passion.',products:[{id:'p7',name:'Fresh Vegetables',price:45,unit:'bundle',icon:'🥕'},{id:'p8',name:'Root Crops',price:55,unit:'kg',icon:'🍠'},{id:'p9',name:'Farm Produce',price:60,unit:'pack',icon:'🌾'}]},
  ];
  saveFarmers(d);return d;
}

/* === NAV === */
function goTo(p){
  document.querySelectorAll('.page').forEach(el=>el.classList.remove('active'));
  document.getElementById('page-'+p).classList.add('active');
  window.scrollTo(0,0);
  if(p==='marketplace')renderMarket();
  if(p==='cart')renderCart();
  if(p==='dashboard')renderDash();
}

/* === AUTH === */
let loginRole = 'buyer';
let regRole = 'farmer';

function setLoginRole(role) {
  loginRole = role;
  document.getElementById('loginBuyerBtn').classList.toggle('active', role === 'buyer');
  document.getElementById('loginFarmerBtn').classList.toggle('active', role === 'farmer');
}

function setRegRole(role) {
  regRole = role;
  document.getElementById('regBuyerBtn').classList.toggle('active', role === 'buyer');
  document.getElementById('regFarmerBtn').classList.toggle('active', role === 'farmer');
  const farmerFields = document.getElementById('farmerOnlyFields');
  farmerFields.classList.toggle('hidden', role === 'buyer');
  document.getElementById('regTitle').textContent = role === 'farmer' ? 'Join as a Farmer 🌾' : 'Join as a Buyer 🛒';
  document.getElementById('regSub').textContent = role === 'farmer'
    ? 'Register your farm to start selling fresh produce'
    : 'Create an account to start shopping local produce';
}

function registerUser() {
  const name = v('regName'), email = v('regEmail').toLowerCase(), password = v('regPassword');
  if (!name || !email || !password) return alert2('Please fill in all required fields.', 1);
  const farmers = getFarmers();
  if (farmers.find(f => f.email === email)) return alert2('Email already registered.', 1);
  let newUser;
  if (regRole === 'farmer') {
    const product = v('regProduct'), location = v('regLocation'), contact = v('regContact');
    if (!product || !location || !contact) return alert2('Please fill in all farmer fields.', 1);
    newUser = {id:'u'+Date.now(), role:'farmer', name, product, location, contact, email, password, rating:4.5, reviews:0, bio:'New farmer on Local Farmer Finder.', products:[]};
    farmers.push(newUser); saveFarmers(farmers);
  } else {
    newUser = {id:'b'+Date.now(), role:'buyer', name, email, password};
    const buyers = JSON.parse(localStorage.getItem('buyers')) || [];
    buyers.push(newUser);
    localStorage.setItem('buyers', JSON.stringify(buyers));
  }
  alert2('Account created! Please login.');
  setTimeout(() => goTo('login'), 1100);
}

function loginUser() {
  const email = v('loginEmail').toLowerCase(), password = v('loginPassword');
  if (!email || !password) return alert2('Please enter email and password.', 1);
  if (loginRole === 'farmer') {
    const user = getFarmers().find(f => f.email && f.password && f.email.toLowerCase() === email && f.password === password);
    if (user) {
      if (user.role && user.role !== 'farmer') return alert2('This account is registered as a buyer. Please select Buyer.', 1);
      localStorage.setItem('currentUser', JSON.stringify({...user, role:'farmer'}));
      alert2('Welcome back, ' + user.name + '!');
      setTimeout(() => goTo('dashboard'), 800);
    } else alert2('Invalid email or password.', 1);
  } else {
    // Check buyers first
    const buyers = JSON.parse(localStorage.getItem('buyers')) || [];
    const buyer = buyers.find(b => b.email && b.password && b.email.toLowerCase() === email && b.password === password);
    if (buyer) {
      localStorage.setItem('currentUser', JSON.stringify({...buyer, role:'buyer'}));
      alert2('Welcome back, ' + buyer.name + '!');
      setTimeout(() => goTo('marketplace'), 800);
    } else {
      // Also allow farmers to log in as buyers (they can browse too)
      const farmer = getFarmers().find(f => f.email && f.password && f.email.toLowerCase() === email && f.password === password);
      if (farmer) {
        alert2('This account is registered as a farmer. Please select Farmer.', 1);
      } else {
        alert2('Invalid email or password.', 1);
      }
    }
  }
}

function registerFarmer() { registerUser(); }
function loginFarmer() { loginUser(); }
function logout(){localStorage.removeItem('currentUser');alert2('Logged out.');setTimeout(()=>goTo('home'),700);}

/* === MARKETPLACE === */
const EMOJIS=['🧑‍🌾','👨‍🌾','👩‍🌾'];
function renderMarket(){
  const user=getUser();
  const nr=document.getElementById('marketNavRight');
  if(nr){
    nr.innerHTML=user
      ?`<button class="cart-pill" onclick="goTo('cart')">🛒 Cart <span class="cart-badge" id="cartBadge">${getCart().length}</span></button>
         ${user.role!=='buyer'?`<button class="nav-text-btn" onclick="goTo('dashboard')">My Dashboard</button>`:''}
         <span class="nav-user-text">${user.name}</span>
         <button class="nav-text-btn danger" onclick="logout()">Logout</button>`
      :`<button class="nav-login-btn" onclick="goTo('login')">Login / Register</button>`;
  }
  const farmers=getFarmers();
  const q=(document.getElementById('searchInput')?.value||'').toLowerCase();
  const sort=document.getElementById('sortSelect')?.value||'default';
  let list=farmers.filter(f=>f.name.toLowerCase().includes(q)||f.product.toLowerCase().includes(q)||f.location.toLowerCase().includes(q));
  if(sort==='rating')list.sort((a,b)=>(b.rating||0)-(a.rating||0));
  if(sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name));
  const countEl=document.getElementById('farmCount');
  if(countEl)countEl.textContent=`Showing ${list.length} farm${list.length!==1?'s':''}`;
  const grid=document.getElementById('farmerGrid');
  if(!grid)return;
  if(!list.length){grid.innerHTML='<div class="no-results">🌿 No farms match your search.</div>';return;}
  grid.innerHTML=list.map((f,i)=>{
    const em=EMOJIS[i%EMOJIS.length];
    const stars='★'.repeat(Math.round(f.rating||4))+'☆'.repeat(5-Math.round(f.rating||4));
    const pc=(f.products||[]).length;
    return`<div class="farmer-card">
      <div class="farmer-card-img">${em}</div>
      <div class="farmer-card-body">
        <div class="fc-name">${f.name}</div>
        <div class="fc-loc">📍 ${f.location} &nbsp;·&nbsp; 📞 ${f.contact}</div>
        <span class="fc-tag">🌱 ${f.product}</span>
        <div class="fc-rating"><span class="stars">${stars}</span> ${f.rating||4.5} (${f.reviews||0} reviews)</div>
        <div style="font-size:13px;color:var(--muted);margin-bottom:14px;">${pc} product${pc!==1?'s':''} available</div>
        <div class="fc-actions">
          <button class="btn btn-green btn-sm" onclick="openFarmer('${f.id}')">View Farm & Products</button>
          ${user?`<button class="btn btn-outline-green btn-sm" onclick="contactFarmer('${f.name}','${f.contact}')">📞 Contact</button>`:''}
        </div>
      </div>
    </div>`;
  }).join('');
}

function openFarmer(id){
  const user=getUser();
  const f=getFarmers().find(x=>x.id===id);if(!f)return;
  const prods=f.products||[];
  const ph=prods.length?prods.map(p=>`
    <div class="prod-row">
      <div class="prod-icon">${p.icon||'🌿'}</div>
      <div class="prod-info"><h4>${p.name}</h4><p>per ${p.unit}</p></div>
      <span class="prod-price">₱${p.price}</span>
      ${user
        ?`<div class="qty-wrap"><button class="qty-btn" onclick="adjQty(this,-1)">−</button><span class="qty-num">0</span><button class="qty-btn" onclick="adjQty(this,1)">+</button></div>
           <button class="btn btn-orange btn-sm" onclick="addCart('${f.id}','${f.name}','${p.id}','${p.name}',${p.price},'${p.unit}','${p.icon||'🌿'}',this)">Add</button>`
        :`<button class="btn btn-outline-green btn-sm" onclick="closeModal();goTo('login')">Login to buy</button>`}
    </div>`).join('')
    :'<div style="text-align:center;padding:30px;color:var(--muted);">🌱 No products listed yet.</div>';
  document.getElementById('modalContent').innerHTML=`
    <h2>${f.name}</h2>
    <p class="modal-sub">📍 ${f.location} &nbsp;·&nbsp; 📞 ${f.contact}</p>
    <p style="font-size:14px;color:var(--muted);margin-bottom:20px;">${f.bio||''}</p>
    <h3 style="font-size:17px;font-weight:700;color:var(--green-dark);margin-bottom:14px;">Available Products</h3>
    <div class="prod-list">${ph}</div>
    ${user&&prods.length?`<button class="btn btn-green btn-full" onclick="closeModal();goTo('cart')">View Cart →</button>`:''}`;
  document.getElementById('farmerModal').classList.add('open');
}
function closeModal(){document.getElementById('farmerModal').classList.remove('open');}
function adjQty(btn,d){const q=btn.parentElement.querySelector('.qty-num');let n=parseInt(q.textContent)+d;if(n<0)n=0;q.textContent=n;}
function addCart(fid,fname,pid,pname,price,unit,icon,btn){
  const qEl=btn.closest('.prod-row').querySelector('.qty-num');
  let qty=qEl?parseInt(qEl.textContent):1;if(qty<1)qty=1;
  const cart=getCart();const ex=cart.find(c=>c.pid===pid);
  if(ex)ex.qty+=qty;else cart.push({farmerId:fid,farmerName:fname,pid,pname,price,unit,icon,qty});
  saveCart(cart);if(qEl)qEl.textContent=0;
  toast(`${icon} ${pname} ×${qty} added to cart!`);updBadge();
}
function contactFarmer(name,contact){toast(`📞 Contact ${name}: ${contact}`);}
function updBadge(){const b=document.getElementById('cartBadge');if(b)b.textContent=getCart().length;}

/* === CART === */
function renderCart(){
  const user=getUser();
  const el=document.getElementById('cartNavUser');if(el&&user)el.textContent=user.name;
  const cart=getCart();const cont=document.getElementById('cartContent');
  if(!cart.length){
    cont.innerHTML=`<div class="empty-state"><div class="empty-icon">🛒</div><h3>Your cart is empty</h3><p>Browse the marketplace to find fresh produce!</p><button class="btn btn-green" onclick="goTo('marketplace')">Browse Marketplace</button></div>`;return;
  }
  let sub=0;cart.forEach(i=>sub+=i.price*i.qty);
  const del=50,total=sub+del;
  cont.innerHTML=`
    <div class="cart-table"><table>
      <thead><tr><th>Product</th><th>Farmer</th><th>Price</th><th>Qty</th><th>Subtotal</th><th></th></tr></thead>
      <tbody>${cart.map(it=>`<tr>
        <td>${it.icon||'🌿'} ${it.pname}</td>
        <td>${it.farmerName}</td>
        <td>₱${it.price}/${it.unit}</td>
        <td><div class="qty-wrap"><button class="qty-btn" onclick="updCQ('${it.pid}',-1)">−</button><span class="qty-num">${it.qty}</span><button class="qty-btn" onclick="updCQ('${it.pid}',1)">+</button></div></td>
        <td><strong>₱${(it.price*it.qty).toFixed(2)}</strong></td>
        <td><button class="btn btn-danger-soft btn-sm" onclick="remCart('${it.pid}')">Remove</button></td>
      </tr>`).join('')}</tbody>
    </table></div>
    <div class="cart-foot">
      <button class="btn btn-outline-green" onclick="clearCart()">🗑 Clear Cart</button>
      <div class="cart-summary">
        <h3>Order Summary</h3>
        <div class="sum-row"><span>Subtotal</span><span>₱${sub.toFixed(2)}</span></div>
        <div class="sum-row"><span>Delivery Fee</span><span>₱${del}.00</span></div>
        <div class="sum-row total"><span>Total</span><span>₱${total.toFixed(2)}</span></div>
        <button class="btn btn-green btn-full" style="margin-top:16px;" onclick="openCheckout(${total})">Proceed to Checkout →</button>
      </div>
    </div>`;
}
function updCQ(pid,d){const cart=getCart();const it=cart.find(c=>c.pid===pid);if(it){it.qty+=d;if(it.qty<=0)cart.splice(cart.indexOf(it),1);}saveCart(cart);renderCart();}
function remCart(pid){saveCart(getCart().filter(c=>c.pid!==pid));renderCart();toast('Item removed.');}
function clearCart(){saveCart([]);renderCart();toast('Cart cleared.');}
function openCheckout(total){
  const cart=getCart();
  const rows=cart.map(i=>`<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f5f5;font-size:14px;"><span>${i.icon} ${i.pname} ×${i.qty}</span><span>₱${(i.price*i.qty).toFixed(2)}</span></div>`).join('');
  document.getElementById('checkoutItems').innerHTML=`${rows}<div style="display:flex;justify-content:space-between;font-weight:700;padding:10px 0;font-size:16px;"><span>Total (incl. delivery)</span><span>₱${total.toFixed(2)}</span></div>`;
  document.getElementById('checkoutModal').classList.add('open');
}
function closeCheckout(){document.getElementById('checkoutModal').classList.remove('open');}
function placeOrder(){
  const addr=document.getElementById('deliveryAddr')?.value?.trim();
  if(!addr)return alert2('Please enter your delivery address.',1);
  closeCheckout();saveCart([]);
  alert2('🎉 Order placed! The farmer will contact you soon.');
  setTimeout(()=>{goTo('marketplace');renderMarket();},1400);
}

/* === DASHBOARD === */
function renderDash(){
  const user=getUser();if(!user){goTo('login');return;}
  if(user.role==='buyer'){
    // Buyers shouldn't access dashboard; redirect to marketplace
    goTo('marketplace');
    return;
  }
  const navU=document.getElementById('dashNavUser');if(navU)navU.textContent=user.name;
  const farmers=getFarmers();const me=farmers.find(f=>f.id===user.id)||user;const prods=me.products||[];
  document.getElementById('dashBody').innerHTML=`
    <div class="dash-greeting">Welcome, ${user.name} 👋</div>
    <div class="dash-sub">Manage your farm profile and product listings</div>
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-num">${prods.length}</div><div class="stat-label">Products Listed</div></div>
      <div class="stat-card"><div class="stat-num">${me.reviews||0}</div><div class="stat-label">Customer Reviews</div></div>
      <div class="stat-card"><div class="stat-num">⭐ ${me.rating||4.5}</div><div class="stat-label">Your Rating</div></div>
      <div class="stat-card"><div class="stat-num">📍</div><div class="stat-label">${user.location}</div></div>
    </div>
    <div class="dash-section-title">My Products</div>
    <div class="add-prod-box">
      <h3>➕ Add New Product</h3>
      <div class="form-row">
        <div class="form-group"><label>Product Name</label><input type="text" id="nName" placeholder="e.g. Organic Tomatoes"></div>
        <div class="form-group"><label>Price (₱)</label><input type="number" id="nPrice" placeholder="60"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Unit</label><input type="text" id="nUnit" placeholder="kg, bundle, piece..."></div>
        <div class="form-group"><label>Icon (emoji)</label><input type="text" id="nIcon" placeholder="🍅" maxlength="2"></div>
      </div>
      <button class="btn btn-green" onclick="addProd()">Add Product</button>
    </div>
    <div class="pm-list">
      ${prods.length?prods.map(p=>`<div class="pm-item">
        <div class="pm-left"><div class="pm-emoji">${p.icon||'🌿'}</div><div><div class="pm-name">${p.name}</div><div class="pm-meta">per ${p.unit}</div></div></div>
        <div class="pm-price">₱${p.price}</div>
        <button class="btn btn-danger-soft btn-sm" onclick="removeProd('${p.id}')">Remove</button>
      </div>`).join('')
      :'<p style="color:var(--muted);font-size:14px;">No products yet. Add your first product above!</p>'}
    </div>`;
}
function addProd(){
  const name=v('nName'),price=parseFloat(v('nPrice')),unit=v('nUnit'),icon=v('nIcon')||'🌿';
  if(!name||!price||!unit)return alert2('Fill in product name, price, and unit.',1);
  const user=getUser(),farmers=getFarmers();const idx=farmers.findIndex(f=>f.id===user.id);
  if(idx===-1)return alert2('Farmer not found.',1);
  if(!farmers[idx].products)farmers[idx].products=[];
  farmers[idx].products.push({id:'p'+Date.now(),name,price,unit,icon});
  saveFarmers(farmers);localStorage.setItem('currentUser',JSON.stringify(farmers[idx]));
  alert2('Product added!');renderDash();
}
function removeProd(pid){
  const user=getUser(),farmers=getFarmers();const idx=farmers.findIndex(f=>f.id===user.id);if(idx===-1)return;
  farmers[idx].products=(farmers[idx].products||[]).filter(p=>p.id!==pid);
  saveFarmers(farmers);localStorage.setItem('currentUser',JSON.stringify(farmers[idx]));
  toast('Product removed.');renderDash();
}

/* === UTILS === */
function v(id){const e=document.getElementById(id);return e?e.value.trim():'';}
let atm;
function alert2(msg,err=0){const b=document.getElementById('alertBox');b.textContent=msg;b.className='alert-box'+(err?' err':'')+' show';clearTimeout(atm);atm=setTimeout(()=>b.classList.remove('show'),3000);}
let ttm;
function toast(msg){const b=document.getElementById('toastBox');b.textContent=msg;b.classList.add('show');clearTimeout(ttm);ttm=setTimeout(()=>b.classList.remove('show'),2600);}

document.getElementById('farmerModal').addEventListener('click',function(e){if(e.target===this)closeModal();});
document.getElementById('checkoutModal').addEventListener('click',function(e){if(e.target===this)closeCheckout();});

// Force re-seed with new farmer data
localStorage.removeItem('farmers');
getFarmers();