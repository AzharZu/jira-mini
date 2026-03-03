# Mini Jira Clone

Учебное SPA-приложение на React + Vite, имитирующее упрощенный Jira-подобный workflow: авторизация, роли пользователей, проекты, Kanban-доска, поиск, фильтрация, drag and drop и хранение состояния в `localStorage`.

## Как запустить

```bash
npm install
npm run dev
```

Открыть в браузере:

```text
http://localhost:5173
```

Проверка production-сборки:

```bash
npm run build
```

## Тестовые аккаунты

- `Admin`: `admin@minijira.dev` / `admin123`
- `Manager`: `manager@minijira.dev` / `manager123`
- `Developer`: `developer@minijira.dev` / `developer123`

## Структура проекта

```text
src/
  app/
    router.jsx
    providers.jsx
  contexts/
    AuthContext.jsx
    ProjectContext.jsx
  hooks/
    useAuth.js
    useProjects.js
    useLocalStorage.js
    useDebounce.js
  pages/
    Landing.jsx
    Login.jsx
    Register.jsx
    Dashboard.jsx
    Projects.jsx
    ProjectDetails.jsx
    Board.jsx
    Settings.jsx
    NotFound.jsx
  components/
    ProtectedRoute.jsx
    KanbanBoard.jsx
    Column.jsx
    TaskCard.jsx
    TaskModal.jsx
    ProjectModal.jsx
    Navbar.jsx
    SearchBar.jsx
    Skeleton.jsx
    ErrorBoundary.jsx
  styles/
    global.css
```

## Где реализованы критерии

### Router

- Nested routes, `Outlet`, `lazy`, `Suspense`: `src/app/router.jsx`
- `useNavigate`: `src/pages/Login.jsx`, `src/pages/Register.jsx`, `src/pages/Dashboard.jsx`, `src/pages/Projects.jsx`, `src/pages/ProjectDetails.jsx`
- `useParams`: `src/pages/ProjectDetails.jsx`, `src/pages/Board.jsx`, `src/pages/Settings.jsx`
- `ProtectedRoute` и защита маршрутов по ролям: `src/components/ProtectedRoute.jsx`, `src/app/router.jsx`

### Auth + Roles

- `AuthContext` с `user`, `login`, `register`, `logout`, `role`, `users`: `src/contexts/AuthContext.jsx`
- User management для Admin: смена роли и удаление пользователя: `src/contexts/AuthContext.jsx`, `src/pages/Settings.jsx`
- Защита “нельзя удалить самого себя”: `src/contexts/AuthContext.jsx`, `src/pages/Settings.jsx`

### Projects + Tasks

- `ProjectContext` с `projects`, `currentProject`, `tasks` и методами управления: `src/contexts/ProjectContext.jsx`
- `project.members` и управление участниками: `src/contexts/ProjectContext.jsx`, `src/pages/Settings.jsx`
- Ограничение `assignedTo` только участниками проекта: `src/contexts/ProjectContext.jsx`
- При удалении участника или пользователя задачи становятся `unassigned`: `src/contexts/ProjectContext.jsx`, отображение в `src/components/TaskCard.jsx`

### Kanban

- Kanban-доска и колонки: `src/components/KanbanBoard.jsx`, `src/components/Column.jsx`
- Карточка задачи с `React.memo`: `src/components/TaskCard.jsx`
- Drag and Drop на HTML5 events, без библиотек: `src/components/KanbanBoard.jsx`, `src/components/Column.jsx`, `src/components/TaskCard.jsx`
- Сохранение статуса в state/localStorage через контекст: `src/contexts/ProjectContext.jsx`

### Custom Hooks

- `useAuth`: `src/hooks/useAuth.js`
- `useProjects`: `src/hooks/useProjects.js`
- `useLocalStorage`: `src/hooks/useLocalStorage.js`
- `useDebounce`: `src/hooks/useDebounce.js`

### Search + Filter

