/* ========================================
   GUCCI ANTIGRAVITY — Main JavaScript
   ======================================== */

// ── CART STATE ──
let cart = JSON.parse(localStorage.getItem('ga-cart')) || [];

// ── DOM READY ──
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initCart();
  initScrollReveal();
  initProductGallery();
  initChatbot();
  updateCartUI();
});

/* ========================================
   NAVBAR
   ======================================== */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  // Sticky scroll
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Hamburger toggle
  if (hamburger) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
    });

    // Close on link click
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
      });
    });
  }
}

/* ========================================
   CART SYSTEM
   ======================================== */
function initCart() {
  const cartBtn = document.getElementById('cartBtn');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');
  const cartDrawer = document.getElementById('cartDrawer');

  if (cartBtn) {
    cartBtn.addEventListener('click', () => {
      cartDrawer.classList.add('open');
      cartOverlay.classList.add('open');
    });
  }

  if (cartClose) {
    cartClose.addEventListener('click', closeCart);
  }

  if (cartOverlay) {
    cartOverlay.addEventListener('click', closeCart);
  }
}

function closeCart() {
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  if (cartDrawer) cartDrawer.classList.remove('open');
  if (cartOverlay) cartOverlay.classList.remove('open');
}

function addToCart(btn) {
  const card = btn.closest('.product-card');
  if (!card) return;

  const item = {
    id: Date.now(),
    name: card.dataset.name,
    price: parseInt(card.dataset.price),
    img: card.dataset.img
  };

  cart.push(item);
  saveCart();
  updateCartUI();
  showToast(`${item.name} added to cart`);
}

function addToCartDetail() {
  const actionsDiv = document.querySelector('.product-actions');
  if (!actionsDiv) return;

  const selectedSize = document.querySelector('.size-option.active');
  const item = {
    id: Date.now(),
    name: actionsDiv.dataset.name,
    price: parseInt(actionsDiv.dataset.price),
    img: actionsDiv.dataset.img,
    size: selectedSize ? selectedSize.textContent : 'M'
  };

  cart.push(item);
  saveCart();
  updateCartUI();
  showToast(`${item.name} (${item.size}) added to cart`);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('ga-cart', JSON.stringify(cart));
}

function updateCartUI() {
  // Update count badge
  const countEl = document.getElementById('cartCount');
  if (countEl) countEl.textContent = cart.length;

  // Update cart items
  const cartItemsEl = document.getElementById('cartItems');
  const cartEmptyEl = document.getElementById('cartEmpty');
  const cartTotalEl = document.getElementById('cartTotal');

  if (!cartItemsEl) return;

  // Clear existing items (but keep empty placeholder)
  cartItemsEl.querySelectorAll('.cart-item').forEach(el => el.remove());

  if (cart.length === 0) {
    if (cartEmptyEl) cartEmptyEl.style.display = 'block';
  } else {
    if (cartEmptyEl) cartEmptyEl.style.display = 'none';

    cart.forEach(item => {
      const cartItemEl = document.createElement('div');
      cartItemEl.className = 'cart-item';
      cartItemEl.innerHTML = `
        <img src="${item.img}" alt="${item.name}">
        <div class="cart-item-details">
          <h4>${item.name}</h4>
          <span class="cart-item-price">$${item.price.toLocaleString()}${item.size ? ' · ' + item.size : ''}</span>
        </div>
        <span class="cart-item-remove" onclick="removeFromCart(${item.id})">✕</span>
      `;
      cartItemsEl.appendChild(cartItemEl);
    });
  }

  // Total
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  if (cartTotalEl) cartTotalEl.textContent = `$${total.toLocaleString()}`;
}

/* ========================================
   TOAST NOTIFICATION
   ======================================== */
function showToast(msg) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  if (!toast) return;

  toastMsg.textContent = msg;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

/* ========================================
   SIZE SELECTOR
   ======================================== */
function selectSize(btn) {
  document.querySelectorAll('.size-option').forEach(el => el.classList.remove('active'));
  btn.classList.add('active');
}

/* ========================================
   PRODUCT IMAGE ZOOM
   ======================================== */
