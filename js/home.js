document.addEventListener('DOMContentLoaded', () => {
    // Wait for language to be loaded before fetching products
    if (Object.keys(translations).length > 0) {
        fetchFeaturedProducts();
    } else {
        window.addEventListener('languageLoaded', fetchFeaturedProducts);
    }
});

async function fetchFeaturedProducts() {
    const container = document.getElementById('featured-products');

    try {
        const response = await fetch('/api/products');
        const products = await response.json();

        // Filter for featured products and take top 6
        const featured = products.filter(p => p.featured).slice(0, 6);

        container.innerHTML = '';

        featured.forEach(product => {
            // Get localized content
            const name = product[`name_${currentLang}`] || product.name_en || product.name;

            const productCard = `
                <div class="product-card">
                    <div class="product-image">
                        <a href="product.html?id=${product.id}">
                            <img src="${product.image}" alt="${name}">
                        </a>
                    </div>
                    <div class="product-info">
                        <div class="product-category">${product.category}</div>
                        <h3 class="product-title"><a href="product.html?id=${product.id}">${name}</a></h3>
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
