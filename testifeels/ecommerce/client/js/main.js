let currentUser = null;
let cart = [];
let selectedPaymentMethod = null;

// Utility Functions
function showAlert(containerId, message, type) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => {
        container.innerHTML = '';
    }, 5000);
}

// Page Navigation
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    if (pageId === 'account' && !currentUser) {
        showAlert('loginAlert', 'Please login to access your account.', 'error');
        showPage('login');
        return;
    }

    if (pageId === 'payment' && cart.length === 0) {
        showAlert('loginAlert', 'Your cart is empty!', 'error');
        showPage('cart');
        return;
    }

    const pageElement = document.getElementById(pageId + 'Page');
    if (pageElement) {
        pageElement.classList.add('active');
    }

    if (pageId === 'account' && currentUser) {
        loadAccountData();
    }

    if (pageId === 'payment') {
        loadOrderSummary();
    }
}

function showLoggedInState() {
    document.getElementById('userWelcome').classList.remove('hidden');
    document.getElementById('userName').textContent = currentUser.name || currentUser.email;
    document.getElementById('loginBtn').classList.add('hidden');
    document.getElementById('signupBtn').classList.add('hidden');
    document.getElementById('accountBtn').classList.remove('hidden');
    document.getElementById('logoutBtn').classList.remove('hidden');
}

function showLoggedOutState() {
    document.getElementById('userWelcome').classList.add('hidden');
    document.getElementById('loginBtn').classList.remove('hidden');
    document.getElementById('signupBtn').classList.remove('hidden');
    document.getElementById('accountBtn').classList.add('hidden');
    document.getElementById('logoutBtn').classList.add('hidden');
}

// Product Loading from API
async function loadProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '<p style="text-align: center;">Loading products...</p>';
    try {
        const response = await fetch('/api/products');
        const products = await response.json();
        grid.innerHTML = products.map(product => `
            <div class="product-card">
                <div class="product-image">
                    <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover; border-radius: 15px 15px 0 0;">
                </div>
                <div class="product-info">
                    <div class="product-title">${product.name}</div>
                    <div class="product-price">$${product.price.toFixed(2)}</div>
                    <p style="font-size: 14px; color: #666; margin-bottom: 10px;">${product.description}</p>
                    <button class="btn btn-primary" onclick="addToCart('${product.id}')">Add to Cart</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        grid.innerHTML = `<p style="text-align: center; color: red;">Failed to load products. Please try again.</p>`;
        console.error('Error fetching products:', error);
    }
}

// Cart Functions
function addToCart(productId) {
    // This logic is simplified; in a real app, you would fetch product details by ID
    const product = { id: productId, name: 'Product Name', price: 0 }; // Placeholder
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCartDisplay();
    showAlert('loginAlert', `${product.name} added to cart!`, 'success');
}

function updateCartDisplay() {
    const cartCount = document.getElementById('cartCount');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    if (cart.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center; color: #666;">Your cart is empty</p>';
        cartTotal.innerHTML = '';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div>
                <div style="font-weight: bold;">${item.name}</div>
                <div style="color: #667eea;">$${item.price.toFixed(2)}</div>
            </div>
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                <span>${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                <button class="btn btn-secondary" onclick="removeFromCart('${item.id}')" style="margin-left: 10px;">Remove</button>
            </div>
        </div>
    `).join('');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const shipping = subtotal > 100 ? 0 : 10;
    const total = subtotal + tax + shipping;

    cartTotal.innerHTML = `
        <div class="total-row">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div class="total-row">
            <span>Tax (10%):</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div class="total-row">
            <span>Shipping:</span>
            <span>$${shipping.toFixed(2)}</span>
        </div>
        <div class="total-row final">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartDisplay();
        }
    }
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartDisplay();
}

// Account Management (Now fetching from API)
async function loadAccountData() {
    const userInfo = document.getElementById('userInfo');
    const orderHistory = document.getElementById('orderHistory');
    userInfo.innerHTML = '<p>Loading profile...</p>';
    orderHistory.innerHTML = '<p>Loading order history...</p>';
    try {
        const userResponse = await fetch(`/api/user/${currentUser.uid}`);
        const user = await userResponse.json();
        userInfo.innerHTML = `
            <h3>Profile Information</h3>
            <p><strong>Name:</strong> ${user.name}</p>
            <p><strong>Email:</strong> ${user.email}</p>
            <p><strong>Phone:</strong> ${user.phone}</p>
            <p><strong>Address:</strong> ${user.address || 'Not provided'}</p>
        `;
        document.getElementById('updateName').value = user.name;
        document.getElementById('updatePhone').value = user.phone;
        document.getElementById('updateAddress').value = user.address || '';

        const ordersResponse = await fetch(`/api/orders/${currentUser.uid}`);
        const orders = await ordersResponse.json();
        if (orders.length === 0) {
            orderHistory.innerHTML = '<p>No orders yet.</p>';
            return;
        }
        orderHistory.innerHTML = orders.map(order => `
            <div class="user-info" style="margin-bottom: 15px;">
                <h4>Order #${order.razorpayOrderId}</h4>
                <p><strong>Date:</strong> ${new Date(order.date).toLocaleDateString()}</p>
                <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
                <p><strong>Status:</strong> ${order.paymentStatus}</p>
            </div>
        `).join('');
    } catch (error) {
        userInfo.innerHTML = `<p style="color:red;">Error fetching user data.</p>`;
        orderHistory.innerHTML = `<p style="color:red;">Error fetching order history.</p>`;
        console.error('Failed to load account data:', error);
    }
}

// Payment Functions (updated to be called from the main script)
function loadOrderSummary() {
    const orderSummary = document.getElementById('orderSummary');
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const shipping = subtotal > 100 ? 0 : 10;
    const total = subtotal + tax + shipping;

    orderSummary.innerHTML = `
        <h3>Order Summary</h3>
        ${cart.map(item => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span>${item.name} x ${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('')}
        <hr>
        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
            <span>Subtotal:</span>
            <span>$${subtotal.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
            <span>Tax:</span>
            <span>$${tax.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
            <span>Shipping:</span>
            <span>$${shipping.toFixed(2)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 18px;">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;
}

function selectPaymentMethod(method) {
    selectedPaymentMethod = method;
    document.querySelectorAll('.payment-method').forEach(el => {
        el.classList.remove('selected');
    });
    // This looks for the closest parent with the class 'payment-method'
    event.target.closest('.payment-method').classList.add('selected');

    document.getElementById('cardPayment').classList.toggle('hidden', method !== 'card');
}


// Event listeners for page buttons
document.getElementById('homeBtn').addEventListener('click', () => showPage('home'));
document.getElementById('loginBtn').addEventListener('click', () => showPage('login'));
document.getElementById('signupBtn').addEventListener('click', () => showPage('signup'));
document.getElementById('accountBtn').addEventListener('click', () => showPage('account'));
document.getElementById('cartBtn').addEventListener('click', () => showPage('cart'));
document.getElementById('logoutBtn').addEventListener('click', logout);
document.getElementById('checkoutBtn').addEventListener('click', () => showPage('payment'));
document.querySelector('#paymentPage .btn-primary').addEventListener('click', processRazorpayPayment);


// Initialize the app when the DOM content is loaded
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    updateCartDisplay();
    // Auth state is handled in auth.js, which will call showLoggedInState()
});
