document.addEventListener('DOMContentLoaded', () => {
    if (Object.keys(translations).length > 0) {
        loadOrderSummary();
    } else {
        window.addEventListener('languageLoaded', loadOrderSummary);
    }

    const form = document.getElementById('order-form');
    form.addEventListener('submit', handleOrderSubmit);
});

async function loadOrderSummary() {
    const productId = localStorage.getItem('selectedProductId');
    const quantity = localStorage.getItem('selectedProductQuantity') || 1;
    const summaryContent = document.getElementById('summary-content');

    if (!productId) {
        summaryContent.innerHTML = `<p>${t('product_not_found')} <a href="products.html">${t('shop_collection')}</a></p>`;
        return;
    }

    try {
        // Fetch from API instead of local file
        const response = await fetch('/api/products');
        const products = await response.json();
        const product = products.find(p => p.id === parseInt(productId));

        if (product) {
            const total = product.price * quantity;

            summaryContent.innerHTML = `
                <div class="summary-item">
                    <span>${t('product_label')}:</span>
                    <span>${product.name}</span>
                </div>
                <div class="summary-item">
                    <span>${t('price')}:</span>
                    <span>${formatPrice(product.price)}</span>
                </div>
                <div class="summary-item">
                    <span>${t('quantity')}:</span>
                    <span>${quantity}</span>
                </div>
                <div class="total-price">
                    <div class="summary-item">
                        <span>${t('total')}:</span>
                        <span>${formatPrice(total)}</span>
                    </div>
                </div>
            `;
        } else {
            summaryContent.innerHTML = `<p>${t('product_not_found')}</p>`;
        }
    } catch (error) {
        console.error('Error loading order summary:', error);
        summaryContent.innerHTML = `<p>${t('product_not_found')}</p>`;
    }
}

async function handleOrderSubmit(e) {
    e.preventDefault();

    const productId = localStorage.getItem('selectedProductId');
    const quantity = localStorage.getItem('selectedProductQuantity') || 1;

    if (!productId) {
        alert(t('product_not_found'));
        return;
    }

    const orderData = {
        product: {
            id: parseInt(productId),
            quantity: parseInt(quantity)
        },
        customer: {
            name: document.getElementById('fullname').value,
            phone: document.getElementById('phone').value,
            wilaya: document.getElementById('wilaya').value,
            address: document.getElementById('address').value
        }
    };

    try {
        const response = await fetch('/api/order', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            const result = await response.json();

            // Show success message
            document.getElementById('order-form').style.display = 'none';
            document.getElementById('order-summary-container').style.display = 'none';
            document.getElementById('success-message').style.display = 'block';

            // Clear selection
            localStorage.removeItem('selectedProductId');
            localStorage.removeItem('selectedProductQuantity');
        } else {
            alert('Failed to submit order. Please try again.');
        }
    } catch (error) {
        console.error('Error submitting order:', error);
        alert('An error occurred. Please check your connection and try again.');
    }
}
