/**
 * @fileoverview Gestion du panier et commande pour la boutique Hijab
 * @author Votre Nom
 * @version 1.0.0
 */

'use strict';

class CartManager {
    constructor() {
        this.cart = [];
        this.payMethod = "Wave";
        this.TEL_SHOP = "221785561345";
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadFromStorage();
    }

    bindEvents() {
        document.addEventListener('DOMContentLoaded', () => {
            this.updateTotal();
        });
    }

    loadFromStorage() {
        const saved = localStorage.getItem('cart');
        if (saved) {
            this.cart = JSON.parse(saved);
            this.renderCart();
        }
    }

    saveToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    addToCart(name, det, gros) {
        const q = prompt(`Quantité pour "${name}" ?\n(Tarif GROS dès 10 unités)`);
        if (!this.isValidQuantity(q)) return;
        
        const qty = parseInt(q);
        const price = (qty >= 10) ? gros : det;
        const type = (qty >= 10) ? "GROS" : "DÉTAIL";
        
        this.cart.push({ name, qty, price, type });
        this.saveToStorage();
        this.renderCart();
        this.showNotification("Article ajouté au panier !", "success");
    }

    isValidQuantity(q) {
        return q && !isNaN(q) && q > 0;
    }

    showNotification(message, type = "info") {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.add('hiding');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }

    setPayMethod(method) {
        this.payMethod = method;
        document.querySelectorAll('.pay-box').forEach(el => el.classList.remove('active'));
        const activeElement = method === 'Wave' ? 'm-wave' : 'm-om';
        document.getElementById(activeElement).classList.add('active');
    }

    renderCart() {
        const list = document.getElementById('cart-content');
        const count = document.getElementById('cart-count');
        
        if (!list || !count) return;
        
        list.innerHTML = "";
        
        if (this.cart.length === 0) {
            list.innerHTML = '<p class="text-muted">Votre panier est vide</p>';
            count.innerText = "0";
            this.updateTotal();
            return;
        }
        
        this.cart.forEach((item, index) => {
            const itemElement = this.createCartItemElement(item, index);
            list.appendChild(itemElement);
        });
        
        count.innerText = this.cart.length;
        this.updateTotal();
    }

    createCartItemElement(item, index) {
        const div = document.createElement('div');
        div.className = 'cart-item animate__animated animate__fadeIn';
        div.innerHTML = `
            <div>
                <span class="badge bg-dark mb-1 small">${item.type}</span><br>
                <b>${item.qty}x ${item.name}</b>
            </div>
            <div class="text-end">
                <span class="fw-bold text-success">${(item.qty * item.price).toLocaleString()} F</span>
                <i onclick="cartManager.removeItem(${index})" class="fas fa-trash-alt text-danger ms-3 cursor-pointer" style="cursor:pointer"></i>
            </div>
        `;
        return div;
    }

    removeItem(index) {
        this.cart.splice(index, 1);
        this.saveToStorage();
        this.renderCart();
        this.showNotification("Article retiré du panier", "info");
    }

    updateTotal() {
        const total = this.cart.reduce((sum, item) => sum + (item.qty * item.price), 0);
        const shippingElement = document.getElementById('o-ship');
        const totalElement = document.getElementById('total-price');
        
        if (!shippingElement || !totalElement) return;
        
        const shipping = parseInt(shippingElement.value) || 0;
        const finalTotal = total > 0 ? total + shipping : 0;
        totalElement.innerText = finalTotal.toLocaleString() + " FCFA";
    }

    checkout() {
        if (!this.validateOrder()) return;
        
        const orderData = this.collectOrderData();
        const message = this.formatOrderMessage(orderData);
        
        this.openWhatsApp(message);
    }

    validateOrder() {
        const name = document.getElementById('o-name')?.value;
        const address = document.getElementById('o-addr')?.value;
        
        if (!name || !address) {
            this.showNotification("Veuillez remplir vos informations de livraison !", "error");
            return false;
        }
        
        if (this.cart.length === 0) {
            this.showNotification("Votre panier est vide !", "error");
            return false;
        }
        
        return true;
    }

    collectOrderData() {
        const name = document.getElementById('o-name').value;
        const address = document.getElementById('o-addr').value;
        const shippingElement = document.getElementById('o-ship');
        const shippingText = shippingElement.options[shippingElement.selectedIndex].text;
        const shippingCost = parseInt(shippingElement.value);
        
        return { name, address, shippingText, shippingCost };
    }

