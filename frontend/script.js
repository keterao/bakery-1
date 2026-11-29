// ==========================================
// ЛОГИКА КОРЗИНЫ И МЕНЮ
// ==========================================
let currentSelectedItem = null;
let cart = [];

const cards = document.querySelectorAll('.grid__menu__card');
const detailedTitle = document.getElementById('detailed-title');
const detailedShort = document.getElementById('detailed-short-info');
const detailedPrice = document.getElementById('detailed-price');
const detailedFull = document.getElementById('detailed-full-info');
const detailedImg = document.getElementById('detailed-img');

if (cards.length > 0 && detailedTitle) {
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const title = card.getAttribute('data-title');
            const shortDesc = card.getAttribute('data-short-desc');
            const priceText = card.getAttribute('data-price');
            const fullDesc = card.getAttribute('data-desc');
            const imgSrc = card.getAttribute('data-full-img');

            detailedTitle.textContent = title;
            detailedShort.textContent = shortDesc;
            detailedPrice.textContent = `price: ${priceText}`;
            detailedFull.textContent = fullDesc;

            if (imgSrc && detailedImg) detailedImg.src = imgSrc;

            currentSelectedItem = {
                id: card.getAttribute('data-id'),
                title: title,
                price: parseInt(priceText.replace(/\D/g, '')),
                img: imgSrc
            };

            document.getElementById('detailed').scrollIntoView({ behavior: 'smooth' });
        });
    });
}

const sortSelect = document.getElementById('sort-select');
const gridMenu = document.getElementById('grid-menu');

if (sortSelect && gridMenu) {
    sortSelect.addEventListener('change', () => {
        const cardsArray = Array.from(gridMenu.querySelectorAll('.grid__menu__card'));
        cardsArray.sort((a, b) => {
            const priceA = parseInt(a.getAttribute('data-price').replace(/\D/g, ''));
            const priceB = parseInt(b.getAttribute('data-price').replace(/\D/g, ''));
            if (sortSelect.value === 'asc') return priceA - priceB;
            if (sortSelect.value === 'desc') return priceB - priceA;
            return 0;
        });
        gridMenu.innerHTML = '';
        cardsArray.forEach(card => gridMenu.appendChild(card));
    });
}

const btnAdd = document.getElementById('btn-add-to-cart');
const btnOpenCart = document.getElementById('btn-open-cart');
const modal = document.getElementById('cart-modal');
const btnClose = document.getElementById('btn-close-cart');
const btnConfirm = document.getElementById('btn-confirm-order');
const cartList = document.getElementById('cart-list');
const cartTotal = document.getElementById('cart-total');

function renderCart() {
    if (!cartList || !cartTotal) return;
    cartList.innerHTML = '';
    let totalPrice = 0;
    if (cart.length === 0) {
        cartList.innerHTML = '<li class="cart-item" style="justify-content: center;">Корзина пуста</li>';
        cartTotal.textContent = 0;
        return;
    }
    cart.forEach(item => {
        const li = document.createElement('li');
        li.className = 'cart-item';
        li.innerHTML = `
            <span>${item.title} (x${item.quantity})</span>
            <span>${item.price * item.quantity} ₽</span>
            <button class="delete-btn" data-id="${item.id}" title="Удалить товар">&times;</button>
        `;
        cartList.appendChild(li);
        totalPrice += item.price * item.quantity;
    });
    cartTotal.textContent = totalPrice;
}

if (btnAdd) {
    btnAdd.addEventListener('click', () => {
        if (!currentSelectedItem) return;
        const existingItem = cart.find(item => item.id === currentSelectedItem.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...currentSelectedItem, quantity: 1 });
        }
        alert(`"${currentSelectedItem.title}" добавлен в корзину!`);
    });
}

if (btnOpenCart && modal) {
    btnOpenCart.addEventListener('click', () => {
        if (cart.length === 0) return alert("Корзина пуста!");
        renderCart();
        modal.style.display = 'flex';
    });
}

if (cartList) {
    cartList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const idToDelete = e.target.getAttribute('data-id');
            cart = cart.filter(item => item.id !== idToDelete);
            renderCart();
            if (cart.length === 0) modal.style.display = 'none';
        }
    });
}

