const token = localStorage.getItem('token');

if (!token) {
    alert("Вы не авторизованы!");
    window.location.href = "main_page.html";
}

async function loadProfile() {
    try {
        const response = await fetch('/api/my-data', {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!response.ok) {
            if (response.status === 401) {
                localStorage.removeItem('token');
                window.location.href = "main_page.html";
            }
            throw new Error("Ошибка загрузки");
        }

        const data = await response.json();
        document.getElementById('welcome-msg').textContent = `Привет, ${data.username}!`;

        const bookingsDiv = document.getElementById('my-bookings');
        if (data.bookings.length === 0) bookingsDiv.innerHTML = '<p class="text__info">Нет броней.</p>';
        data.bookings.forEach(b => {
            bookingsDiv.innerHTML += `<div class="grid__revies__item" style="padding: 15px;">
                <p><strong>Столик №${b.table_id}</strong></p>
                <p>${b.booking_date} в ${b.booking_time}</p>
            </div>`;
        });

        const menuDiv = document.getElementById('my-menu-orders');
        if (data.menu_orders.length === 0) menuDiv.innerHTML = '<p class="text__info">Нет заказов из меню.</p>';
        data.menu_orders.forEach(o => {
            menuDiv.innerHTML += `<div class="grid__revies__item" style="padding: 15px;">
                <p><strong>Сумма: ${o.total_price} ₽</strong></p>
                <p style="font-size: 14px;">${o.items}</p>
            </div>`;
        });

        const customDiv = document.getElementById('my-custom-orders');
        if (data.custom_orders.length === 0) customDiv.innerHTML = '<p class="text__info">Нет кастомных заказов.</p>';
        data.custom_orders.forEach(c => {
            customDiv.innerHTML += `<div class="grid__revies__item" style="padding: 15px;">
                <p><strong>Корж: ${c.cake_base}, ${c.layers} сл.</strong></p>
                <p style="font-size: 14px;">${c.details}</p>
            </div>`;
        });

    } catch (error) {
        console.error(error);
        alert("Не удалось загрузить профиль.");
    }
}

function logout() {
    localStorage.removeItem('token');
    window.location.href = "main_page.html";
}

loadProfile();