document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const openFormBtn = document.getElementById('openFormBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const feedbackModal = document.getElementById('feedbackModal');
    const feedbackForm = document.getElementById('feedbackForm');
    const clearFormBtn = document.getElementById('clearFormBtn');
    const formStatus = document.getElementById('formStatus');
    
    // Поля формы
    const formFields = {
        fullName: document.getElementById('fullName'),
        email: document.getElementById('email'),
        phone: document.getElementById('phone'),
        organization: document.getElementById('organization'),
        message: document.getElementById('message'),
        agree: document.getElementById('agree')
    };
    
    // Ключ для LocalStorage
    const STORAGE_KEY = 'feedbackFormData';
    
    // URL для отправки формы (используем Formspree для демонстрации)
    // Замените на свой endpoint от formcarry.com или slapform.com
    const FORM_SUBMIT_URL = 'https://formcarry.com/s/yLL7esgGx3p';
    
    // Состояние формы
    let isFormOpen = false;
    
    // ==================== Управление модальным окном ====================
    
    // Открытие модального окна
    function openModal() {
        feedbackModal.style.display = 'block';
        document.body.style.overflow = 'hidden'; // Блокируем прокрутку страницы
        isFormOpen = true;
        
        // Изменяем URL с помощью History API
        const modalState = { modalOpen: true };
        const modalTitle = 'Форма обратной связи';
        const modalUrl = '#feedback-form';
        
        history.pushState(modalState, modalTitle, modalUrl);
        
        // Восстанавливаем сохраненные данные
        restoreFormData();
    }
    
    // Закрытие модального окна
    function closeModal() {
        feedbackModal.style.display = 'none';
        document.body.style.overflow = 'auto'; // Разрешаем прокрутку страницы
        isFormOpen = false;
        
        // Восстанавливаем исходный URL
        if (history.state && history.state.modalOpen) {
            history.back();
        } else {
            history.replaceState(null, '', window.location.pathname);
        }
        
        // Скрываем статус отправки
        formStatus.style.display = 'none';
    }
    
    // Обработчики событий для открытия/закрытия модального окна
    openFormBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    
    // Закрытие модального окна при клике вне формы
    feedbackModal.addEventListener('click', function(event) {
        if (event.target === feedbackModal) {
            closeModal();
        }
    });
    
    // Обработка нажатия кнопки "Назад" в браузере
    window.addEventListener('popstate', function(event) {
        if (isFormOpen) {
            closeModal();
        }
    });
    
    // ==================== Работа с LocalStorage ====================
    
    // Сохранение данных формы в LocalStorage
    function saveFormData() {
        const formData = {
            fullName: formFields.fullName.value,
            email: formFields.email.value,
            phone: formFields.phone.value,
            organization: formFields.organization.value,
            message: formFields.message.value,
            agree: formFields.agree.checked
        };
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
    }
    
    // Восстановление данных формы из LocalStorage
    function restoreFormData() {
        const savedData = localStorage.getItem(STORAGE_KEY);
        
        if (savedData) {
            try {
                const formData = JSON.parse(savedData);
                
                formFields.fullName.value = formData.fullName || '';
                formFields.email.value = formData.email || '';
                formFields.phone.value = formData.phone || '';
                formFields.organization.value = formData.organization || '';
                formFields.message.value = formData.message || '';
                formFields.agree.checked = formData.agree || false;
            } catch (error) {
                console.error('Ошибка при восстановлении данных:', error);
            }
        }
    }
    
    // Очистка данных формы и LocalStorage
    function clearFormData() {
        // Очищаем поля формы
        formFields.fullName.value = '';
        formFields.email.value = '';
        formFields.phone.value = '';
        formFields.organization.value = '';
        formFields.message.value = '';
        formFields.agree.checked = false;
        
        // Очищаем LocalStorage
        localStorage.removeItem(STORAGE_KEY);
        
        // Показываем подтверждение
        showFormStatus('Форма очищена. Все сохраненные данные удалены.', 'success');
    }
    
    // Слушатели событий для автосохранения
    formFields.fullName.addEventListener('input', saveFormData);
    formFields.email.addEventListener('input', saveFormData);
    formFields.phone.addEventListener('input', saveFormData);
    formFields.organization.addEventListener('input', saveFormData);
    formFields.message.addEventListener('input', saveFormData);
    formFields.agree.addEventListener('change', saveFormData);
    
    // Обработчик кнопки очистки
    clearFormBtn.addEventListener('click', clearFormData);
    
    // ==================== Отправка формы ====================
    
    // Показать статус отправки формы
    function showFormStatus(message, type) {
        formStatus.textContent = message;
        formStatus.className = 'form-status ' + type;
        formStatus.style.display = 'block';
        
        // Автоматически скрыть сообщение через 5 секунд
        if (type === 'success') {
            setTimeout(() => {
                formStatus.style.display = 'none';
            }, 5000);
        }
    }
    
    // Валидация формы
    function validateForm() {
        // Проверка обязательных полей
        if (!formFields.fullName.value.trim()) {
            showFormStatus('Пожалуйста, введите ваше ФИО', 'error');
            formFields.fullName.focus();
            return false;
        }
        
        if (!formFields.email.value.trim()) {
            showFormStatus('Пожалуйста, введите ваш Email', 'error');
            formFields.email.focus();
            return false;
        }
        
        // Простая валидация email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formFields.email.value)) {
            showFormStatus('Пожалуйста, введите корректный Email адрес', 'error');
            formFields.email.focus();
            return false;
        }
        
        if (!formFields.message.value.trim()) {
            showFormStatus('Пожалуйста, введите ваше сообщение', 'error');
            formFields.message.focus();
            return false;
        }
        
        if (!formFields.agree.checked) {
            showFormStatus('Необходимо согласие с политикой обработки персональных данных', 'error');
            formFields.agree.focus();
            return false;
        }
        
        return true;
    }
    
    // Отправка формы
    async function submitForm(event) {
        event.preventDefault();
        
        // Валидация формы
        if (!validateForm()) {
            return;
        }
        
        // Показать состояние загрузки
        const submitBtn = feedbackForm.querySelector('.btn-submit');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Отправка...';
        submitBtn.disabled = true;
        
        // Подготовка данных для отправки
        const formData = {
            fullName: formFields.fullName.value,
            email: formFields.email.value,
            phone: formFields.phone.value || 'Не указан',
            organization: formFields.organization.value || 'Не указана',
            message: formFields.message.value,
            timestamp: new Date().toISOString()
        };
        
        try {
            // Отправка данных на сервер с помощью Fetch API
            const response = await fetch(FORM_SUBMIT_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            if (response.ok) {
                // Успешная отправка
                showFormStatus('Сообщение успешно отправлено! Мы свяжемся с вами в ближайшее время.', 'success');
                
                // Очищаем форму и LocalStorage
                clearFormData();
                
                // Закрываем модальное окно через 3 секунды
                setTimeout(() => {
                    closeModal();
                }, 3000);
            } else {
                // Ошибка сервера
                throw new Error(`Ошибка сервера: ${response.status}`);
            }
        } catch (error) {
            // Ошибка сети или другая ошибка
            console.error('Ошибка при отправке формы:', error);
            showFormStatus('Произошла ошибка при отправке формы. Пожалуйста, попробуйте еще раз.', 'error');
        } finally {
            // Восстановить кнопку отправки
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        }
    }
    
    // Обработчик отправки формы
    feedbackForm.addEventListener('submit', submitForm);
    
    // ==================== Дополнительные функции ====================
    
    // Маска для телефона (простая реализация)
    formFields.phone.addEventListener('input', function(event) {
        let value = event.target.value.replace(/\D/g, '');
        
        if (value.length > 0) {
            value = '+7 (' + value.substring(1, 4) + ') ' + value.substring(4, 7) + '-' + value.substring(7, 9) + '-' + value.substring(9, 11);
            value = value.replace(/-\)$|-\s$|\)\s$|\(\s$/g, '').trim();
        }
        
        event.target.value = value;
    });
    
    // Обработка клавиши Escape для закрытия модального окна
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && isFormOpen) {
            closeModal();
        }
    });
    
    // Инициализация при загрузке страницы
    console.log('Форма обратной связи инициализирована. Готово к работе!');

});
