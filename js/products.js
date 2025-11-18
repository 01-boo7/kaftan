document.addEventListener('DOMContentLoaded', () => {
    if (Object.keys(translations).length > 0) {
        fetchAllProducts();
    } else {
        window.addEventListener('languageLoaded', fetchAllProducts);
    }
});

async function fetchAllProducts() {
    const container = document.getElementById('all-products');

    try {
        const response = await fetch('/api/products');
        const products = await response.json();

        container.innerHTML = '';

        products.forEach(product => {
            const productCard = `
                <div class="product-card">
                    <div class="product-image">
                        <a href="product.html?id=${product.id}">
                            <img src="${product.image}" alt="${product.name}">
                        </a>
                    </div>
                    <div class="product-info">
                        <div class="product-category">${product.category}</div>
                        <h3 class="product-title"><a href="product.html?id=${product.id}">${product.name}</a></h3>
                        <div class="product-price">${formatPrice(product.price)}</div>
                        <button onclick="orderNow(${product.id})" class="btn">${t('order_now')}</button>
                    </div>
                </div>
            `;
            container.innerHTML += productCard;
        });

    } catch (error) {
        console.error('Error fetching products:', error);
        container.innerHTML = `<p>${t('product_not_found')}</p>`;
    }
}
