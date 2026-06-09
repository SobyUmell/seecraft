import type { Locale } from "./locales"

const en = {
  loadingSession: "Loading session...",
  signOut: "Sign out",
  retry: "Retry",
  save: "Save",
  saving: "Saving...",
  cancel: "Cancel",
  delete: "Delete",
  deleting: "Deleting...",
  edit: "Edit",
  open: "Open",
  feedback: "Feedback",
  sortAsc: " asc",
  sortDesc: " desc",
  authSignIn: "Sign in",
  authCreateAccount: "Create account",
  authSigningIn: "Signing in...",
  authCreatingAccount: "Creating account...",
  authAuthenticationFailed: "Authentication failed",
  authDisplayName: "Display name",
  authEmailAddress: "Email address",
  authPassword: "Password",
  authEnterPassword: "Enter your password",
  authPasswordMin: "At least 8 characters",
  authHidePassword: "Hide password",
  authShowPassword: "Show password",
  authDontHaveAccount: "Don't have an account?",
  authAlreadyHaveAccount: "Already have an account?",
  authRegister: "Register",
  previewLoading: "Loading preview...",
  previewUnavailable: "Preview unavailable",
  previewUnavailableDescription:
    "This project is not published or does not exist.",
  feedbackPageTitle: "Project Feedback",
  feedbackLoadingProject: "Loading project...",
  feedbackBackToEditor: "Back to editor",
  feedbackLoading: "Loading feedback...",
  feedbackUnavailable: "Feedback unavailable",
  feedbackCouldNotLoad: "Could not load feedback.",
  feedbackTotalSubmissions: "Total submissions",
  feedbackFieldsCaptured: "Fields captured",
  feedbackLatestResponse: "Latest response",
  feedbackNoDataYet: "No data yet",
  feedbackSubmissionsThisWeek: "Submissions this week",
  feedbackSubmissionsThisWeekDescription:
    "Daily form submissions for the last 7 days.",
  feedbackMostUsedFields: "Most used fields",
  feedbackMostUsedFieldsDescription:
    "How often each input key appears in feedback.",
  feedbackResponses: "Responses",
  feedbackResponsesDescription: "Raw feedback submitted from published forms.",
  feedbackSubmitted: "Submitted",
  feedbackData: "Data",
  feedbackNone: "No feedback submitted yet.",
  chartSubmissions: "Submissions",
  chartResponses: "Responses",
  projectsTitle: "Projects",
  projectsDescription: "Search, sort, edit, and delete your projects.",
  projectNew: "New project",
  projectCreating: "Creating...",
  projectsSearchPlaceholder: "Search projects...",
  projectsRows: "Rows",
  projectTitle: "Title",
  projectDescription: "Description",
  projectStatus: "Status",
  projectUpdated: "Updated",
  projectCreated: "Created",
  projectActions: "Actions",
  projectNoDescription: "No description",
  projectPublished: "Published",
  projectDraft: "Draft",
  projectNoProjectsFound: "No projects found.",
  projectsShowing: (visible: number, total: number) =>
    `Showing ${visible} of ${total} ${total === 1 ? "project" : "projects"}`,
  paginationPrevious: "Previous",
  paginationNext: "Next",
  paginationPageOf: (page: number, total: number) => `Page ${page} of ${total}`,
  projectUntitled: (index: number) => `Untitled ${index}`,
  projectTitleTooShort: "Project title must be at least 2 characters.",
  projectUpdatedMessage: "Project updated",
  projectDeletedMessage: "Project deleted",
  projectCouldNotUpdate: "Could not update project",
  projectCouldNotDelete: "Could not delete project",
  projectDeleteConfirm: (title: string) => `Delete "${title}"?`,
  projectPublishedMessage: "Project published",
  projectUnpublishedMessage: "Project unpublished",
  projectPublishActionFailed: "Publish action failed",
  previewLinkCopied: "Preview link copied",
  previewLinkCopyFailed: "Could not copy link",
  projectLive: "Live",
  projectPublish: "Publish",
  projectCopyLink: "Copy link",
  projectsLoading: "Loading projects...",
  projectsLoadingDescription: "Preparing your workspace",
  projectsLoadFailed: "Could not load projects",
  projectsLoadFailedDescription:
    "Check your API connection and database, then retry.",
  projectsEmptyTitle: "No projects yet",
  projectsEmptyDescription: "Create your first project to start editing.",
  projectCreateFirst: "Create first project",
  projectEditTitle: "Edit project",
  projectEditDescription: "Update the project name and description.",
  projectName: "Project name",
  projectUnavailable: "Project unavailable",
  projectUnavailableDescription:
    "This project could not be loaded. Return to the projects list and pick another project.",
  projectLoading: "Loading project...",
  projectLoadingDescription:
    "Fetching the saved canvas before opening the editor.",
  projectContentUnavailable: "Project content unavailable",
  projectContentUnavailableDescription:
    "This project loaded, but its saved canvas content is not a valid editor document.",
  defaultHeroText: "Start editing your landing page",
  defaultCtaText: "Call to action",
  pageCanvas: "Page canvas",
  surfaceVisual: "Visual",
  surfaceLogical: "Logical",
  undo: "Undo",
  redo: "Redo",
  toolboxInsert: "Insert",
  toolboxStyle: "Style",
  toolboxSelectCanvas: "Select a canvas to add components.",
  insertHeading: "Heading",
  insertParagraph: "Paragraph",
  insertButton: "Button",
  insertInput: "Input",
  insertImage: "Image",
  insertVideo: "Video",
  insertSection: "Section",
  insertForm: "Form",
  insertHeadingText: "Heading",
  insertParagraphText: "Paragraph text",
  insertButtonText: "Button",
  insertEmailPlaceholder: "Your email",
  insertMessagePlaceholder: "Message",
  insertSendFeedback: "Send feedback",
  viewportDesktop: "Desktop",
  viewportTablet: "Tablet",
  viewportMobile: "Mobile",
  styleAlignment: "Alignment",
  styleAuto: "Auto",
  styleStart: "Start",
  styleCenter: "Center",
  styleEnd: "End",
  styleStretch: "Stretch",
  styleDirection: "Direction",
  styleColumn: "Column",
  styleRow: "Row",
  styleText: "Text",
  styleFontSize: "Font size",
  styleTextColor: "Text color",
  styleFontFamily: "Font family",
  styleFontWeight: "Font weight",
  styleWeightRegular: "Regular",
  styleWeightMedium: "Medium",
  styleWeightSemibold: "Semibold",
  styleWeightBold: "Bold",
  styleTextAlignment: "Text alignment",
  styleLeft: "Left",
  styleRight: "Right",
  styleLineHeight: "Line height",
  styleLetterSpacing: "Letter spacing",
  styleFullWidth: "Full width",
  styleWidth: "Width",
  styleMinWidth: "Min width",
  styleMaxWidth: "Max width",
  styleLabel: "Label",
  styleVariant: "Variant",
  styleVariantDefault: "Default",
  styleVariantOutline: "Outline",
  styleVariantSecondary: "Secondary",
  styleBackgroundColor: "Background color",
  styleCornerRadius: "Corner radius",
  styleHorizontalPadding: "Horizontal padding",
  styleVerticalPadding: "Vertical padding",
  stylePlaceholder: "Placeholder",
  styleInputDefault: "Input",
  styleFeedbackKey: "Feedback key",
  styleBorderColor: "Border color",
  styleSourceUrl: "Source URL",
  styleAltText: "Alt text",
  styleDescribeImage: "Describe the image",
  styleObjectFit: "Object fit",
  styleObjectFitCover: "Cover",
  styleObjectFitContain: "Contain",
  styleObjectFitFill: "Fill",
  stylePadding: "Padding",
  styleContentAlignment: "Content alignment",
  styleGap: "Gap",
  styleMinHeight: "Min height",
  styleClearViewportOverrides: (viewport: string) =>
    `Clear ${viewport} overrides`,
  styleSelectElementHint:
    "Select something on the canvas to tune content, colors, spacing, and responsive overrides.",
  nodeElement: "Element",
  nodeText: "Text",
  nodeButton: "Button",
  nodeInput: "Input",
  nodeForm: "Form",
  nodeCanvas: "Canvas",
  nodeImage: "Image",
  nodeVideo: "Video",
  nodeKindElement: "element",
  nodeKindText: "text",
  nodeKindButton: "button",
  nodeKindInput: "input",
  nodeKindForm: "form",
  nodeKindCanvas: "canvas",
  nodeKindImage: "image",
  nodeKindVideo: "video",
  nodeActions: (label: string) => `${label} actions`,
  nodeDuplicate: "Duplicate",
  workflowEndpoint: (kind: string) => `${kind} endpoint`,
  workflowAddEvent: "Add event",
  workflowUserEvent: "User event",
  workflowClickLogic: "Click logic",
  workflowEvent: "Event",
  workflowClick: "Click",
  workflowRemoveEvent: "Remove event",
  workflowAddClickEvent: "Add click event",
  uploadImage: "Upload an image",
  uploadVideo: "Upload a video",
  uploadedImageAlt: "Uploaded image",
  rendererDefaultText: "Text",
  rendererDefaultButton: "Button",
  rendererDefaultInput: "Input",
  rendererPreviewFormsDisabled: "Preview forms do not submit.",
  rendererSending: "Sending...",
  rendererFeedbackSent: "Feedback sent",
  rendererFeedbackSentStatus: "Feedback sent.",
  rendererFeedbackSendFailed: "Could not send feedback",
  rendererFeedbackSendFailedStatus: "Could not send feedback.",
  projectsSidebarNew: "New",
  projectsSidebarUpdated: (date: string) => `Updated ${date}`,
} as const

