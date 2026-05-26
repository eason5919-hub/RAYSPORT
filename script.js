const SALESMAN_PHONE = "60177395919";

let products = [];
let cart = {};
let currentCategory = "14";

async function loadProducts(){
  const res = await fetch('products.json');
  products = await res.json();
  showCategory(currentCategory);
}

function showPrice(price){
  if(price === '' || price === null || price === undefined) return '';
  return price;
}

function showCategory(category){
  currentCategory = category;

  document.getElementById('search').value = '';

  document.querySelectorAll('.categoryMenu button').forEach(btn => {
    btn.classList.remove('active');

    if(btn.textContent.trim() === category){
      btn.classList.add('active');
    }
  });

  const filtered = products.filter(p => p.category === category);
  renderProducts(filtered);
}

function getCurrentFilteredProducts(){
  const q = document.getElementById('search').value.toLowerCase();

  const currentList = products.filter(p => p.category === currentCategory);

  return currentList.filter(p =>
    (
      (p.description || '') + ' ' +
      (p.price || '') + ' ' +
      (p.status || '') + ' ' +
      (p.remark || '')
    ).toLowerCase().includes(q)
  );
}

function renderProducts(list){
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '';

  list.forEach(p => {
    const soldOut = (p.status || '').toLowerCase().includes('sold out');
    const cartQty = cart[p.sku] || 0;

    const card = document.createElement('div');
    card.className = 'card';

    let orderButton = '';

    if(soldOut){
      orderButton = `<button disabled>Sold Out</button>`;
    }else if(cartQty > 0){
      orderButton = `
        <div class="qtyControls">
          <button onclick="changeQty('${p.sku}', -1)">-</button>
          <span>${cartQty}</span>
          <button onclick="changeQty('${p.sku}', 1)">+</button>
        </div>
      `;
    }else{
      orderButton = `
        <button onclick="changeQty('${p.sku}', 1)">
          Add to Cart
        </button>
      `;
    }

    card.innerHTML = `
      <div class="photo" onclick="openPhotoViewer('${p.sku}')">
        ${p.frontImage ? `<img src="${p.frontImage}" alt="">` : 'No photo yet'}
      </div>

      <div class="info">
        <div class="desc">${p.description || ''}</div>

        <div class="meta">
          <span class="price">${showPrice(p.price)}</span>
          <span class="stock">${p.status || ''}</span>
        </div>

        ${p.remark ? `<div class="remark">${p.remark}</div>` : ''}

        ${orderButton}
      </div>
    `;

    grid.appendChild(card);
  });
}

function changeQty(sku, delta){
  cart[sku] = (cart[sku] || 0) + delta;

  if(cart[sku] <= 0){
    delete cart[sku];
  }

  renderCart();
  renderProducts(getCurrentFilteredProducts());
}

function removeItem(sku){
  delete cart[sku];
  renderCart();
  renderProducts(getCurrentFilteredProducts());
}

function renderCart(){
  const count = Object.values(cart).reduce((a,b) => a + b, 0);
  document.getElementById('cartCount').textContent = count;

  const box = document.getElementById('cartItems');
  box.innerHTML = '';

  Object.entries(cart).forEach(([sku, qty]) => {
    const p = products.find(x => x.sku === sku);

    if(!p) return;

    const row = document.createElement('div');
    row.className = 'cartRow';

    row.innerHTML = `
      <b>${p.description || ''}</b><br>
      <small>Order Qty: ${qty}</small><br>
      <small>${showPrice(p.price)}</small><br>
      <small>${p.status || ''}</small><br>
      ${p.remark ? `<small>${p.remark}</small><br>` : ''}

      <div class="qtyControls">
        <button onclick="changeQty('${sku}', -1)">-</button>
        <span>${qty}</span>
        <button onclick="changeQty('${sku}', 1)">+</button>
        <button class="remove" onclick="removeItem('${sku}')">Remove</button>
      </div>
    `;

    box.appendChild(row);
  });
}

document.getElementById('search').addEventListener('input', () => {
  renderProducts(getCurrentFilteredProducts());
});

document.getElementById('cartButton').onclick = () => {
  document.getElementById('cartPanel').classList.remove('hidden');
};

document.getElementById('closeCart').onclick = () => {
  document.getElementById('cartPanel').classList.add('hidden');
};

document.getElementById('sendWhatsapp').onclick = () => {
  if(Object.keys(cart).length === 0){
    alert("Cart is empty");
    return;
  }

  const customer = document.getElementById('customerName').value || '-';

  let msg = `New Rim Order%0A%0ACustomer: ${encodeURIComponent(customer)}%0A`;

  Object.entries(cart).forEach(([sku, qty], i) => {
    const p = products.find(x => x.sku === sku);

    if(!p) return;

    msg +=
      `%0A${i+1}. ${encodeURIComponent(p.description || '')}` +
      `%0AOrder Qty: ${qty}` +
      `%0APrice: ${encodeURIComponent(showPrice(p.price))}` +
      `%0AStatus: ${encodeURIComponent(p.status || '')}`;

    if(p.remark){
      msg += `%0ARemark: ${encodeURIComponent(p.remark)}`;
    }
  });

  window.open(`https://wa.me/${SALESMAN_PHONE}?text=${msg}`, '_blank');
};

let currentPhotoIndex = 0;
let currentPhotos = [];

function openPhotoViewer(sku){
  const p = products.find(x => x.sku === sku);

  if(!p) return;

  currentPhotos = [];

  if(p.frontImage){
    currentPhotos.push({
      title: "Front View",
      url: p.frontImage
    });
  }

  if(p.sideImage){
    currentPhotos.push({
      title: "Side View",
      url: p.sideImage
    });
  }

  if(currentPhotos.length === 0){
    alert("No photo available");
    return;
  }

  currentPhotoIndex = 0;
  showCurrentPhoto();

  document.getElementById("photoViewer").classList.remove("hidden");
}

function showCurrentPhoto(){
  document.getElementById("viewerImage").src = currentPhotos[currentPhotoIndex].url;
  document.getElementById("viewerTitle").textContent = currentPhotos[currentPhotoIndex].title;
}

function nextPhoto(){
  currentPhotoIndex++;

  if(currentPhotoIndex >= currentPhotos.length){
    currentPhotoIndex = 0;
  }

  showCurrentPhoto();
}

function prevPhoto(){
  currentPhotoIndex--;

  if(currentPhotoIndex < 0){
    currentPhotoIndex = currentPhotos.length - 1;
  }

  showCurrentPhoto();
}

function closePhotoViewer(){
  document.getElementById("photoViewer").classList.add("hidden");
}

loadProducts();