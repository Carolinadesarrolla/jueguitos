import type { SupportedLang } from "./user-profile";

export interface AccountLocaleDict {
    signIn: string;
    signOut: string;
    syncNow: string;
    syncing: string;
    synced: string;
    syncError: string;
    account: string;
    localOnly: string;
    editProfile: string;
    profileTitle: string;
    profileSubtitle: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    usernameLabel: string;
    usernamePlaceholder: string;
    usernameHint: string;
    bioLabel: string;
    bioPlaceholder: string;
    photoUrlLabel: string;
    photoUrlPlaceholder: string;
    photoUrlHint: string;
    useGooglePhoto: string;
    removePhoto: string;
    preferredLangLabel: string;
    googleEmailLabel: string;
    googleEmailHint: string;
    restoreFromGoogle: string;
    saveProfile: string;
    savingProfile: string;
    profileSaved: string;
    profileSaveError: string;
    cancel: string;
    close: string;
    errors: {
        nameRequired: string;
        nameTooLong: string;
        invalidUsername: string;
        bioTooLong: string;
        invalidPhotoUrl: string;
        invalidLang: string;
    };
}

export const LANGUAGE_NATIVE_NAMES: Record<SupportedLang, string> = {
    es: "Español",
    en: "English",
    de: "Deutsch",
    pl: "Polski",
    pt: "Português",
    ru: "Русский",
    uk: "Українська",
};

const ES: AccountLocaleDict = {
    signIn: "Entrar",
    signOut: "Cerrar sesión",
    syncNow: "Sincronizar ahora",
    syncing: "Sincronizando…",
    synced: "Progreso sincronizado",
    syncError: "No se pudo sincronizar",
    account: "Cuenta",
    localOnly: "Sincroniza tu progreso entre dispositivos",
    editProfile: "Editar perfil",
    profileTitle: "Editar perfil",
    profileSubtitle: "Personaliza los datos importados de tu cuenta de Google. Estos cambios se guardan en tu perfil privado.",
    displayNameLabel: "Nombre visible",
    displayNamePlaceholder: "Tu nombre o alias",
    usernameLabel: "Nombre de usuario (opcional)",
    usernamePlaceholder: "tu_usuario",
    usernameHint: "Solo letras, números, puntos, guiones y guiones bajos.",
    bioLabel: "Biografía corta (opcional)",
    bioPlaceholder: "Cuéntanos brevemente qué idiomas o juegos practicas…",
    photoUrlLabel: "Foto de perfil (URL https:// opcional)",
    photoUrlPlaceholder: "https://ejemplo.com/avatar.jpg",
    photoUrlHint: "Déjalo vacío para mostrar tu inicial.",
    useGooglePhoto: "Usar foto de Google",
    removePhoto: "Quitar foto",
    preferredLangLabel: "Idioma preferido",
    googleEmailLabel: "Correo de Google (solo lectura)",
    googleEmailHint: "Este correo viene de Google y no se guarda en la base de datos.",
    restoreFromGoogle: "Restaurar de Google",
    saveProfile: "Guardar cambios",
    savingProfile: "Guardando…",
    profileSaved: "Perfil actualizado correctamente.",
    profileSaveError: "No se pudieron guardar los cambios.",
    cancel: "Cancelar",
    close: "Cerrar",
    errors: {
        nameRequired: "El nombre visible no puede estar vacío.",
        nameTooLong: "El nombre visible no puede superar los 100 caracteres.",
        invalidUsername: "El usuario solo admite hasta 30 letras, números, puntos o guiones.",
        bioTooLong: "La biografía no puede superar los 160 caracteres.",
        invalidPhotoUrl: "La URL de la foto debe empezar por https:// o estar vacía.",
        invalidLang: "Idioma no válido.",
    },
};