type TranslationShape<T> = {
  [Key in keyof T]: T[Key] extends (...args: infer Args) => string
    ? (...args: Args) => string
    : string
}

export type Messages = TranslationShape<typeof en>

function getRussianProjectNoun(count: number) {
  const absoluteCount = Math.abs(count)
  const lastTwoDigits = absoluteCount % 100
  const lastDigit = absoluteCount % 10

  if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
    return "проектов"
  }

  if (lastDigit === 1) {
    return "проект"
  }

  if (lastDigit >= 2 && lastDigit <= 4) {
    return "проекта"
  }

  return "проектов"
}

const ru: Messages = {
  loadingSession: "Загрузка сессии...",
  signOut: "Выйти",
  retry: "Повторить",
  save: "Сохранить",
  saving: "Сохранение...",
  cancel: "Отмена",
  delete: "Удалить",
  deleting: "Удаление...",
  edit: "Изменить",
  open: "Открыть",
  feedback: "Отзывы",
  sortAsc: " возр.",
  sortDesc: " убыв.",
  authSignIn: "Войти",
  authCreateAccount: "Создать аккаунт",
  authSigningIn: "Вход...",
  authCreatingAccount: "Создание аккаунта...",
  authAuthenticationFailed: "Ошибка аутентификации",
  authDisplayName: "Отображаемое имя",
  authEmailAddress: "Email",
  authPassword: "Пароль",
  authEnterPassword: "Введите пароль",
  authPasswordMin: "Минимум 8 символов",
  authHidePassword: "Скрыть пароль",
  authShowPassword: "Показать пароль",
  authDontHaveAccount: "Нет аккаунта?",
  authAlreadyHaveAccount: "Уже есть аккаунт?",
  authRegister: "Зарегистрироваться",
  previewLoading: "Загрузка предпросмотра...",
  previewUnavailable: "Предпросмотр недоступен",
  previewUnavailableDescription:
    "Этот проект не опубликован или не существует.",
  feedbackPageTitle: "Отзывы проекта",
  feedbackLoadingProject: "Загрузка проекта...",
  feedbackBackToEditor: "Назад в редактор",
  feedbackLoading: "Загрузка отзывов...",
  feedbackUnavailable: "Отзывы недоступны",
  feedbackCouldNotLoad: "Не удалось загрузить отзывы.",
  feedbackTotalSubmissions: "Всего отправок",
  feedbackFieldsCaptured: "Собрано полей",
  feedbackLatestResponse: "Последний ответ",
  feedbackNoDataYet: "Пока нет данных",
  feedbackSubmissionsThisWeek: "Отправки за неделю",
  feedbackSubmissionsThisWeekDescription:
    "Ежедневные отправки форм за последние 7 дней.",
  feedbackMostUsedFields: "Самые частые поля",
  feedbackMostUsedFieldsDescription:
    "Как часто каждый ключ поля встречается в отзывах.",
  feedbackResponses: "Ответы",
  feedbackResponsesDescription:
    "Сырые данные отзывов, отправленных из опубликованных форм.",
  feedbackSubmitted: "Отправлено",
  feedbackData: "Данные",
  feedbackNone: "Отзывы еще не отправлялись.",
  chartSubmissions: "Отправки",
  chartResponses: "Ответы",
  projectsTitle: "Проекты",
  projectsDescription: "Ищите, сортируйте, изменяйте и удаляйте проекты.",
  projectNew: "Новый проект",
  projectCreating: "Создание...",
  projectsSearchPlaceholder: "Поиск проектов...",
  projectsRows: "Строк",
  projectTitle: "Название",
  projectDescription: "Описание",
  projectStatus: "Статус",
  projectUpdated: "Обновлен",
  projectCreated: "Создан",
  projectActions: "Действия",
  projectNoDescription: "Нет описания",
  projectPublished: "Опубликован",
  projectDraft: "Черновик",
  projectNoProjectsFound: "Проекты не найдены.",
  projectsShowing: (visible: number, total: number) =>
    `Показано ${visible} из ${total} ${getRussianProjectNoun(total)}`,
  paginationPrevious: "Назад",
  paginationNext: "Вперед",
  paginationPageOf: (page: number, total: number) =>
    `Страница ${page} из ${total}`,
  projectUntitled: (index: number) => `Без названия ${index}`,
  projectTitleTooShort: "Название проекта должно быть не короче 2 символов.",
  projectUpdatedMessage: "Проект обновлен",
  projectDeletedMessage: "Проект удален",
  projectCouldNotUpdate: "Не удалось обновить проект",
  projectCouldNotDelete: "Не удалось удалить проект",
  projectDeleteConfirm: (title: string) => `Удалить "${title}"?`,
  projectPublishedMessage: "Проект опубликован",
  projectUnpublishedMessage: "Проект снят с публикации",
  projectPublishActionFailed: "Не удалось изменить публикацию",
  previewLinkCopied: "Ссылка предпросмотра скопирована",
  previewLinkCopyFailed: "Не удалось скопировать ссылку",
  projectLive: "В эфире",
  projectPublish: "Опубликовать",
  projectCopyLink: "Копировать ссылку",
  projectsLoading: "Загрузка проектов...",
  projectsLoadingDescription: "Подготовка рабочего пространства",
  projectsLoadFailed: "Не удалось загрузить проекты",
  projectsLoadFailedDescription:
    "Проверьте подключение к API и базу данных, затем повторите попытку.",
  projectsEmptyTitle: "Проектов пока нет",
  projectsEmptyDescription:
    "Создайте первый проект, чтобы начать редактирование.",
  projectCreateFirst: "Создать первый проект",
  projectEditTitle: "Изменить проект",
  projectEditDescription: "Обновите название и описание проекта.",
  projectName: "Название проекта",
  projectUnavailable: "Проект недоступен",
  projectUnavailableDescription:
    "Этот проект не удалось загрузить. Вернитесь к списку проектов и выберите другой проект.",
  projectLoading: "Загрузка проекта...",
  projectLoadingDescription:
    "Получаем сохраненный холст перед открытием редактора.",
  projectContentUnavailable: "Контент проекта недоступен",
  projectContentUnavailableDescription:
    "Проект загружен, но сохраненный холст не является корректным документом редактора.",
  defaultHeroText: "Начните редактировать лендинг",
  defaultCtaText: "Призыв к действию",
  pageCanvas: "Холст страницы",
  surfaceVisual: "Визуально",
  surfaceLogical: "Логика",
  undo: "Отменить",
  redo: "Повторить",
  toolboxInsert: "Вставка",
  toolboxStyle: "Стиль",
  toolboxSelectCanvas: "Выберите холст, чтобы добавить компоненты.",
  insertHeading: "Заголовок",
  insertParagraph: "Абзац",
  insertButton: "Кнопка",
  insertInput: "Поле ввода",
  insertImage: "Изображение",
  insertVideo: "Видео",
  insertSection: "Секция",
  insertForm: "Форма",
  insertHeadingText: "Заголовок",
  insertParagraphText: "Текст абзаца",
  insertButtonText: "Кнопка",
  insertEmailPlaceholder: "Ваш email",
  insertMessagePlaceholder: "Сообщение",
  insertSendFeedback: "Отправить отзыв",
  viewportDesktop: "Компьютер",
  viewportTablet: "Планшет",
  viewportMobile: "Телефон",
  styleAlignment: "Выравнивание",
  styleAuto: "Авто",
  styleStart: "Начало",
  styleCenter: "Центр",
  styleEnd: "Конец",
  styleStretch: "Растянуть",
  styleDirection: "Направление",
  styleColumn: "Колонка",
  styleRow: "Строка",
  styleText: "Текст",
  styleFontSize: "Размер шрифта",
  styleTextColor: "Цвет текста",
  styleFontFamily: "Шрифт",
  styleFontWeight: "Насыщенность",
  styleWeightRegular: "Обычный",
  styleWeightMedium: "Средний",
  styleWeightSemibold: "Полужирный",
  styleWeightBold: "Жирный",
  styleTextAlignment: "Выравнивание текста",
  styleLeft: "Слева",
  styleRight: "Справа",
  styleLineHeight: "Высота строки",
  styleLetterSpacing: "Межбуквенный интервал",
  styleFullWidth: "На всю ширину",
  styleWidth: "Ширина",
  styleMinWidth: "Мин. ширина",
  styleMaxWidth: "Макс. ширина",
  styleLabel: "Надпись",
  styleVariant: "Вариант",
  styleVariantDefault: "По умолчанию",
  styleVariantOutline: "Контур",
  styleVariantSecondary: "Вторичный",
  styleBackgroundColor: "Цвет фона",
  styleCornerRadius: "Скругление углов",
  styleHorizontalPadding: "Горизонтальный отступ",
  styleVerticalPadding: "Вертикальный отступ",
  stylePlaceholder: "Плейсхолдер",
  styleInputDefault: "Поле ввода",
  styleFeedbackKey: "Ключ отзыва",
  styleBorderColor: "Цвет рамки",
  styleSourceUrl: "URL источника",
  styleAltText: "Alt-текст",
  styleDescribeImage: "Опишите изображение",
  styleObjectFit: "Масштабирование",
  styleObjectFitCover: "Заполнить",
  styleObjectFitContain: "Уместить",
  styleObjectFitFill: "Растянуть",
  stylePadding: "Отступ",
  styleContentAlignment: "Выравнивание контента",
  styleGap: "Промежуток",
  styleMinHeight: "Мин. высота",
  styleClearViewportOverrides: (viewport: string) =>
    `Очистить переопределения: ${viewport}`,
  styleSelectElementHint:
    "Выберите элемент на холсте, чтобы настроить контент, цвета, отступы и адаптивные переопределения.",
  nodeElement: "Элемент",
  nodeText: "Текст",
  nodeButton: "Кнопка",
  nodeInput: "Поле ввода",
  nodeForm: "Форма",
  nodeCanvas: "Холст",
  nodeImage: "Изображение",
  nodeVideo: "Видео",
  nodeKindElement: "элемент",
  nodeKindText: "текст",
  nodeKindButton: "кнопка",
  nodeKindInput: "поле",
  nodeKindForm: "форма",
  nodeKindCanvas: "холст",
  nodeKindImage: "изображение",
  nodeKindVideo: "видео",
  nodeActions: (label: string) => `Действия: ${label}`,
  nodeDuplicate: "Дублировать",
  workflowEndpoint: (kind: string) => `${kind}: действие`,
  workflowAddEvent: "Добавить событие",
  workflowUserEvent: "Событие пользователя",
  workflowClickLogic: "Логика клика",
  workflowEvent: "Событие",
  workflowClick: "Клик",
  workflowRemoveEvent: "Удалить событие",
  workflowAddClickEvent: "Добавить событие клика",
  uploadImage: "Загрузите изображение",
  uploadVideo: "Загрузите видео",
  uploadedImageAlt: "Загруженное изображение",
  rendererDefaultText: "Текст",
  rendererDefaultButton: "Кнопка",
  rendererDefaultInput: "Поле ввода",
  rendererPreviewFormsDisabled: "Формы в предпросмотре не отправляются.",
  rendererSending: "Отправка...",
  rendererFeedbackSent: "Отзыв отправлен",
  rendererFeedbackSentStatus: "Отзыв отправлен.",
  rendererFeedbackSendFailed: "Не удалось отправить отзыв",
  rendererFeedbackSendFailedStatus: "Не удалось отправить отзыв.",
  projectsSidebarNew: "Новый",
  projectsSidebarUpdated: (date: string) => `Обновлен ${date}`,
}

