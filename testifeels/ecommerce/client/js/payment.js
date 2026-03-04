async function processPayment() {
    if (!currentUser) {
        showAlert('loginAlert', 'Please login to complete your purchase!', 'error');
        showPage('login');
        return;
    }

    if (!selectedPaymentMethod) {
        showAlert('loginAlert', 'Please select a payment method!', 'error');
        return;
    }

    if (selectedPaymentMethod === 'card') {
        const cardNumber = document.getElementById('cardNumber').value;
        const expiryDate = document.getElementById('expiryDate').value;
        const cvv = document.getElementById('cvv').value;
        const cardName = document.getElementById('cardName').value;
        
        if (!cardNumber || !expiryDate || !cvv || !cardName) {
            showAlert('loginAlert', 'Please fill in all card details!', 'error');
            return;
        }
    }
    
    // Calculate the total amount
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.1;
    const shipping = subtotal > 100 ? 0 : 10;
    const total = (subtotal + tax + shipping).toFixed(2);
    
    try {
        // Call your backend to create a Razorpay order
        const orderResponse = await fetch('/api/payment/create-order', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount: total, currency: "INR" })
        });
    
        const order = await orderResponse.json();

        // Configure and open the Razorpay checkout popup
        const options = {
            key: order.key, // Your Razorpay Key ID from the backend
            amount: order.amount, // Amount in paisa
            currency: order.currency,
            order_id: order.id,
            name: "ShopZone",
            description: "E-commerce Purchase",
            handler: function (response) {
                // This function is called on successful payment
                saveOrderToDB(response, order.id, total);
            },
            prefill: {
                name: currentUser.name,
                email: currentUser.email,
            },
            theme: {
                "color": "#667eea"
            }
        };

        const rzp = new Razorpay(options);
        rzp.open();

    } catch (error) {
        console.error('Payment process failed:', error);
        showAlert('loginAlert', 'Payment failed. Please try again.', 'error');
    }
}

// Function to save the order to the database after successful payment
function saveOrderToDB(paymentResponse, razorpayOrderId, total) {
    const orderData = {
        userId: currentUser.uid,
        items: cart,
        total: total,
        paymentStatus: 'Paid',
        paymentDetails: paymentResponse,
        razorpayOrderId: razorpayOrderId,
    };
    
    fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
    })
    .then(() => {
        cart = []; // Clear the local cart
        updateCartDisplay();
        showAlert('loginAlert', 'Payment successful! Your order has been placed.', 'success');
        setTimeout(() => showPage('account'), 2000);
    })
    .catch(error => {
        console.error('Error saving order:', error);
        showAlert('loginAlert', 'Order placed, but there was an issue saving it. Please contact support.', 'error');
    });
}