if (btnClose && modal) {
    btnClose.addEventListener('click', () => {
        modal.style.display = 'none';
        cart = [];
        renderCart();
    });
}

// ОФОРМЛЕНИЕ ЗАКАЗА С ПРОВЕРКОЙ АВТОРИЗАЦИИ
if (btnConfirm && modal) {
    btnConfirm.addEventListener('click', async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            alert("Чтобы сделать заказ, войдите в аккаунт (кнопка 'Профиль').");
            if (typeof toggleAuth === 'function') toggleAuth();
            return;
        }

        let itemsText = cart.map(item => `${item.title} (x${item.quantity})`).join(', ');
        let totalPrice = parseInt(document.getElementById('cart-total').textContent);

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ items: itemsText, total_price: totalPrice })
            });
            const data = await response.json();

            if (response.ok) {
                alert("✅ " + data.message);
                cart = [];
                modal.style.display = 'none';
            } else {
                alert("Ошибка: " + data.detail);
            }
        } catch (error) {
            alert("Сервер не отвечает.");
        }
    });
}

// ==========================================
// API СОВЕТА ДНЯ
// ==========================================
const apiText = document.getElementById('api-text');
if (apiText) {
    fetch('https://api.adviceslip.com/advice')
        .then(res => res.json())
        .then(data => { apiText.textContent = `"${data.slip.advice}"`; })
        .catch(() => { apiText.textContent = "Не удалось загрузить совет."; });
}

// ==========================================
// АВТОРИЗАЦИЯ
// ==========================================
let isLoginMode = true;

function toggleAuth() {
    // 1. Проверяем, есть ли токен (вошел ли пользователь)
    const token = localStorage.getItem('token');
    
    if (token) {
        // Если вошел — перекидываем на страницу профиля
        window.location.href = "profile.html";
        return;
    }
    
    // 2. Если не вошел — показываем модальное окно
    const authModal = document.getElementById('auth-modal');
    if (authModal) {
        // Если окно скрыто — показываем, если открыто — закрываем
        if (authModal.style.display === 'none' || authModal.style.display === '') {
            authModal.style.display = 'flex';
        } else {
            authModal.style.display = 'none';
        }
    }
}

function switchAuthMode() {
    isLoginMode = !isLoginMode;
    
    const title = document.getElementById('auth-title');
    const submitBtn = document.getElementById('auth-submit-btn');
    const toggleBtn = document.getElementById('auth-toggle-btn');
    
    if (title && submitBtn && toggleBtn) {
        if (isLoginMode) {
            title.textContent = "Вход";
            submitBtn.textContent = "Войти";
            toggleBtn.textContent = "Регистрация";
        } else {
            title.textContent = "Регистрация";
            submitBtn.textContent = "Создать аккаунт";
            toggleBtn.textContent = "Вход";
        }
        
        const errorEl = document.getElementById('auth-error');
        if (errorEl) errorEl.textContent = "";
    }
}

async function submitAuth() {
    const username = document.getElementById('auth-username').value.trim();
    const password = document.getElementById('auth-password').value;
    const errorEl = document.getElementById('auth-error');
    
    if (username.length < 3) return errorEl.textContent = "Логин от 3 символов";
    if (password.length < 4) return errorEl.textContent = "Пароль от 4 символов";
    errorEl.textContent = "";

    const endpoint = isLoginMode ? "/api/login" : "/api/register";
    
    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });
        
        let data;
        try { data = await response.json(); } catch (e) { throw new Error("Ошибка на сервере"); }

        if (response.ok) {
            if (isLoginMode) {
                localStorage.setItem("token", data.access_token);
                alert("Вы успешно вошли!");
                document.getElementById('auth-modal').style.display = 'none';
                window.location.reload();
            } else {
                alert("Регистрация успешна! Теперь войдите.");
                switchAuthMode(); 
            }
        } else {
            errorEl.textContent = data.detail || "Ошибка";
        }
    } catch (e) {
        errorEl.textContent = e.message || "Сервер не отвечает!";
    }
}