const EN: AccountLocaleDict = {
    signIn: "Sign in",
    signOut: "Sign out",
    syncNow: "Sync now",
    syncing: "Syncing…",
    synced: "Progress synced",
    syncError: "Sync failed",
    account: "Account",
    localOnly: "Sync your progress across devices",
    editProfile: "Edit profile",
    profileTitle: "Edit profile",
    profileSubtitle: "Customize the details imported from your Google account. Changes are saved to your private profile.",
    displayNameLabel: "Display name",
    displayNamePlaceholder: "Your name or nickname",
    usernameLabel: "Username (optional)",
    usernamePlaceholder: "your_username",
    usernameHint: "Letters, numbers, dots, dashes, and underscores only.",
    bioLabel: "Short bio (optional)",
    bioPlaceholder: "A short note about the languages or games you practice…",
    photoUrlLabel: "Profile photo (optional https:// URL)",
    photoUrlPlaceholder: "https://example.com/avatar.jpg",
    photoUrlHint: "Leave blank to show your initial.",
    useGooglePhoto: "Use Google photo",
    removePhoto: "Remove photo",
    preferredLangLabel: "Preferred language",
    googleEmailLabel: "Google email (read-only)",
    googleEmailHint: "Provided by Google Sign-In and not stored in the database.",
    restoreFromGoogle: "Restore from Google",
    saveProfile: "Save changes",
    savingProfile: "Saving…",
    profileSaved: "Profile updated successfully.",
    profileSaveError: "Could not save profile changes.",
    cancel: "Cancel",
    close: "Close",
    errors: {
        nameRequired: "Display name cannot be empty.",
        nameTooLong: "Display name cannot exceed 100 characters.",
        invalidUsername: "Username allows up to 30 letters, numbers, dots, or dashes.",
        bioTooLong: "Bio cannot exceed 160 characters.",
        invalidPhotoUrl: "Photo URL must start with https:// or be empty.",
        invalidLang: "Invalid language.",
    },
};

const DE: AccountLocaleDict = {
    signIn: "Anmelden",
    signOut: "Abmelden",
    syncNow: "Jetzt synchronisieren",
    syncing: "Synchronisiere…",
    synced: "Fortschritt synchronisiert",
    syncError: "Synchronisation fehlgeschlagen",
    account: "Konto",
    localOnly: "Fortschritt geräteübergreifend sichern",
    editProfile: "Profil bearbeiten",
    profileTitle: "Profil bearbeiten",
    profileSubtitle: "Passe die aus deinem Google-Konto importierten Daten an. Änderungen werden privat gespeichert.",
    displayNameLabel: "Anzeigename",
    displayNamePlaceholder: "Dein Name oder Spitzname",
    usernameLabel: "Benutzername (optional)",
    usernamePlaceholder: "dein_name",
    usernameHint: "Nur Buchstaben, Zahlen, Punkte, Bindestriche und Unterstriche.",
    bioLabel: "Kurze Biografie (optional)",
    bioPlaceholder: "Welche Sprachen oder Spiele übst du gerade…",
    photoUrlLabel: "Profilbild (optionale https://-URL)",
    photoUrlPlaceholder: "https://beispiel.de/avatar.jpg",
    photoUrlHint: "Leer lassen, um deine Initiale anzuzeigen.",
    useGooglePhoto: "Google-Foto verwenden",
    removePhoto: "Foto entfernen",
    preferredLangLabel: "Bevorzugte Sprache",
    googleEmailLabel: "Google-E-Mail (schreibgeschützt)",
    googleEmailHint: "Kommt von Google und wird nicht in der Datenbank gespeichert.",
    restoreFromGoogle: "Von Google wiederherstellen",
    saveProfile: "Änderungen speichern",
    savingProfile: "Speichere…",
    profileSaved: "Profil erfolgreich aktualisiert.",
    profileSaveError: "Änderungen konnten nicht gespeichert werden.",
    cancel: "Abbrechen",
    close: "Schließen",
    errors: {
        nameRequired: "Der Anzeigename darf nicht leer sein.",
        nameTooLong: "Der Anzeigename darf höchstens 100 Zeichen lang sein.",
        invalidUsername: "Max. 30 Buchstaben, Zahlen, Punkte oder Binde-/Unterstriche.",
        bioTooLong: "Die Biografie darf höchstens 160 Zeichen lang sein.",
        invalidPhotoUrl: "Die Bild-URL muss mit https:// beginnen oder leer sein.",
        invalidLang: "Ungültige Sprache.",
    },
};