- Локальный lifting state на board: `src/pages/Board.jsx`
- `SearchBar` получает данные и колбэки через props: `src/components/SearchBar.jsx`
- Поиск по `title` и фильтр по `priority`: `src/pages/Board.jsx`
- `useMemo` для фильтрации и `useDebounce` для поиска: `src/pages/Board.jsx`, `src/hooks/useDebounce.js`

### Advanced React

- `useMemo` для derived state: `src/pages/Board.jsx`, `src/pages/Dashboard.jsx`, `src/pages/ProjectDetails.jsx`, `src/components/KanbanBoard.jsx`
- `useCallback` для обработчиков: `src/contexts/AuthContext.jsx`, `src/contexts/ProjectContext.jsx`, `src/pages/Board.jsx`, `src/pages/Projects.jsx`, `src/pages/Settings.jsx`
- Cleanup в `useEffect`: `src/hooks/useDebounce.js`, `src/hooks/useLocalStorage.js`, `src/pages/Board.jsx`, `src/pages/ProjectDetails.jsx`, `src/pages/Settings.jsx`, `src/pages/Dashboard.jsx`, `src/pages/Projects.jsx`

### Theme / Loading / Error

- Dark/light theme + `localStorage`: `src/app/providers.jsx`, `src/components/Navbar.jsx`
- Skeleton loaders: `src/components/Skeleton.jsx`, `src/pages/Dashboard.jsx`, `src/pages/Projects.jsx`, `src/pages/Board.jsx`, `src/pages/Settings.jsx`, `src/pages/ProjectDetails.jsx`
- Error boundary: `src/components/ErrorBoundary.jsx`, `src/main.jsx`

## Сценарий демонстрации

### 1. Вход как Admin

- Войти под `admin@minijira.dev`
- Перейти в `Projects`
- Создать проект
- Открыть `Settings`
- Добавить участника в проект по email
- Удалить участника из проекта и показать, что назначение задач становится `unassigned`
- В секции `User Management` сменить роль пользователя
- Попробовать удалить самого себя и показать защиту
- Удалить другого пользователя и показать очистку ссылок в проектах

### 2. Вход как Manager

- Войти под `manager@minijira.dev`
- Открыть `Board`
- Создать задачу
- Назначить исполнителя из участников проекта
- Перетащить любую задачу между колонками
- Показать поиск по title и фильтр по priority
- Открыть `/projects/:projectId/settings` и показать route-level запрет

### 3. Вход как Developer

- Войти под `developer@minijira.dev`
- Открыть `Board`
- Перетащить только свою задачу
- Попробовать изменить чужую задачу и показать запрет
- Показать, что нельзя создавать задачи и менять настройки проекта

## Короткие ответы на вопросы защиты

- Почему `Context API`, а не Redux?
  Потому что состояние локальное для одного SPA, а `Context + hooks` достаточно для auth, projects и theme без лишней сложности.

- Где хранится состояние?
  В `localStorage` через кастомный хук `useLocalStorage`, поэтому после перезагрузки данные сохраняются.

- Как работает синхронизация между вкладками?
  `useLocalStorage` подписывается на `window.storage` и на кастомное событие `local-storage`, затем делает cleanup в `removeEventListener`.

- Где реализован RBAC?
  В UI и в бизнес-логике контекстов. Ключевые проверки находятся в `AuthContext` и `ProjectContext`, поэтому скрытием кнопок защита не ограничивается.

- Почему drag and drop без библиотеки?
  По ТЗ запрещены библиотеки, поэтому используется нативный HTML5 drag and drop через `dragstart`, `dragover`, `drop`.

- Где пример lifting state?
  В `Board`: там хранятся `search` и `priorityFilter`, а `SearchBar` получает значение и колбэки через props.

- Где cleanup в `useEffect`?
  В debounce, skeleton loading, синхронизации localStorage и в страницах, которые зависят от `projectId`.

- Что происходит, если участника удалить из проекта?
  Проект сохраняется, задачи остаются, но `assignedTo` у этих задач переводится в `null`, а UI показывает `Не назначен`.

- Почему `TaskCard` обернут в `React.memo`?
  Чтобы карточки не ререндерились без необходимости, когда меняются соседние элементы интерфейса.
# jira-mini
