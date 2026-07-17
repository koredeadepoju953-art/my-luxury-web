// Enny's Luxury - Main Frontend JS & Local Data Layer

document.addEventListener('DOMContentLoaded', () => {
    const CART_KEY = 'ennys_luxury_cart';
    const PRODUCTS_KEY = 'products';

    // 1. DEFAULT SEED PRODUCTS
    const DEFAULT_PRODUCTS = [
        {
            id: 'p1',
            name: 'Baggy Jeans',
            price: 15000,
            category: 'Trousers',
            image: 'images/baggy 1.JPG',
            description: 'Classic baggy jeans crafted with heavy-duty denim for style and comfort.'
        },
        {
            id: 'p2',
            name: "Men's Luxury Shirts",
            price: 25000,
            category: 'Outerwear',
            image: 'images/shirt.JPG',
            description: 'Premium tailored cotton shirt, perfect for casual elegance or formal attire.'
        },
        {
            id: 'p3',
            name: 'Signature Face Caps',
            price: 8500,
            category: 'Accessories',
            image: 'images/cap.JPG',
            description: 'Minimalist designer face cap with adjustable strap and embroidered detailing.'
        },
        {
            id: 'p4',
            name: "Men's Dress Shoes",
            price: 45000,
            category: 'Footwear',
            image: 'images/shoe.JPG',
            description: 'Handcrafted leather dress shoes featuring refined stitching and comfortable soles.'
        },
        {
            id: 'p5',
            name: 'Premium Leather Belts',
            price: 12000,
            category: 'Accessories',
            image: 'images/belts.JPG',
            description: 'Genuine leather belt finished with a brushed metallic buckle.'
        },
        {
            id: 'p6',
            name: 'Comfort Luxury Slides',
            price: 18000,
            category: 'Footwear',
            image: 'images/slides.JPG',
            description: 'Sleek slides offering padded comfort and understated elegance.'
        },
        {
            id: 'p7',
            name: 'Designer Sneakers',
            price: 38000,
            category: 'Footwear',
            image: 'images/shoe.JPG',
            description: 'Sporty yet luxurious low-top sneakers designed for all-day luxury.'
        },
        {
            id: 'p8',
            name: 'Elegant Silk Top',
            price: 22000,
            category: 'Dresses',
            image: 'images/ladies top.JPG',
            description: 'Glistening silk top for women, perfect for sophisticated evening looks.'
        }
    ];

    // Seed products in localStorage if empty
    const seedProducts = () => {
        let stored = localStorage.getItem(PRODUCTS_KEY);
        if (!stored || JSON.parse(stored).length === 0) {
            localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
        }
    };
    seedProducts();

    // 2. CART OPERATIONS
    const getCart = () => {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    };

    const saveCart = (cart) => {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        updateCartCount();
    };

    const updateCartCount = () => {
        const cart = getCart();
        const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
        const countElements = document.querySelectorAll('#cart-count');
        countElements.forEach(el => {
            el.textContent = totalItems;
        });
    };

    // Initialize cart count on load
    updateCartCount();

    const addToCart = (product) => {
        let cart = getCart();
        const existing = cart.find(item => item.id === product.id);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: Number(product.price),
                qty: 1,
                image: product.image,
                category: product.category
            });
        }
        saveCart(cart);
    };

    // 3. CART TOAST NOTIFICATION
    const showCartToast = (productName) => {
        let toast = document.getElementById('cart-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'cart-toast';
            toast.innerHTML = `
                <span class="toast-icon">✦</span>
                <div class="toast-text">
                    <strong id="toast-product-name"></strong>
                    <span>Successfully added to your cart</span>
                </div>
            `;
            document.body.appendChild(toast);
        }

        document.getElementById('toast-product-name').textContent = productName;

        // Clear any pending hide timer
        if (toast._hideTimer) clearTimeout(toast._hideTimer);

        // Slide in
        toast.classList.add('show');

        // Slide out after 2.5s
        toast._hideTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2500);
    };

    // 4. PRODUCT CATALOG RENDERING (product-page.html)
    const productGrid = document.getElementById('product-list');
    if (productGrid) {
        const renderCatalog = () => {
            const products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || DEFAULT_PRODUCTS;
            productGrid.innerHTML = '';

            if (products.length === 0) {
                productGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #a0a0a0; font-size: 18px;">No products available at the moment.</p>';
                return;
            }

            products.forEach(p => {
                const itemDiv = document.createElement('div');
                itemDiv.className = 'product-item';
                itemDiv.innerHTML = `
                    <div class="product-img-wrapper">
                        <img src="${p.image || 'images/bgimage.JPG'}" alt="${p.name}">
                    </div>
                    <div class="product-info">
                        <h3>${p.name}</h3>
                        <div class="product-price">₦${Number(p.price).toLocaleString('en-NG')}</div>
                        <button class="btn btn-solid add-to-cart-btn" data-id="${p.id}">Add to cart</button>
                    </div>
                `;
                productGrid.appendChild(itemDiv);
            });
        };

        renderCatalog();

        // Listen for Add to Cart clicks using event delegation
        productGrid.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart-btn')) {
                const id = e.target.getAttribute('data-id');
                const products = JSON.parse(localStorage.getItem(PRODUCTS_KEY)) || DEFAULT_PRODUCTS;
                const product = products.find(p => p.id === id);

                if (product) {
                    addToCart(product);
                    showCartToast(product.name);
                }
            }
        });
    }

    // 4. CART RENDERING (cart.html)
    const cartItemsBody = document.getElementById('cart-items-body');
    if (cartItemsBody) {
        const renderCart = () => {
            const cart = getCart();
            cartItemsBody.innerHTML = '';
            let total = 0;

            if (cart.length === 0) {
                document.getElementById('cart-contents').style.display = 'none';
                document.getElementById('empty-cart-msg').style.display = 'block';
                return;
            } else {
                document.getElementById('cart-contents').style.display = 'block';
                document.getElementById('empty-cart-msg').style.display = 'none';
            }

            cart.forEach((item, index) => {
                const tr = document.createElement('tr');

                // Product Details (Image + Name)
                const tdProduct = document.createElement('td');
                tdProduct.style.display = 'flex';
                tdProduct.style.alignItems = 'center';
                tdProduct.style.gap = '20px';
                
                const img = document.createElement('img');
                img.src = item.image || 'images/bgimage.JPG';
                img.alt = item.name;
                img.style.width = '60px';
                img.style.height = '70px';
                img.style.objectFit = 'cover';
                img.style.border = '1px solid var(--border-color)';

                const nameDiv = document.createElement('div');
                nameDiv.textContent = item.name;
                nameDiv.style.fontFamily = "'Playfair Display', serif";
                nameDiv.style.fontSize = "16px";
                nameDiv.style.fontWeight = "600";

                tdProduct.appendChild(img);
                tdProduct.appendChild(nameDiv);

                // Price
                const tdPrice = document.createElement('td');
                tdPrice.textContent = `₦${item.price.toLocaleString('en-NG')}`;

                // Quantity Adjustment (minus / value / plus)
                const tdQty = document.createElement('td');
                const qtyWrap = document.createElement('div');
                qtyWrap.style.display = 'flex';
                qtyWrap.style.alignItems = 'center';
                qtyWrap.style.gap = '12px';

                const decBtn = document.createElement('button');
                decBtn.textContent = '−';
                decBtn.style.background = 'transparent';
                decBtn.style.border = '1px solid var(--border-color)';
                decBtn.style.color = 'var(--text-color)';
                decBtn.style.width = '26px';
                decBtn.style.height = '26px';
                decBtn.style.cursor = 'pointer';
                decBtn.style.borderRadius = '2px';
                decBtn.addEventListener('click', () => {
                    if (item.qty > 1) {
                        item.qty -= 1;
                        saveCart(cart);
                        renderCart();
                    }
                });

                const qtySpan = document.createElement('span');
                qtySpan.textContent = item.qty;
                qtySpan.style.minWidth = '20px';
                qtySpan.style.textAlign = 'center';
                qtySpan.style.fontSize = '14px';

                const incBtn = document.createElement('button');
                incBtn.textContent = '+';
                incBtn.style.background = 'transparent';
                incBtn.style.border = '1px solid var(--border-color)';
                incBtn.style.color = 'var(--text-color)';
                incBtn.style.width = '26px';
                incBtn.style.height = '26px';
                incBtn.style.cursor = 'pointer';
                incBtn.style.borderRadius = '2px';
                incBtn.addEventListener('click', () => {
                    item.qty += 1;
                    saveCart(cart);
                    renderCart();
                });

                qtyWrap.appendChild(decBtn);
                qtyWrap.appendChild(qtySpan);
                qtyWrap.appendChild(incBtn);
                tdQty.appendChild(qtyWrap);

                // Subtotal
                const tdSubtotal = document.createElement('td');
                const itemSubtotal = item.price * item.qty;
                tdSubtotal.textContent = `₦${itemSubtotal.toLocaleString('en-NG')}`;
                total += itemSubtotal;

                // Action (Remove)
                const tdAction = document.createElement('td');
                const removeBtn = document.createElement('button');
                removeBtn.textContent = 'Remove';
                removeBtn.className = 'remove-btn';
                removeBtn.addEventListener('click', () => {
                    cart.splice(index, 1);
                    saveCart(cart);
                    renderCart();
                });
                tdAction.appendChild(removeBtn);

                tr.appendChild(tdProduct);
                tr.appendChild(tdPrice);
                tr.appendChild(tdQty);
                tr.appendChild(tdSubtotal);
                tr.appendChild(tdAction);

                cartItemsBody.appendChild(tr);
            });

            document.getElementById('cart-total-amount').textContent = total.toLocaleString('en-NG');
        };

        renderCart();
    }
});