function initProductGallery() {
  const gallery = document.getElementById('productGallery');
  if (!gallery) return;

  const img = gallery.querySelector('img');

  gallery.addEventListener('mousemove', (e) => {
    const rect = gallery.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    img.style.transformOrigin = `${x}% ${y}%`;
    img.style.transform = 'scale(1.6)';
  });

  gallery.addEventListener('mouseleave', () => {
    img.style.transformOrigin = 'center center';
    img.style.transform = 'scale(1)';
  });
}

/* ========================================
   SCROLL REVEAL (IntersectionObserver)
   ======================================== */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    reveals.forEach(el => observer.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }
}

/* ========================================
   SHOP: FILTER & SORT
   ======================================== */
function filterProducts(category, btn) {
  // Update tabs
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  if (btn) btn.classList.add('active');

  // Filter cards
  const cards = document.querySelectorAll('.product-card');
  cards.forEach(card => {
    if (category === 'all' || card.dataset.category === category) {
      card.style.display = '';
      // Re-trigger reveal animation
      card.classList.remove('visible');
      setTimeout(() => card.classList.add('visible'), 50);
    } else {
      card.style.display = 'none';
    }
  });
}

function sortProducts(sortBy) {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll('.product-card'));

  cards.sort((a, b) => {
    switch (sortBy) {
      case 'price-low':
        return parseInt(a.dataset.price) - parseInt(b.dataset.price);
      case 'price-high':
        return parseInt(b.dataset.price) - parseInt(a.dataset.price);
      case 'name':
        return a.dataset.name.localeCompare(b.dataset.name);
      default:
        return 0;
    }
  });

  cards.forEach(card => grid.appendChild(card));
}

/* ========================================
   CONTACT FORM VALIDATION
   ======================================== */
function handleContactSubmit(e) {
  e.preventDefault();
  let valid = true;

  const name = document.getElementById('contactName');
  const email = document.getElementById('contactEmail');
  const message = document.getElementById('contactMessage');

  // Reset errors
  ['nameGroup', 'emailGroup', 'messageGroup'].forEach(id => {
    document.getElementById(id).classList.remove('error');
  });

  // Validate name
  if (!name.value.trim()) {
    document.getElementById('nameGroup').classList.add('error');
    valid = false;
  }

  // Validate email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.value.trim())) {
    document.getElementById('emailGroup').classList.add('error');
    valid = false;
  }

  // Validate message
  if (!message.value.trim()) {
    document.getElementById('messageGroup').classList.add('error');
    valid = false;
  }

  if (valid) {
    // Show success
    document.getElementById('contactForm').style.display = 'none';
    document.getElementById('formSuccess').style.display = 'block';
    showToast('Message sent successfully!');
  }
}

/* ========================================
   CHATBOT
   ======================================== */
const chatResponses = {
  shipping: "We offer free worldwide shipping on all orders over $500. Standard delivery takes 3-5 business days, and express shipping (1-2 days) is available for an additional $25. All orders are carefully packaged in our signature anti-gravity boxes. 📦",
  return: "We accept returns within 30 days of delivery. Items must be unworn with original tags. Free return shipping is provided for all full-price items. Refunds are processed within 5-7 business days. ✨",
  size: "Our sizing follows Italian standards. We recommend sizing up if you're between sizes. You can find our detailed size chart in each product page. Our most popular fit is 'Weightless' — designed to drape effortlessly. Need help? Just tell us your measurements! 📏",
  collection: "Our current collections include:\n\n✦ **Nebula** — Outerwear with metallic accents\n✦ **Zero-G** — Lightweight footwear\n✦ **Orbit** — Statement accessories\n✦ **Stellar** — Evening & special occasion\n\nAll pieces feature our signature AeroWeave™ technology. Browse them at our Shop page! 🚀",
  price: "Our pieces range from $890 for accessories to $5,600+ for limited edition items. We believe in accessible luxury — join our newsletter for early access to seasonal sales and exclusive member pricing. 💎",
  material: "We use our proprietary AeroWeave™ fabric, along with sustainable leather alternatives, recycled metallic fibers, and bio-luminescent threads for our glow accents. All materials are ethically sourced and cruelty-free. 🌿",
  hello: "Hello! 👋 Welcome to Gucci Antigravity. I'm here to help you with anything — from sizing advice to shipping details. What would you like to know?",
  hi: "Hey there! ✨ Great to see you at Gucci Antigravity. How can I assist you today?",
  thanks: "You're welcome! If you need anything else, I'm always here. Happy shopping! ✨🚀",
  help: "I can help you with:\n\n🚚 **Shipping** — Delivery times & costs\n↩️ **Returns** — Return policy\n📏 **Size Guide** — Finding your fit\n👗 **Collections** — What's available\n💎 **Pricing** — Price ranges\n🧵 **Materials** — What we use\n\nJust ask about any of these topics!",
  store: "Our flagship stores are located in:\n\n📍 Milan — Via Monte Napoleone 8\n📍 Tokyo — Ginza District\n📍 New York — SoHo\n📍 Dubai — Dubai Mall\n\nAll stores feature our immersive zero-gravity showrooms. 🏪",
  default: "Thank you for your question! While I might not have the exact answer, I'd recommend:\n\n• Browse our **Shop** for our full catalog\n• Visit our **Contact** page to reach our team directly\n• Check our **About** page for brand info\n\nIs there anything specific about shipping, returns, sizing, or our collections I can help with? 🚀"
};

