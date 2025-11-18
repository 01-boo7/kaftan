document.addEventListener('DOMContentLoaded', () => {
    // Add logout button to sidebar if not present
    addLogoutButton();

    loadProducts();
    loadOrders();
    setupTabs();
    setupModal();
});

function addLogoutButton() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && !document.getElementById('logout-btn')) {
        const logoutBtn = document.createElement('button');
        logoutBtn.id = 'logout-btn';
        logoutBtn.className = 'nav-item';
        logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> تسجيل الخروج';
        logoutBtn.style.marginTop = 'auto';
        logoutBtn.style.color = '#e74c3c';
        logoutBtn.onclick = logout;
        sidebar.appendChild(logoutBtn);
    }
}

async function logout() {
    try {
        await fetch('/api/logout', { method: 'POST' });
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Logout failed', error);
        window.location.href = 'login.html';
    }
}

// --- Tabs Logic ---
function setupTabs() {
    const tabs = document.querySelectorAll('.nav-item[data-tab]');
    tabs.forEach(tab => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            // Remove active class from all tabs and contents
            document.querySelectorAll('.nav-item').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

            // Add active class to clicked tab
            tab.classList.add('active');
            const targetId = tab.getAttribute('data-tab') + '-section';
            document.getElementById(targetId).classList.add('active');
        });
    });
}

// --- Products Logic ---
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        const products = await response.json();
        const tbody = document.getElementById('products-table-body');
        tbody.innerHTML = '';

        products.forEach(product => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${product.id}</td>
                <td><img src="${product.image}" alt="${product.name}"></td>
                <td>${product.name_en || product.name}</td>
                <td>${product.category}</td>
                <td>${product.price} DZD</td>
                <td>
                    <button class="action-btn edit-btn" onclick="editProduct(${product.id})"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete-btn" onclick="deleteProduct(${product.id})"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await fetch(`/api/products/${id}`, {
            method: 'DELETE'
        });

        if (response.status === 401) {
            window.location.href = 'login.html';
            return;
        }

        if (response.ok) {
            showToast('Product deleted successfully');
            loadProducts();
        } else {
            showToast('Failed to delete product');
        }
    } catch (error) {
        console.error('Error deleting product:', error);
    }
}

// --- Add/Edit Product Modal ---
const modal = document.getElementById('product-modal');
const form = document.getElementById('product-form');
let isEditing = false;

function setupModal() {
    form.addEventListener('submit', handleFormSubmit);
}

function openAddProductModal() {
    isEditing = false;
    document.getElementById('modal-title').textContent = 'Add New Product';
    form.reset();
    document.getElementById('product-id').value = '';
    modal.style.display = 'flex';
}

function closeProductModal() {
    modal.style.display = 'none';
}

async function editProduct(id) {
    try {
        const response = await fetch('/api/products');
        const products = await response.json();
        const product = products.find(p => p.id === id);

        if (product) {
            isEditing = true;
            document.getElementById('modal-title').textContent = 'Edit Product';
            document.getElementById('product-id').value = product.id;

            document.getElementById('name-en').value = product.name_en || product.name || '';
            document.getElementById('name-fr').value = product.name_fr || '';
            document.getElementById('name-ar').value = product.name_ar || '';

            document.getElementById('category').value = product.category;
            document.getElementById('price').value = product.price;
            document.getElementById('image-url').value = product.image;
            document.getElementById('desc-en').value = product.description_en || product.description || '';
            document.getElementById('featured').checked = product.featured || false;

            modal.style.display = 'flex';
        }
    } catch (error) {
        console.error('Error fetching product details:', error);
    }
}

async function handleFormSubmit(e) {
    e.preventDefault();

    const productData = {
        name: document.getElementById('name-en').value, // Default name
        name_en: document.getElementById('name-en').value,
        name_fr: document.getElementById('name-fr').value,
        name_ar: document.getElementById('name-ar').value,
        category: document.getElementById('category').value,
        price: parseInt(document.getElementById('price').value),
        image: document.getElementById('image-url').value,
        description: document.getElementById('desc-en').value,
        description_en: document.getElementById('desc-en').value,
        featured: document.getElementById('featured').checked
    };

    const id = document.getElementById('product-id').value;
    const url = isEditing ? `/api/products/${id}` : '/api/products';
    const method = isEditing ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(productData)
        });

        if (response.status === 401) {
            window.location.href = 'login.html';
            return;
        }

        if (response.ok) {
            showToast(isEditing ? 'Product updated!' : 'Product added!');
            closeProductModal();
            loadProducts();
        } else {
            showToast('Operation failed');
        }
    } catch (error) {
        console.error('Error saving product:', error);
    }
}

// --- Orders Logic ---
async function loadOrders() {
    try {
        const response = await fetch('/api/orders');

        if (response.status === 401) {
            window.location.href = 'login.html';
            return;
        }

        const orders = await response.json();
        const tbody = document.getElementById('orders-table-body');
        tbody.innerHTML = '';

        // Sort by newest first
        orders.reverse().forEach(order => {
            const tr = document.createElement('tr');
            const statusColor = order.status === 'Completed' ? 'green' : 'orange';

            tr.innerHTML = `
                <td>#${order.id}</td>
                <td>${new Date(order.timestamp || order.createdAt).toLocaleDateString()}</td>
                <td>
                    <strong>${order.customer.name}</strong><br>
                    ${order.customer.phone}<br>
                    ${order.customer.wilaya}
                </td>
                <td>${order.product.id} (Qty: ${order.product.quantity})</td>
                <td>-</td>
                <td style="color: ${statusColor}; font-weight: bold;">${order.status}</td>
                <td>
                    ${order.status !== 'Completed' ?
                    `<button class="action-btn complete-btn" onclick="markOrderCompleted(${order.id})"><i class="fas fa-check"></i> Complete</button>`
                    : '<i class="fas fa-check-circle" style="color: green;"></i> Done'}
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

async function markOrderCompleted(id) {
    try {
        const response = await fetch(`/api/orders/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'Completed' })
        });

        if (response.status === 401) {
            window.location.href = 'login.html';
            return;
        }

        if (response.ok) {
            showToast('Order marked as completed');
            loadOrders();
        }
    } catch (error) {
        console.error('Error updating order:', error);
    }
}

// --- Utilities ---
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast show';
    setTimeout(() => { toast.className = toast.className.replace('show', ''); }, 3000);
}

// Close modal when clicking outside
window.onclick = function (event) {
    if (event.target == modal) {
        closeProductModal();
    }
}
