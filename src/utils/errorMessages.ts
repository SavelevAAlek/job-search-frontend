// Утилита для преобразования технических ошибок в понятные пользователю сообщения

export const getErrorMessage = (error: string): string => {
  // Ошибки валидации Gin
  if (error.includes("Field validation for 'Email' failed on the 'email' tag")) {
    return "Введите корректный email адрес";
  }
  
  if (error.includes("Field validation for 'Password' failed on the 'min' tag")) {
    return "Пароль должен содержать минимум 6 символов";
  }
  
  if (error.includes("Field validation for 'Name' failed on the 'required' tag")) {
    return "Имя обязательно для заполнения";
  }
  
  if (error.includes("Field validation for 'Email' failed on the 'required' tag")) {
    return "Email обязателен для заполнения";
  }
  
  if (error.includes("Field validation for 'Password' failed on the 'required' tag")) {
    return "Пароль обязателен для заполнения";
  }
  
  if (error.includes("Field validation for 'Title' failed on the 'required' tag")) {
    return "Название вакансии обязательно для заполнения";
  }
  
  if (error.includes("Field validation for 'Description' failed on the 'required' tag")) {
    return "Описание вакансии обязательно для заполнения";
  }
  
  if (error.includes("Field validation for 'Company' failed on the 'required' tag")) {
    return "Название компании обязательно для заполнения";
  }
  
  if (error.includes("Field validation for 'JobID' failed on the 'required' tag")) {
    return "Выберите вакансию для подачи заявки";
  }

  // Ошибки аутентификации
  if (error.includes("User already exists")) {
    return "Пользователь с таким email уже существует";
  }
  
  if (error.includes("Invalid credentials")) {
    return "Неверный email или пароль";
  }
  
  if (error.includes("User not authenticated")) {
    return "Необходимо войти в систему";
  }
  
  if (error.includes("User not found")) {
    return "Пользователь не найден";
  }

  // Ошибки вакансий
  if (error.includes("Job not found")) {
    return "Вакансия не найдена";
  }
  
  if (error.includes("Not authorized to update this job")) {
    return "У вас нет прав для редактирования этой вакансии";
  }
  
  if (error.includes("Not authorized to delete this job")) {
    return "У вас нет прав для удаления этой вакансии";
  }

  // Ошибки заявок
  if (error.includes("You have already applied for this job")) {
    return "Вы уже подавали заявку на эту вакансию";
  }
  
  if (error.includes("Failed to create application")) {
    return "Ошибка при создании заявки. Попробуйте еще раз";
  }

  // Ошибки создания/обновления
  if (error.includes("Failed to create user")) {
    return "Ошибка при создании пользователя. Попробуйте еще раз";
  }
  
  if (error.includes("Failed to create job")) {
    return "Ошибка при создании вакансии. Попробуйте еще раз";
  }
  
  if (error.includes("Failed to update job")) {
    return "Ошибка при обновлении вакансии. Попробуйте еще раз";
  }
  
  if (error.includes("Failed to delete job")) {
    return "Ошибка при удалении вакансии. Попробуйте еще раз";
  }
  
  if (error.includes("Failed to generate token")) {
    return "Ошибка авторизации. Попробуйте еще раз";
  }
  
  if (error.includes("Failed to hash password")) {
    return "Ошибка обработки пароля. Попробуйте еще раз";
  }

  // Ошибки доступа
  if (error.includes("Access denied")) {
    return "Доступ запрещен";
  }
  
  if (error.includes("Insufficient permissions")) {
    return "Недостаточно прав для выполнения этого действия";
  }
  
  if (error.includes("Only job seekers can apply for jobs")) {
    return "Только соискатели могут подавать заявки на вакансии";
  }

  // Сетевые ошибки
  if (error.includes("Network Error") || error.includes("fetch")) {
    return "Ошибка соединения. Проверьте подключение к интернету";
  }
  
  if (error.includes("timeout")) {
    return "Превышено время ожидания. Попробуйте еще раз";
  }
  
  if (error.includes("ERR_CONNECTION_REFUSED") || error.includes("ECONNREFUSED")) {
    return "Сервер недоступен. Убедитесь, что backend запущен на порту 8080";
  }
  
  if (error.includes("404")) {
    return "Сервер не найден. Убедитесь, что backend запущен";
  }
  
  if (error.includes("403")) {
    return "Доступ запрещен. Возможно, сервер не запущен или недоступен";
  }

  // Если не удалось распознать ошибку, возвращаем общее сообщение
  if (error.includes("Registration failed")) {
    return "Ошибка регистрации. Проверьте введенные данные";
  }
  
  if (error.includes("Login failed")) {
    return "Ошибка входа. Проверьте email и пароль";
  }

  // Для неизвестных ошибок возвращаем общее сообщение
  return "Произошла ошибка. Попробуйте еще раз";
};

// Функция для обработки ошибок из API ответов
export const handleApiError = (error: any): string => {
  // Если это объект ошибки axios
  if (error.response?.data?.error) {
    return getErrorMessage(error.response.data.error);
  }
  
  // Если это объект ошибки axios без data
  if (error.response?.status) {
    return getErrorMessage(`HTTP ${error.response.status}`);
  }
  
  // Если это строка
  if (typeof error === 'string') {
    return getErrorMessage(error);
  }
  
  // Если это объект с message
  if (error.message) {
    return getErrorMessage(error.message);
  }
  
  // Если это объект с code (например, ECONNREFUSED)
  if (error.code) {
    return getErrorMessage(error.code);
  }
  
  // Для неизвестных ошибок
  return "Произошла неизвестная ошибка. Попробуйте еще раз";
};
