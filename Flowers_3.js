/* ============================================================
   Flowers_3.js — Tier 3 Full E-Commerce
   Cart · Checkout (3-step) · Payment · Filters · Animations
   ============================================================ */

// ===== State =====
let cart = [];

// ===== DOM References =====
const navbar         = document.getElementById('navbar');
const hamburger      = document.getElementById('hamburger');
const mobileMenu     = document.getElementById('mobileMenu');
const mobileMenuClose = document.getElementById('mobileMenuClose');
const cartBtn        = document.getElementById('cartBtn');
const mobileCartBtn  = document.getElementById('mobileCartBtn');
const cartDrawer     = document.getElementById('cartDrawer');
const cartOverlay    = document.getElementById('cartOverlay');
const cartClose      = document.getElementById('cartClose');
const cartCount      = document.getElementById('cartCount');
const mobileCartCount = document.getElementById('mobileCartCount');
const cartBody       = document.getElementById('cartBody');
const cartEmpty      = document.getElementById('cartEmpty');
const cartItems      = document.getElementById('cartItems');
const cartFooter     = document.getElementById('cartFooter');
const cartSubtotal   = document.getElementById('cartSubtotal');
const proceedCheckout = document.getElementById('proceedCheckout');
const continueShopping = document.getElementById('continueShopping');
const checkoutOverlay = document.getElementById('checkoutOverlay');
const checkoutClose  = document.getElementById('checkoutClose');
const toast          = document.getElementById('toast');
const contactForm    = document.getElementById('contactForm');

// ===== Navbar scroll =====
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
});

// ===== Smooth scrolling =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (mobileMenu) {
            mobileMenu.classList.remove('active');
            mobileMenu.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        }
    });
});

// ===== Hamburger menu =====
if (hamburger) {
    hamburger.addEventListener('click', () => {
        mobileMenu.classList.add('active');
        mobileMenu.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    });
}
if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', closeMobileMenu);
}
document.addEventListener('click', (e) => {
    if (mobileMenu && mobileMenu.classList.contains('active') &&
        !mobileMenu.contains(e.target) && e.target !== hamburger) {
        closeMobileMenu();
    }
});
function closeMobileMenu() {
    mobileMenu.classList.remove('active');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

// ===== Scroll fade-in animations =====
const fadeEls = document.querySelectorAll('.fade-in');
if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.12 }
    );
    fadeEls.forEach(el => observer.observe(el));
} else {
    fadeEls.forEach(el => el.classList.add('visible'));
}

// ===== CART FUNCTIONS =====

function openCart() {
    cartDrawer.classList.add('active');
    cartOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    cartDrawer.setAttribute('aria-hidden', 'false');
    if (mobileMenu.classList.contains('active')) closeMobileMenu();
}

function closeCart() {
    cartDrawer.classList.remove('active');
    cartOverlay.classList.remove('active');
    document.body.style.overflow = '';
    cartDrawer.setAttribute('aria-hidden', 'true');
}

if (cartBtn)    cartBtn.addEventListener('click', openCart);
if (mobileCartBtn) mobileCartBtn.addEventListener('click', () => { closeMobileMenu(); openCart(); });
if (cartClose)  cartClose.addEventListener('click', closeCart);
if (cartOverlay) cartOverlay.addEventListener('click', closeCart);
if (continueShopping) continueShopping.addEventListener('click', closeCart);

function addToCart(id, name, price, img) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id, name, price: parseFloat(price), img, qty: 1 });
    }
    updateCartUI();
    showToast(`"${name}" added to cart`);
    bumpCartIcon();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

function updateQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) removeFromCart(id);
    else updateCartUI();
}

function getTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getTotalQty() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateCartUI() {
    const qty = getTotalQty();
    const total = getTotal();

    // Update count badges
    [cartCount, mobileCartCount].forEach(el => {
        if (el) el.textContent = qty;
    });

    // Show/hide empty state
    const hasItems = cart.length > 0;
    cartEmpty.style.display = hasItems ? 'none' : 'flex';
    cartItems.style.display = hasItems ? 'flex' : 'none';
    cartFooter.style.display = hasItems ? 'block' : 'none';

    // Render items
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <img class="cart-item-img" src="${item.img}" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p class="cart-item-price">$${item.price} each</p>
                <div class="cart-item-qty">
                    <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
                    <span class="qty-num">${item.qty}</span>
                    <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
                </div>
            </div>
            <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove">×</button>
        </div>
    `).join('');

    // Bind qty buttons
    cartItems.querySelectorAll('.qty-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const delta = btn.dataset.action === 'inc' ? 1 : -1;
            updateQty(id, delta);
        });
    });

    // Bind remove buttons
    cartItems.querySelectorAll('.cart-item-remove').forEach(btn => {
        btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
    });

    // Update subtotal
    if (cartSubtotal) cartSubtotal.textContent = `$${total.toFixed(2)}`;
}

function bumpCartIcon() {
    if (!cartCount) return;
    cartCount.classList.add('bump');
    setTimeout(() => cartCount.classList.remove('bump'), 300);
}

// ===== Bind Add-to-Cart Buttons =====
document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-add-cart, .quick-add-btn');
    if (!btn) return;
    const { id, name, price, img } = btn.dataset;
    if (id && name && price) {
        addToCart(id, name, price, img);
        // Animate button briefly
        const originalText = btn.querySelector('svg') ? btn.innerHTML : btn.textContent;
        if (!btn.classList.contains('quick-add-btn')) {
            btn.style.color = 'var(--success)';
            setTimeout(() => { btn.style.color = ''; }, 800);
        }
    }
});

// ===== Toast =====
let toastTimer = null;
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
}

// ===== SHOP FILTER =====
const filterBtns = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        productCards.forEach(card => {
            if (filter === 'all' || card.dataset.category === filter) {
                card.removeAttribute('data-hidden');
                card.style.display = '';
            } else {
                card.setAttribute('data-hidden', 'true');
                card.style.display = 'none';
            }
        });
    });
});

// Filter from occasion clicks
document.querySelectorAll('.occasion-card').forEach(card => {
    card.addEventListener('click', () => {
        const filter = card.dataset.filter || 'all';
        // Smooth scroll to shop
        document.querySelector('#shop').scrollIntoView({ behavior: 'smooth' });
        // Apply filter after scroll
        setTimeout(() => {
            filterBtns.forEach(b => {
                if (b.dataset.filter === filter) b.click();
            });
        }, 600);
    });
});

// Filter from dropdown links
document.querySelectorAll('.dropdown-item').forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const filter = item.dataset.filter || 'all';
        document.querySelector('#shop').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
            filterBtns.forEach(b => {
                if (b.dataset.filter === filter) b.click();
            });
        }, 500);
    });
});

// ===== CHECKOUT =====

// Open checkout
if (proceedCheckout) {
    proceedCheckout.addEventListener('click', () => {
        if (cart.length === 0) return;
        closeCart();
        setTimeout(openCheckout, 300);
    });
}

function openCheckout() {
    checkoutOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    setCheckoutStep(1);
    // Set min delivery date to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const deliveryDate = document.getElementById('deliveryDate');
    if (deliveryDate) {
        deliveryDate.min = tomorrow.toISOString().split('T')[0];
        deliveryDate.value = tomorrow.toISOString().split('T')[0];
    }
}

function closeCheckout() {
    checkoutOverlay.classList.remove('active');
    document.body.style.overflow = '';
}

if (checkoutClose) checkoutClose.addEventListener('click', closeCheckout);
checkoutOverlay.addEventListener('click', (e) => {
    if (e.target === checkoutOverlay) closeCheckout();
});

// Step navigation
document.getElementById('toStep2').addEventListener('click', () => {
    if (validateStep1()) setCheckoutStep(2);
});

document.getElementById('backToStep1').addEventListener('click', () => setCheckoutStep(1));

document.getElementById('toStep3').addEventListener('click', () => {
    if (validateStep2()) {
        buildReview();
        setCheckoutStep(3);
    }
});

document.getElementById('backToStep2').addEventListener('click', () => setCheckoutStep(2));

document.getElementById('placeOrder').addEventListener('click', placeOrder);

if (document.getElementById('successClose')) {
    document.getElementById('successClose').addEventListener('click', () => {
        closeCheckout();
        cart = [];
        updateCartUI();
    });
}

function setCheckoutStep(n) {
    // Panels
    ['step1', 'step2', 'step3', 'stepSuccess'].forEach((id, idx) => {
        const panel = document.getElementById(id);
        if (panel) panel.classList.toggle('hidden', idx + 1 !== n);
    });

    // Step indicators
    document.querySelectorAll('.checkout-step').forEach(step => {
        const stepNum = parseInt(step.dataset.step);
        step.classList.remove('active', 'completed');
        if (stepNum === n) step.classList.add('active');
        else if (stepNum < n) step.classList.add('completed');
    });
}

// ===== Validation =====
function validateStep1() {
    const required = ['firstName', 'lastName', 'email', 'phone', 'address', 'city', 'zip', 'deliveryDate'];
    let valid = true;
    required.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (!el.value.trim()) {
            el.style.borderColor = 'var(--blush)';
            valid = false;
        } else {
            el.style.borderColor = '';
        }
    });
    if (!valid) showToast('Please fill in all required fields');
    return valid;
}

function validateStep2() {
    const required = ['cardName', 'cardNumber', 'cardExpiry', 'cardCvv', 'billingZip'];
    let valid = true;
    required.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (!el.value.trim()) {
            el.style.borderColor = 'var(--blush)';
            valid = false;
        } else {
            el.style.borderColor = '';
        }
    });
    if (!valid) showToast('Please complete your payment information');
    return valid;
}

// ===== Build Review Panel =====
function buildReview() {
    const reviewItems = document.getElementById('reviewItems');
    const reviewDelivery = document.getElementById('reviewDelivery');
    const reviewPayment  = document.getElementById('reviewPayment');
    const reviewSubtotal = document.getElementById('reviewSubtotal');
    const reviewDeliveryFee = document.getElementById('reviewDeliveryFee');
    const reviewTotal    = document.getElementById('reviewTotal');

    // Items
    reviewItems.innerHTML = cart.map(item => `
        <div class="review-item">
            <span class="review-item-name">${item.name} × ${item.qty}</span>
            <span class="review-item-price">$${(item.price * item.qty).toFixed(2)}</span>
        </div>
    `).join('');

    // Delivery
    const firstName = document.getElementById('firstName').value;
    const lastName  = document.getElementById('lastName').value;
    const address   = document.getElementById('address').value;
    const city      = document.getElementById('city').value;
    const zip       = document.getElementById('zip').value;
    const dateVal   = document.getElementById('deliveryDate').value;
    const timeRadio = document.querySelector('input[name="deliveryTime"]:checked');
    const timeLabel = timeRadio ? timeRadio.value : 'morning';
    const dateFormatted = dateVal ? new Date(dateVal + 'T12:00:00').toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric'
    }) : '';

    reviewDelivery.innerHTML = `
        ${firstName} ${lastName}<br>
        ${address}, ${city} ${zip}<br>
        ${dateFormatted}<br>
        ${timeLabel === 'sameday' ? 'Same-Day Rush' : timeLabel === 'morning' ? 'Morning (9am–12pm)' : 'Afternoon (12pm–5pm)'}
    `;

    // Payment
    const cardNum = document.getElementById('cardNumber').value.replace(/\s/g, '');
    const last4   = cardNum.slice(-4);
    const expiry  = document.getElementById('cardExpiry').value;
    reviewPayment.innerHTML = `Card ending in ${last4}<br>Exp: ${expiry}`;

    // Totals
    const subtotal   = getTotal();
    const rushFee    = timeLabel === 'sameday' ? 15 : 0;
    const deliveryFee = subtotal >= 150 ? 0 : 12;
    const total      = subtotal + deliveryFee + rushFee;

    reviewSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    reviewDeliveryFee.textContent = deliveryFee === 0
        ? 'Free'
        : `$${(deliveryFee + rushFee).toFixed(2)}${rushFee ? ' (incl. $15 rush)' : ''}`;
    reviewTotal.textContent = `$${total.toFixed(2)}`;
}

// ===== Place Order =====
function placeOrder() {
    const btn = document.getElementById('placeOrder');
    btn.textContent = 'Processing...';
    btn.disabled = true;

    // Simulate processing
    setTimeout(() => {
        const orderNum = Math.floor(100000 + Math.random() * 900000);
        document.getElementById('orderNumber').textContent = orderNum;
        document.getElementById('successEmail').textContent =
            document.getElementById('email').value || 'your email';
        setCheckoutStep(99); // success
        document.getElementById('stepSuccess').classList.remove('hidden');
        ['step1','step2','step3'].forEach(id => {
            const p = document.getElementById(id);
            if (p) p.classList.add('hidden');
        });
        btn.textContent = 'Place Order';
        btn.disabled = false;
    }, 1800);
}

// ===== Card Number Formatting =====
const cardNumberInput = document.getElementById('cardNumber');
if (cardNumberInput) {
    cardNumberInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '').substring(0, 16);
        val = val.replace(/(.{4})/g, '$1 ').trim();
        e.target.value = val;
    });
}

const cardExpiryInput = document.getElementById('cardExpiry');
if (cardExpiryInput) {
    cardExpiryInput.addEventListener('input', (e) => {
        let val = e.target.value.replace(/\D/g, '').substring(0, 4);
        if (val.length >= 2) val = val.substring(0, 2) + ' / ' + val.substring(2);
        e.target.value = val;
    });
}

// ===== Contact Form =====
if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const btn = this.querySelector('.form-submit');
        const original = btn.textContent;
        btn.textContent = 'Message Sent ✓';
        btn.style.background = 'var(--sage)';
        btn.disabled = true;
        setTimeout(() => {
            btn.textContent = original;
            btn.style.background = '';
            btn.disabled = false;
            this.reset();
        }, 3500);
    });
}

// ===== Newsletter =====
document.querySelector('.newsletter-btn')?.addEventListener('click', () => {
    const input = document.querySelector('.footer-newsletter input');
    if (input && input.value.trim()) {
        showToast('You\'ve been subscribed — thank you!');
        input.value = '';
    } else {
        showToast('Please enter your email address');
    }
});

// ===== Initialize cart UI =====
updateCartUI();