    formatOrderData(data) {
        let total = 0;
        let itemsDetails = '';
        
        this.cart.forEach(item => {
            itemsDetails += `• ${item.qty}x ${item.name} (${item.type}) : ${item.qty * item.price}F\n`;
            total += (item.qty * item.price);
        });
        
        return { total, itemsDetails };
    }

    formatOrderMessage(orderData) {
        const { total, itemsDetails } = this.formatOrderData(orderData);
        const { name, address, shippingText, shippingCost } = orderData;
        
        let message = `*NOUVELLE COMMANDE HIJAB.SN*\n\n`;
        message += `👤 *Client:* ${name}\n`;
        message += `📍 *Adresse:* ${address} (${shippingText})\n`;
        message += `💳 *Paiement:* ${this.payMethod}\n\n`;
        message += `*Détails des Articles :*\n${itemsDetails}`;
        message += `\n*LIVRAISON:* ${shippingCost} F\n`;
        message += `*TOTAL FINAL:* ${total + shippingCost} FCFA`;
        
        return message;
    }

    openWhatsApp(message) {
        const url = `https://wa.me/${this.TEL_SHOP}?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    }

    sendContact() {
        const name = document.getElementById('c-nom')?.value;
        const message = document.getElementById('c-msg')?.value;
        
        if (!name || !message) {
            this.showNotification("Remplissez les champs de contact !", "error");
            return;
        }
        
        const contactMessage = `*MESSAGE CONTACT*\nNom: ${name}\nMsg: ${message}`;
        const url = `https://wa.me/${this.TEL_SHOP}?text=${encodeURIComponent(contactMessage)}`;
        window.open(url, '_blank');
    }

    clearCart() {
        this.cart = [];
        this.saveToStorage();
        this.renderCart();
        this.showNotification("Panier vidé", "info");
    }
}

const cartManager = new CartManager();

window.addToCart = (name, det, gros) => cartManager.addToCart(name, det, gros);
window.setPay = (method) => cartManager.setPayMethod(method);
window.checkout = () => cartManager.checkout();
window.sendContact = () => cartManager.sendContact();

// Fonctions pour la localisation
window.getDirections = () => {
    const url = 'https://www.google.com/maps/dir/?api=1&destination=Marché+Sandaga+Dakar';
    window.open(url, '_blank');
};

window.callStore = () => {
    window.open('tel:+221785561345');
};

// Animations avancées au scroll
document.addEventListener('DOMContentLoaded', () => {
    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        lastScrollTop = scrollTop;
    });
    
    // Animation d'apparition des éléments au scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Animation pour les cartes produits
                if (entry.target.classList.contains('product-card')) {
                    entry.target.style.animation = 'fadeInUp 0.6s ease-out';
                }
                
                // Animation pour les témoignages
                if (entry.target.classList.contains('testimonial-card')) {
                    entry.target.style.animation = 'slideInLeft 0.8s ease-out';
                }
            }
        });
    }, observerOptions);
    
    // Observer tous les éléments avec la classe fade-in-up
    document.querySelectorAll('.fade-in-up, .product-card, .testimonial-card').forEach(el => {
        observer.observe(el);
    });
    
    // Animation du compteur du panier
    const cartCount = document.getElementById('cart-count');
    if (cartCount) {
        setInterval(() => {
            cartCount.style.animation = 'pulse 0.5s ease';
            setTimeout(() => {
                cartCount.style.animation = '';
            }, 500);
        }, 5000);
    }
    
    // Effet de brillance sur les boutons principaux
    document.querySelectorAll('.btn-warning').forEach(btn => {
        btn.addEventListener('mouseenter', (e) => {
            const ripple = document.createElement('span');
            ripple.style.position = 'absolute';
            ripple.style.borderRadius = '50%';
            ripple.style.background = 'rgba(255, 255, 255, 0.5)';
            ripple.style.width = ripple.style.height = '0px';
            ripple.style.top = '50%';
            ripple.style.left = '50%';
            ripple.style.transform = 'translate(-50%, -50%)';
            ripple.style.animation = 'ripple 0.6s ease-out';
            
            btn.style.position = 'relative';
            btn.style.overflow = 'hidden';
            btn.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        });
    });
});