export const translations: Record<Locale, Messages> = {
  en,
  ru,
}

export function getViewportLabel(viewport: string, messages: Messages) {
  if (viewport === "desktop") {
    return messages.viewportDesktop
  }

  if (viewport === "tablet") {
    return messages.viewportTablet
  }

  if (viewport === "mobile") {
    return messages.viewportMobile
  }

  return viewport
}

export function getLocalizedNodeLabel(label: string, messages: Messages) {
  if (label === "Text" || label === "TextBlock") {
    return messages.nodeText
  }

  if (label === "Button" || label === "ButtonBlock") {
    return messages.nodeButton
  }

  if (label === "Input" || label === "InputBlock") {
    return messages.nodeInput
  }

  if (label === "Form" || label === "FormBlock") {
    return messages.nodeForm
  }

  if (label === "Canvas" || label === "div") {
    return messages.nodeCanvas
  }

  if (label === "Image" || label === "ImageBlock") {
    return messages.nodeImage
  }

  if (label === "Video" || label === "VideoBlock") {
    return messages.nodeVideo
  }

  if (label === "Element") {
    return messages.nodeElement
  }

  return label
}

export function getLocalizedNodeKind(kind: string, messages: Messages) {
  if (kind === "text") {
    return messages.nodeKindText
  }

  if (kind === "button") {
    return messages.nodeKindButton
  }

  if (kind === "input") {
    return messages.nodeKindInput
  }

  if (kind === "form") {
    return messages.nodeKindForm
  }

  if (kind === "canvas") {
    return messages.nodeKindCanvas
  }

  if (kind === "image") {
    return messages.nodeKindImage
  }

  if (kind === "video") {
    return messages.nodeKindVideo
  }

  if (kind === "element") {
    return messages.nodeKindElement
  }

  return kind
}
