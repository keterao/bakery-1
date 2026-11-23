// ==========================================
// ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
// ==========================================
let currentSelectedItem = null; // Товар, выбранный в блоке "detailed"
let cart = [];                  // Массив для хранения товаров в корзине

// ==========================================
// 1. ИНТЕРАКТИВНОЕ МЕНЮ (Клик по карточке)
// ==========================================
const cards = document.querySelectorAll('.grid__menu__card');
const detailedTitle = document.getElementById('detailed-title');
const detailedShort = document.getElementById('detailed-short-info');
const detailedPrice = document.getElementById('detailed-price');
const detailedFull = document.getElementById('detailed-full-info');
const detailedImg = document.getElementById('detailed-img');

// Проверяем, что мы на странице меню (карточки и блок деталей существуют)
if (cards.length > 0 && detailedTitle) {
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const title = card.getAttribute('data-title');
            const shortDesc = card.getAttribute('data-short-desc');
            const priceText = card.getAttribute('data-price');
            const fullDesc = card.getAttribute('data-desc');
            // Берем путь к ПОЛНОЙ картинке из data-атрибута
            const imgSrc = card.getAttribute('data-full-img');

            // Подставляем данные в блок показа
            detailedTitle.textContent = title;
            detailedShort.textContent = shortDesc;
            detailedPrice.textContent = `price: ${priceText}`;
            detailedFull.textContent = fullDesc;

            // Если картинка есть, меняем её
            if (imgSrc && detailedImg) {
                detailedImg.src = imgSrc;
            }

            // СОХРАНЯЕМ текущий товар в переменную, чтобы корзина знала, что добавлять
            currentSelectedItem = {
                id: card.getAttribute('data-id'),
                title: title,
                price: parseInt(priceText.replace(/\D/g, '')), // Очищаем от "₽" и оставляем число
                img: imgSrc
            };

            // Прокрутка наверх к деталям
            document.getElementById('detailed').scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// ==========================================
// 2. СОРТИРОВКА ПО ЦЕНЕ
// ==========================================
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

// ==========================================
// 3. ЛОГИКА КОРЗИНЫ (Add, Open, Delete, Clear)
// ==========================================
const btnAdd = document.getElementById('btn-add-to-cart');
const btnOpenCart = document.getElementById('btn-open-cart');
const modal = document.getElementById('cart-modal');
const btnClose = document.getElementById('btn-close-cart');
const btnConfirm = document.getElementById('btn-confirm-order');
const cartList = document.getElementById('cart-list');
const cartTotal = document.getElementById('cart-total');

// Функция отрисовки корзины
function renderCart() {
    if (!cartList || !cartTotal) return; // Защита, если элементов нет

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

// Добавление товара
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

// Открытие корзины
if (btnOpenCart && modal) {
    btnOpenCart.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("Корзина пуста!");
            return;
        }
        renderCart();
        modal.style.display = 'flex';
    });
}

// Удаление товара из корзины (делегирование событий)
if (cartList) {
    cartList.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const idToDelete = e.target.getAttribute('data-id');
            cart = cart.filter(item => item.id !== idToDelete);
            renderCart();

            if (cart.length === 0) {
                modal.style.display = 'none';
            }
        }
    });
}

// Кнопка "Отмена" (Очищает корзину и закрывает окно)
if (btnClose && modal) {
    btnClose.addEventListener('click', () => {
        modal.style.display = 'none'; // Сначала закрываем окно
        cart = [];                    // Очищаем массив
        renderCart();                 // Обнуляем интерфейс
    });
}

// Кнопка "Подтвердить заказ"
if (btnConfirm && modal) {
    btnConfirm.addEventListener('click', () => {
        alert("Заказ успешно оформлен! Мы свяжемся с вами.");
        cart = [];                    // Очищаем корзину
        modal.style.display = 'none'; // Закрываем окно
    });
}

// ==========================================
// 4. ВНЕШНЕЕ API (fetch) для главной страницы
// ==========================================
const apiText = document.getElementById('api-text');

if (apiText) {
    fetch('https://api.adviceslip.com/advice')
        .then(response => {
            if (!response.ok) {
                throw new Error('Ошибка сети');
            }
            return response.json();
        })
        .then(data => {
            apiText.textContent = `"${data.slip.advice}"`;
        })
        .catch(error => {
            console.error('Ошибка при загрузке API:', error);
            apiText.textContent = "Не удалось загрузить совет. Попробуйте позже.";
        });
}