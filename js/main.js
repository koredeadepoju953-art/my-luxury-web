// Main JavaScript functions for Cart Functionality and UI enhancements
document.addEventListener('DOMContentLoaded', () => {

    // Arrays for cart items
    let cart = JSON.parse(localStorage.getItem('ennysLuxuryCart')) || [];

    const updateCartCount = () => {
        const countElements = document.querySelectorAll('#cart-count');
        countElements.forEach(el => {
            el.textContent = cart.length;
        });
    };

    // Initialize cart count
    updateCartCount();

    // Add to cart functionality
    const addToCartBtns = document.querySelectorAll('.add-to-cart');
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const name = e.target.getAttribute('data-name');
            const price = parseInt(e.target.getAttribute('data-price'));

            cart.push({ name, price, id: Date.now() });
            localStorage.setItem('ennysLuxuryCart', JSON.stringify(cart));

            updateCartCount();

            // Visual feedback for premium experience
            const originalText = e.target.textContent;
            e.target.textContent = "Added to Bag";
            e.target.style.background = "#fff";
            e.target.style.color = "#000";
            e.target.style.boxShadow = "none";

            setTimeout(() => {
                e.target.textContent = originalText;
                e.target.style.background = "";
                e.target.style.color = "";
            }, 1200);
        });
    });

    // Cart Page rendering logic
    const cartItemsBody = document.getElementById('cart-items-body');
    if (cartItemsBody) {
        const renderCart = () => {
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

                const tdName = document.createElement('td');
                tdName.textContent = item.name;
                tdName.style.fontFamily = "'Playfair Display', serif";
                tdName.style.fontSize = "18px";

                const tdPrice = document.createElement('td');
                tdPrice.textContent = `₦${item.price.toLocaleString()}`;
                total += item.price;

                const tdAction = document.createElement('td');
                const removeBtn = document.createElement('button');
                removeBtn.textContent = 'Remove';
                removeBtn.className = 'remove-btn';
                removeBtn.addEventListener('click', () => {
                    cart.splice(index, 1);
                    localStorage.setItem('ennysLuxuryCart', JSON.stringify(cart));
                    renderCart();
                    updateCartCount();
                });

                tdAction.appendChild(removeBtn);

                tr.appendChild(tdName);
                tr.appendChild(tdPrice);
                tr.appendChild(tdAction);

                cartItemsBody.appendChild(tr);
            });

            document.getElementById('cart-total-amount').textContent = total.toLocaleString();
        };

        renderCart();
    }

    // Secure Checkout Form logic
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (cart.length === 0) {
                alert("Your cart is currently empty. Please add items to your cart before checking out.");
                window.location.href = "product page.html";
                return;
            }

            // Simulating checkout success
            alert("Thank you for your order! Your exquisite items are being prepared for delivery.");
            localStorage.removeItem('ennysLuxuryCart');
            window.location.href = "index.html";
        });
    }
});
