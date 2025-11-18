document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));

    if (productId) {
        if (Object.keys(translations).length > 0) {
            fetchProductDetails(productId);
        } else {
            window.addEventListener('languageLoaded', () => fetchProductDetails(productId));
        }
    } else {
        document.getElementById('product-detail-container').innerHTML = `<p>${t('product_not_found')}</p>`;
    }
});

async function fetchProductDetails(id) {
    const container = document.getElementById('product-detail-container');

    try {
        const response = await fetch('/api/products');
        const products = await response.json();

        const product = products.find(p => p.id === id);

        if (!product) {
            container.innerHTML = `<p>${t('product_not_found')}</p>`;
            return;
        }

        document.title = `${product.name} | Kaftan Elégance`;

        const detailHTML = `
            <div class="product-detail">
                <div class="detail-image">
                    <img src="${product.image}" alt="${product.name}">
                </div>
                <div class="detail-info">
                    <div class="product-category" style="font-size: 1rem; margin-bottom: 1rem;">${product.category}</div>
                    <h1>${product.name}</h1>
                    <div class="detail-price">${formatPrice(product.price)}</div>
                    <div class="detail-description">
                        <p>${product.description}</p>
                    </div>
                    
                    <div class="quantity-selector">
                        <label for="quantity">${t('quantity')}:</label>
                        <input type="number" id="quantity" value="1" min="1" max="10">
                    </div>
                    
                    <button onclick="orderNowWithQuantity(${product.id})" class="btn">${t('order_now')}</button>
                    
                    <div style="margin-top: 2rem; font-size: 0.9rem; color: var(--light-text);">
                        <p><i class="fas fa-check-circle" style="color: green;"></i> ${t('in_stock')}</p>
                        <p><i class="fas fa-truck" style="color: var(--primary-color);"></i> ${t('delivery_time')}</p>
                    </div>
                </div>
            </div>
        `;

        container.innerHTML = detailHTML;

    } catch (error) {
        console.error('Error fetching product details:', error);
        container.innerHTML = `<p>${t('product_not_found')}</p>`;
    }
}

function orderNowWithQuantity(id) {
    const quantity = document.getElementById('quantity').value;
    localStorage.setItem('selectedProductId', id);
    localStorage.setItem('selectedProductQuantity', quantity);
    window.location.href = 'order.html';
}