const PL: AccountLocaleDict = {
    signIn: "Zaloguj",
    signOut: "Wyloguj",
    syncNow: "Synchronizuj teraz",
    syncing: "Synchronizacja…",
    synced: "Postęp zsynchronizowany",
    syncError: "Błąd synchronizacji",
    account: "Konto",
    localOnly: "Synchronizuj postęp między urządzeniami",
    editProfile: "Edytuj profil",
    profileTitle: "Edytuj profil",
    profileSubtitle: "Dostosuj dane zaimportowane z konta Google. Zmiany są zapisywane w Twoim prywatnym profilu.",
    displayNameLabel: "Nazwa wyświetlana",
    displayNamePlaceholder: "Twoje imię lub pseudonim",
    usernameLabel: "Nazwa użytkownika (opcjonalnie)",
    usernamePlaceholder: "twoja_nazwa",
    usernameHint: "Tylko litery, cyfry, kropki, myślniki i podkreślenia.",
    bioLabel: "Krótki opis (opcjonalnie)",
    bioPlaceholder: "Napisz krótko, jakie języki lub gry ćwiczysz…",
    photoUrlLabel: "Zdjęcie profilowe (opcjonalny adres https://)",
    photoUrlPlaceholder: "https://przyklad.pl/avatar.jpg",
    photoUrlHint: "Pozostaw puste, aby wyświetlać inicjał.",
    useGooglePhoto: "Użyj zdjęcia Google",
    removePhoto: "Usuń zdjęcie",
    preferredLangLabel: "Preferowany język",
    googleEmailLabel: "E-mail Google (tylko do odczytu)",
    googleEmailHint: "Pochodzi z konta Google i nie jest zapisywany w bazie danych.",
    restoreFromGoogle: "Przywróć z Google",
    saveProfile: "Zapisz zmiany",
    savingProfile: "Zapisywanie…",
    profileSaved: "Profil został zaktualizowany.",
    profileSaveError: "Nie udało się zapisać zmian.",
    cancel: "Anuluj",
    close: "Zamknij",
    errors: {
        nameRequired: "Nazwa wyświetlana nie może być pusta.",
        nameTooLong: "Nazwa wyświetlana może mieć maksymalnie 100 znaków.",
        invalidUsername: "Dozwolone do 30 liter, cyfr, kropek lub myślników.",
        bioTooLong: "Opis może mieć maksymalnie 160 znaków.",
        invalidPhotoUrl: "Adres zdjęcia musi zaczynać się od https:// lub być pusty.",
        invalidLang: "Nieprawidłowy język.",
    },
};

const PT: AccountLocaleDict = {
    signIn: "Entrar",
    signOut: "Terminar sessão",
    syncNow: "Sincronizar agora",
    syncing: "A sincronizar…",
    synced: "Progresso sincronizado",
    syncError: "Falha ao sincronizar",
    account: "Conta",
    localOnly: "Sincroniza o teu progresso entre dispositivos",
    editProfile: "Editar perfil",
    profileTitle: "Editar perfil",
    profileSubtitle: "Personaliza os dados importados da tua conta Google. As alterações ficam guardadas no teu perfil privado.",
    displayNameLabel: "Nome visível",
    displayNamePlaceholder: "O teu nome ou alcunha",
    usernameLabel: "Nome de utilizador (opcional)",
    usernamePlaceholder: "o_teu_nome",
    usernameHint: "Apenas letras, números, pontos, hífenes e sublinhados.",
    bioLabel: "Biografia curta (opcional)",
    bioPlaceholder: "Conta brevemente que idiomas ou jogos praticas…",
    photoUrlLabel: "Foto de perfil (URL https:// opcional)",
    photoUrlPlaceholder: "https://exemplo.com/avatar.jpg",
    photoUrlHint: "Deixa em branco para mostrar a tua inicial.",
    useGooglePhoto: "Usar foto do Google",
    removePhoto: "Remover foto",
    preferredLangLabel: "Idioma preferido",
    googleEmailLabel: "E-mail do Google (só leitura)",
    googleEmailHint: "Vem da conta Google e não é guardado na base de dados.",
    restoreFromGoogle: "Restaurar do Google",
    saveProfile: "Guardar alterações",
    savingProfile: "A guardar…",
    profileSaved: "Perfil atualizado com sucesso.",
    profileSaveError: "Não foi possível guardar as alterações.",
    cancel: "Cancelar",
    close: "Fechar",
    errors: {
        nameRequired: "O nome visível não pode estar vazio.",
        nameTooLong: "O nome visível não pode ultrapassar 100 caracteres.",
        invalidUsername: "O utilizador admite até 30 letras, números, pontos ou hífenes.",
        bioTooLong: "A biografia não pode ultrapassar 160 caracteres.",
        invalidPhotoUrl: "A URL da foto deve começar por https:// ou estar vazia.",
        invalidLang: "Idioma inválido.",
    },
};