function initChatbot() {
  const toggle = document.getElementById('chatbotToggle');
  const panel = document.getElementById('chatbotPanel');

  if (toggle && panel) {
    toggle.addEventListener('click', () => {
      panel.classList.toggle('open');
    });
  }
}

function getChatResponse(msg) {
  const lower = msg.toLowerCase();

  if (lower.includes('ship') || lower.includes('deliver') || lower.includes('track')) {
    return chatResponses.shipping;
  }
  if (lower.includes('return') || lower.includes('refund') || lower.includes('exchange')) {
    return chatResponses.return;
  }
  if (lower.includes('size') || lower.includes('fit') || lower.includes('measurement')) {
    return chatResponses.size;
  }
  if (lower.includes('collection') || lower.includes('catalog') || lower.includes('line') || lower.includes('range')) {
    return chatResponses.collection;
  }
  if (lower.includes('price') || lower.includes('cost') || lower.includes('expensive') || lower.includes('afford')) {
    return chatResponses.price;
  }
  if (lower.includes('material') || lower.includes('fabric') || lower.includes('made of') || lower.includes('sustainable')) {
    return chatResponses.material;
  }
  if (lower.includes('hello') || lower.includes('hey') || lower.includes('good morning') || lower.includes('good evening')) {
    return chatResponses.hello;
  }
  if (lower === 'hi' || lower === 'yo' || lower === 'sup') {
    return chatResponses.hi;
  }
  if (lower.includes('thank') || lower.includes('thanks') || lower.includes('thx')) {
    return chatResponses.thanks;
  }
  if (lower.includes('help') || lower.includes('what can you') || lower.includes('support')) {
    return chatResponses.help;
  }
  if (lower.includes('store') || lower.includes('location') || lower.includes('visit') || lower.includes('address')) {
    return chatResponses.store;
  }

  return chatResponses.default;
}

function addChatMessage(content, type) {
  const messagesEl = document.getElementById('chatMessages');
  if (!messagesEl) return;

  const msgEl = document.createElement('div');
  msgEl.className = `chat-msg ${type}`;
  msgEl.textContent = content;
  messagesEl.appendChild(msgEl);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function sendChat() {
  const input = document.getElementById('chatInput');
  if (!input) return;

  const msg = input.value.trim();
  if (!msg) return;

  // Add user message
  addChatMessage(msg, 'user');
  input.value = '';

  // Hide suggestions after first message
  const suggestions = document.getElementById('chatSuggestions');
  if (suggestions) suggestions.style.display = 'none';

  // Bot response (with typing delay)
  setTimeout(() => {
    const response = getChatResponse(msg);
    addChatMessage(response, 'bot');
  }, 600 + Math.random() * 400);
}

function sendSuggestion(text) {
  const input = document.getElementById('chatInput');
  if (input) {
    input.value = text;
    sendChat();
  }
}
