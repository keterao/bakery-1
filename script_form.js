document.addEventListener('submit', function (event) {
    // Проверяем, что событие произошло именно на теге <form>
    if (event.target.tagName.toLowerCase() === 'form') {

        // 1. Останавливаем перезагрузку страницы и отправку на сервер
        event.preventDefault();
        event.stopPropagation();

        const form = event.target;

        // 2. Проверяем валидность (все ли required-поля заполнены)
        if (!form.checkValidity()) {
            // Если что-то не заполнено, браузер покажет свои стандартные подсказки
            form.reportValidity();
            return;
        }

        // 3. Собираем данные из формы
        const formData = new FormData(form);
        const dataObject = {};
        formData.forEach((value, key) => {
            dataObject[key] = value;
        });

        // 4. Выводим в консоль (для проверки на защите)
        console.log('Форма перехвачена! Данные:', dataObject);

        // 5. Показываем сообщение
        alert('Спасибо! Форма отправлена.');

        // 6. Очищаем форму
        form.reset();
    }
});