const RU: AccountLocaleDict = {
    signIn: "Войти",
    signOut: "Выйти",
    syncNow: "Синхронизировать",
    syncing: "Синхронизация…",
    synced: "Прогресс сохранён в облаке",
    syncError: "Ошибка синхронизации",
    account: "Аккаунт",
    localOnly: "Синхронизация между устройствами",
    editProfile: "Редактировать профиль",
    profileTitle: "Редактировать профиль",
    profileSubtitle: "Измените данные, импортированные из Google. Изменения сохраняются в вашем личном профиле.",
    displayNameLabel: "Отображаемое имя",
    displayNamePlaceholder: "Ваше имя или ник",
    usernameLabel: "Имя пользователя (необязательно)",
    usernamePlaceholder: "ваш_ник",
    usernameHint: "Только латинские буквы, цифры, точки, дефисы и подчёркивания.",
    bioLabel: "Короткое описание (необязательно)",
    bioPlaceholder: "Какие языки или игры вы сейчас практикуете…",
    photoUrlLabel: "Фото профиля (ссылка https://, необязательно)",
    photoUrlPlaceholder: "https://example.com/avatar.jpg",
    photoUrlHint: "Оставьте пустым, чтобы показывать инициал.",
    useGooglePhoto: "Взять фото из Google",
    removePhoto: "Убрать фото",
    preferredLangLabel: "Предпочитаемый язык",
    googleEmailLabel: "Почта Google (только чтение)",
    googleEmailHint: "Берётся из Google и не сохраняется в базе данных.",
    restoreFromGoogle: "Сбросить к данным Google",
    saveProfile: "Сохранить изменения",
    savingProfile: "Сохранение…",
    profileSaved: "Профиль успешно обновлён.",
    profileSaveError: "Не удалось сохранить изменения.",
    cancel: "Отмена",
    close: "Закрыть",
    errors: {
        nameRequired: "Отображаемое имя не может быть пустым.",
        nameTooLong: "Имя не может быть длиннее 100 символов.",
        invalidUsername: "До 30 латинских букв, цифр, точек, дефисов или подчёркиваний.",
        bioTooLong: "Описание не может быть длиннее 160 символов.",
        invalidPhotoUrl: "Ссылка должна начинаться с https:// или быть пустой.",
        invalidLang: "Недопустимый язык.",
    },
};

const UK: AccountLocaleDict = {
    signIn: "Увійти",
    signOut: "Вийти",
    syncNow: "Синхронізувати",
    syncing: "Синхронізація…",
    synced: "Прогрес синхронізовано",
    syncError: "Помилка синхронізації",
    account: "Акаунт",
    localOnly: "Синхронізація між пристроями",
    editProfile: "Редагувати профіль",
    profileTitle: "Редагувати профіль",
    profileSubtitle: "Змініть дані, імпортовані з Google. Зміни зберігаються у вашому приватному профілі.",
    displayNameLabel: "Відображуване ім’я",
    displayNamePlaceholder: "Ваше ім’я або псевдонім",
    usernameLabel: "Ім’я користувача (необов’язково)",
    usernamePlaceholder: "ваш_нік",
    usernameHint: "Лише латинські літери, цифри, крапки, дефіси та підкреслення.",
    bioLabel: "Короткий опис (необов’язково)",
    bioPlaceholder: "Які мови чи ігри ви зараз практикуєте…",
    photoUrlLabel: "Фото профілю (посилання https://, необов’язково)",
    photoUrlPlaceholder: "https://example.com/avatar.jpg",
    photoUrlHint: "Залиште порожнім, щоб показувати ініціал.",
    useGooglePhoto: "Взяти фото з Google",
    removePhoto: "Прибрати фото",
    preferredLangLabel: "Бажана мова",
    googleEmailLabel: "Пошта Google (лише читання)",
    googleEmailHint: "Береться з Google і не зберігається в базі даних.",
    restoreFromGoogle: "Відновити з Google",
    saveProfile: "Зберегти зміни",
    savingProfile: "Збереження…",
    profileSaved: "Профіль успішно оновлено.",
    profileSaveError: "Не вдалося зберегти зміни.",
    cancel: "Скасувати",
    close: "Закрити",
    errors: {
        nameRequired: "Відображуване ім’я не може бути порожнім.",
        nameTooLong: "Ім’я не може перевищувати 100 символів.",
        invalidUsername: "До 30 латинських літер, цифр, крапок, дефісів чи підкреслень.",
        bioTooLong: "Опис не може перевищувати 160 символів.",
        invalidPhotoUrl: "Посилання має починатися з https:// або бути порожнім.",
        invalidLang: "Некоректна мова.",
    },
};

export const ACCOUNT_I18N: Record<SupportedLang, AccountLocaleDict> = {
    es: ES,
    en: EN,
    de: DE,
    pl: PL,
    pt: PT,
    ru: RU,
    uk: UK,
};
