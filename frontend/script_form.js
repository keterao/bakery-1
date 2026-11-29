document.addEventListener('submit', async function (event) {
    if (event.target.tagName.toLowerCase() === 'form') {
        event.preventDefault();

        const token = localStorage.getItem('token');
        if (!token) {
            alert("Для отправки формы необходимо войти в аккаунт!");
            if (typeof toggleAuth === 'function') toggleAuth();
            return;
        }

        const form = event.target;
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        const formData = new FormData(form);
        const dataObject = {};
        formData.forEach((value, key) => { dataObject[key] = value; });

        let endpoint = "/api/feedback";
        if (window.location.pathname.includes("booking")) endpoint = "/api/booking";
        if (window.location.pathname.includes("custom_order")) endpoint = "/api/custom-order";

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = "Отправка...";
        submitBtn.disabled = true;

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(dataObject)
            });
            const result = await response.json();

            if (response.ok) {
                alert(result.message || "Успешно отправлено!");
                form.reset();
            } else {
                if (response.status === 401) {
                    alert("Сессия истекла. Войдите заново.");
                    localStorage.removeItem('token');
                    window.location.reload();
                } else {
                    alert("Ошибка: " + result.detail);
                }
            }
        } catch (error) {
            alert("Ошибка сети. Сервер не отвечает.");
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    }
});