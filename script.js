
document.addEventListener('DOMContentLoaded', function() {
    // Initialize cart from localStorage
    let cart = JSON.parse(localStorage.getItem('luxeDecorCart')) || [];
    
    // DOM Elements
    const navMenuBtn = document.getElementById('nav-menu-btn');
    const navLinks = document.getElementById('nav-links');
    const searchIcon = document.getElementById('search-icon');
    const navSearch = document.getElementById('nav-search');
    const searchInput = document.getElementById('search-input');
    const cartCount = document.getElementById('cart-count');
    const cartList = document.getElementById('cart-list');
    const cartEmpty = document.getElementById('cart-empty');
    const cartSummary = document.getElementById('cart-summary');
    const scrollToTopBtn = document.getElementById('scroll-to-top');
    const quickViewModal = document.getElementById('quick-view-modal');
    const modalClose = document.querySelector('.modal__close');
    
    // Filter functionality
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product__card');
    
    // Initialize page
    initializePage();
    
    function initializePage() {
        updateCartDisplay();
        setupEventListeners();
        setupIntersectionObserver();
    }
    
    // Event Listeners Setup
    function setupEventListeners() {
        // Mobile Navigation Toggle
        if (navMenuBtn && navLinks) {
            navMenuBtn.addEventListener('click', toggleMobileMenu);
        }
        
        // Search functionality
        if (searchIcon && navSearch) {
            searchIcon.addEventListener('click', toggleSearch);
            searchInput.addEventListener('input', handleSearch);
        }
        
        // Smooth scrolling for anchor links
        setupSmoothScrolling();
        
        // Product filtering
        filterBtns.forEach(btn => {
            btn.addEventListener('click', handleProductFilter);
        });
        
        // Cart functionality
        setupCartEventListeners();
        
        // Modal functionality
        setupModalEventListeners();
        
        // Scroll to top
        window.addEventListener('scroll', handleScroll);
        scrollToTopBtn.addEventListener('click', scrollToTop);
        
        // Newsletter form
        setupNewsletterForm();
        
        // Wishlist functionality
        setupWishlistFunctionality();
    }
    
    // Mobile Navigation Toggle
    function toggleMobileMenu() {
        navLinks.classList.toggle('open');
        const icon = navMenuBtn.querySelector('i');
        if (navLinks.classList.contains('open')) {
            icon.classList.replace('fa-bars', 'fa-times');
        } else {
            icon.classList.replace('fa-times', 'fa-bars');
        }
    }
    
    // Search functionality
    function toggleSearch() {
        if (window.innerWidth > 768) {
            navSearch.classList.toggle('open');
            if (navSearch.classList.contains('open')) {
                searchInput.focus();
            } else {
                searchInput.blur();
            }
        }
    }
    
    function handleSearch(e) {
        const searchTerm = e.target.value.toLowerCase();
        const products = document.querySelectorAll('.product__card');
        
        products.forEach(product => {
            const title = product.querySelector('h4').textContent.toLowerCase();
            const description = product.querySelector('.product__description').textContent.toLowerCase();
            
            if (title.includes(searchTerm) || description.includes(searchTerm)) {
                product.style.display = 'block';
                product.classList.remove('hidden');
            } else {
                product.style.display = 'none';
                product.classList.add('hidden');
            }
        });
        
        // Show no results message if needed
        const visibleProducts = document.querySelectorAll('.product__card:not(.hidden)');
        const productGrid = document.querySelector('.product__grid');
        
        let noResultsMsg = document.querySelector('.no-results-message');
        if (visibleProducts.length === 0 && searchTerm) {
            if (!noResultsMsg) {
                noResultsMsg = document.createElement('div');
                noResultsMsg.className = 'no-results-message';
                noResultsMsg.innerHTML = `
                    <div style="text-align: center; padding: 3rem; color: var(--text-light);">
                        <i class="fas fa-search" style="font-size: 3rem; margin-bottom: 1rem; color: var(--secondary-color);"></i>
                        <h3>No products found</h3>
                        <p>Try adjusting your search terms or browse our categories</p>
                    </div>
                `;
                productGrid.parentNode.appendChild(noResultsMsg);
            }
        } else if (noResultsMsg) {
            noResultsMsg.remove();
        }
    }
    
    // Smooth scrolling setup
    function setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                
                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const navHeight = document.querySelector('nav').offsetHeight || 80;
                    const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                    
                    // Close mobile menu if open
                    if (navLinks && navLinks.classList.contains('open')) {
                        toggleMobileMenu();
                    }
                }
            });
        });
    }
    
    // Product filtering
    function handleProductFilter(e) {
        const filterValue = e.target.getAttribute('data-filter');
        
        // Update active button
        filterBtns.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        // Filter products
        productCards.forEach(card => {
            const category = card.getAttribute('data-category');
            
            if (filterValue === 'all' || category === filterValue) {
                card.style.display = 'block';
                card.classList.remove('hidden');
                // Animate in
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, 100);
            } else {
                card.classList.add('hidden');
                card.style.opacity = '0';
                card.style.transform = 'scale(0.8)';
                setTimeout(() => {
                    card.style.display = 'none';
                }, 300);
            }
        });
    }
    
    // Cart functionality
    function setupCartEventListeners() {
        // Add to cart buttons
        document.querySelectorAll('.add-to-cart').forEach(button => {
            button.addEventListener('click', handleAddToCart);
        });
        
        // Clear cart button
        const clearCartBtn = document.getElementById('clear-cart');
        if (clearCartBtn) {
            clearCartBtn.addEventListener('click', clearCart);
        }
        
        // Checkout button
        const checkoutBtn = document.querySelector('.checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', handleCheckout);
        }
    }
    
    function handleAddToCart(e) {
        const button = e.target;
        const productCard = button.closest('.product__card') || button.closest('.modal__content');
        
        if (!productCard) return;
        
        const product = extractProductInfo(productCard);
        
        // Check if product already exists in cart
        const existingItemIndex = cart.findIndex(item => item.id === product.id);
        
        if (existingItemIndex > -1) {
            cart[existingItemIndex].quantity += 1;
            showNotification(`Updated ${product.name} quantity in cart!`, 'success');
        } else {
            cart.push({ ...product, quantity: 1 });
            showNotification(`${product.name} added to cart!`, 'success');
        }
        
        // Add loading state to button
        const originalText = button.textContent;
        button.innerHTML = '<span class="loading"></span> Adding...';
        button.disabled = true;
        
        setTimeout(() => {
            button.textContent = originalText;
            button.disabled = false;
            updateCartDisplay();
            saveCartToStorage();
        }, 800);
    }
    
    function extractProductInfo(productCard) {
        const title = productCard.querySelector('h4').textContent;
        const priceElement = productCard.querySelector('.product__price, .modal__price');
        const price = parseFloat(priceElement.textContent.match(/\$([\d,]+)/)[1].replace(',', ''));
        const image = productCard.querySelector('img').src;
        const description = productCard.querySelector('.product__description') ? 
                          productCard.querySelector('.product__description').textContent : '';
        
        return {
            id: title.toLowerCase().replace(/\s+/g, '-'),
            name: title,
            price: price,
            image: image,
            description: description
        };
    }
    
    function updateCartDisplay() {
        cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
        
        if (cart.length === 0) {
            cartEmpty.style.display = 'block';
            cartSummary.style.display = 'none';
            cartList.innerHTML = '';
        } else {
            cartEmpty.style.display = 'none';
            cartSummary.style.display = 'block';
            renderCartItems();
            updateCartTotal();
        }
    }
    
    function renderCartItems() {
        cartList.innerHTML = cart.map((item, index) => `
            <li data-index="${index}">
                <img src="${item.image}" alt="${item.name} product thumbnail">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p class="item-price">$${item.price.toLocaleString()} × ${item.quantity}</p>
                    <div class="quantity-controls">
                        <button class="quantity-btn decrease-qty" data-index="${index}">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="quantity-btn increase-qty" data-index="${index}">+</button>
                    </div>
                </div>
                <button class="remove-from-cart" data-index="${index}">
                    <i class="fas fa-times"></i>
                </button>
            </li>
        `).join('');
        
        // Add event listeners for cart item controls
        cartList.querySelectorAll('.remove-from-cart').forEach(btn => {
            btn.addEventListener('click', removeFromCart);
        });
        
        cartList.querySelectorAll('.increase-qty').forEach(btn => {
            btn.addEventListener('click', increaseQuantity);
        });
        
        cartList.querySelectorAll('.decrease-qty').forEach(btn => {
            btn.addEventListener('click', decreaseQuantity);
        });
    }
    
    function removeFromCart(e) {
        const index = parseInt(e.target.closest('button').getAttribute('data-index'));
        const itemName = cart[index].name;
        cart.splice(index, 1);
        updateCartDisplay();
        saveCartToStorage();
        showNotification(`${itemName} removed from cart`, 'info');
    }
    
    function increaseQuantity(e) {
        const index = parseInt(e.target.getAttribute('data-index'));
        cart[index].quantity += 1;
        updateCartDisplay();
        saveCartToStorage();
    }
    
    function decreaseQuantity(e) {
        const index = parseInt(e.target.getAttribute('data-index'));
        if (cart[index].quantity > 1) {
            cart[index].quantity -= 1;
        } else {
            cart.splice(index, 1);
        }
        updateCartDisplay();
        saveCartToStorage();
    }
    
    function updateCartTotal() {
        const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        document.getElementById('cart-subtotal').textContent = `$${subtotal.toLocaleString()}`;
        document.getElementById('cart-total').textContent = `$${subtotal.toLocaleString()}`;
    }
    
    function clearCart() {
        if (cart.length === 0) return;
        
        if (confirm('Are you sure you want to clear your cart?')) {
            cart = [];
            updateCartDisplay();
            saveCartToStorage();
            showNotification('Cart cleared', 'info');
        }
    }
    
    function handleCheckout() {
        if (cart.length === 0) {
            showNotification('Your cart is empty!', 'warning');
            return;
        }
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
        
        // In a real implementation, this would redirect to a payment processor
        if (confirm(`Proceed to checkout with ${itemCount} items totaling $${total.toLocaleString()}?`)) {
            showNotification('Redirecting to secure checkout...', 'success');
            // Simulate checkout process
            setTimeout(() => {
                showNotification('Thank you for your purchase! Order confirmation sent via email.', 'success');
                cart = [];
                updateCartDisplay();
                saveCartToStorage();
            }, 2000);
        }
    }
    
    function saveCartToStorage() {
        localStorage.setItem('luxeDecorCart', JSON.stringify(cart));
    }
    
    // Modal functionality
    function setupModalEventListeners() {
        // Quick view buttons
        document.querySelectorAll('.quick-view, .quick-view-btn').forEach(btn => {
            btn.addEventListener('click', openQuickView);
        });
        
        // Modal close
        if (modalClose) {
            modalClose.addEventListener('click', closeModal);
        }
        
        // Close modal on outside click
        if (quickViewModal) {
            quickViewModal.addEventListener('click', function(e) {
                if (e.target === this) {
                    closeModal();
                }
            });
        }
        
        // Close modal on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && quickViewModal.style.display === 'block') {
                closeModal();
            }
        });
    }
    
    function openQuickView(e) {
        const productCard = e.target.closest('.product__card');
        if (!productCard) return;
        
        const product = extractProductInfo(productCard);
        const rating = productCard.querySelector('.product__rating').innerHTML;
        
        // Populate modal
        document.getElementById('modal-image').src = product.image;
        document.getElementById('modal-image').alt = product.name;
        document.getElementById('modal-title').textContent = product.name;
        document.getElementById('modal-description').textContent = product.description || 'Premium quality furniture piece crafted with attention to detail.';
        document.getElementById('modal-price').textContent = `$${product.price.toLocaleString()}`;
        document.getElementById('modal-rating').innerHTML = rating;
        
        // Add event listener to modal add to cart button
        const modalAddToCartBtn = document.querySelector('.add-to-cart-modal');
        modalAddToCartBtn.replaceWith(modalAddToCartBtn.cloneNode(true));
        document.querySelector('.add-to-cart-modal').addEventListener('click', handleAddToCart);
        
        quickViewModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    function closeModal() {
        quickViewModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    // Wishlist functionality
    function setupWishlistFunctionality() {
        document.querySelectorAll('.wishlist-btn').forEach(btn => {
            btn.addEventListener('click', toggleWishlist);
        });
    }
    
    function toggleWishlist(e) {
        const button = e.target.closest('button');
        const icon = button.querySelector('i');
        
        if (icon.classList.contains('far')) {
            icon.classList.replace('far', 'fas');
            button.style.color = '#ff4757';
            showNotification('Added to wishlist!', 'success');
        } else {
            icon.classList.replace('fas', 'far');
            button.style.color = '';
            showNotification('Removed from wishlist', 'info');
        }
    }
    
    // Scroll functionality
    function handleScroll() {
        if (window.scrollY > 300) {
            scrollToTopBtn.classList.add('active');
        } else {
            scrollToTopBtn.classList.remove('active');
        }
        
        // Add shadow to navigation on scroll
        const nav = document.querySelector('nav');
        if (window.scrollY > 50) {
            nav.style.boxShadow = 'var(--shadow-medium)';
        } else {
            nav.style.boxShadow = 'var(--shadow-light)';
        }
    }
    
    function scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
    
    // Newsletter form
    function setupNewsletterForm() {
        const newsletterForm = document.querySelector('.newsletter__form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', handleNewsletterSubmit);
        }
    }
    
    function handleNewsletterSubmit(e) {
        e.preventDefault();
        const input = e.target.querySelector('input');
        const email = input.value.trim();
        
        if (email && isValidEmail(email)) {
            showNotification('Successfully subscribed to our newsletter!', 'success');
            input.value = '';
        } else {
            showNotification('Please enter a valid email address', 'error');
        }
    }
    
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    // Notification system
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `
            <div class="notification__content">
                <i class="fas fa-${getNotificationIcon(type)}"></i>
                <span>${message}</span>
                <button class="notification__close">&times;</button>
            </div>
        `;
        
        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${getNotificationColor(type)};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 10px;
            box-shadow: var(--shadow-heavy);
            z-index: 2001;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
            max-width: 400px;
        `;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Close button
        notification.querySelector('.notification__close').addEventListener('click', () => {
            removeNotification(notification);
        });
        
        // Auto remove after 4 seconds
        setTimeout(() => {
            removeNotification(notification);
        }, 4000);
    }
    
    function removeNotification(notification) {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }
    
    function getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-triangle',
            warning: 'exclamation-circle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }
    
    function getNotificationColor(type) {
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        return colors[type] || '#17a2b8';
    }
    
    // Intersection Observer for animations
    function setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);
        
        // Observe elements for animation
        document.querySelectorAll('.deals__card, .product__card, .about__card').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'all 0.6s ease';
            observer.observe(el);
        });
    }
    
    // Lazy loading for images
    function setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                });
            });
            
            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }
    
    // Performance optimization
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
    
    // Debounced search
    if (searchInput) {
        searchInput.removeEventListener('input', handleSearch);
        searchInput.addEventListener('input', debounce(handleSearch, 300));
    }
    
    // Initialize additional features
    setupLazyLoading();
    
    console.log('Luxe Decor website initialized successfully! 🏠✨');
});

// Service Worker registration for offline functionality
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// Export functions for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        // Export any functions you want to test
    };
}