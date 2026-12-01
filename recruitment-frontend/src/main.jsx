import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

import {
  Shield,
  LayoutDashboard,
  Building2,
  Users,
  Layers,
  UserRound,
  BookOpen,
  CalendarDays,
  Dumbbell,
  Package,
  Database,
  ArrowRight,
  ArrowLeft,
  Play,
  AlertTriangle,
  Menu,
  X,
} from 'lucide-react';

import './style.css';

const API_URL = 'https://recruitment-center-api.onrender.com';

// Усі 16 запитів відповідно до документації backend

const queries = [
  {
    id: 1,
    title: 'Призначення рекрутів',
    description:
      'Список усіх рекрутів із датами призначення у військові підрозділи.',
    route: '/api/recruits/appoinment-date',
  },
  {
    id: 2,
    title: 'Активність інструкторів',
    description:
      'Інструктори, які провели більше ніж 5 навчальних сесій.',
    route: '/api/instructors/provide-5-sessions',
  },
  {
    id: 3,
    title: 'Завершені курси',
    description:
      'Рекрути, які пройшли щонайменше 3 навчальні курси.',
    route: '/api/recruits/min-3-courses',
  },
  {
    id: 4,
    title: 'Чисельність підрозділів',
    description:
      'Військові підрозділи з найбільшою кількістю рекрутів.',
    route: '/api/subdivisions/max-recruit-count',
  },
  {
    id: 5,
    title: 'Найвищі оцінки',
    description:
      'Рекрути з найвищими оцінками за навчальні курси.',
    route: '/api/recruits/max-mark',
  },
  {
    id: 6,
    title: 'Сесії рекрутингового центру',
    description:
      'Навчальні сесії, проведені у вибраному рекрутинговому центрі.',
    route: '/api/sessions/in-certain-center',
    fields: [
      {
        name: 'center',
        label: 'ID або назва центру',
        placeholder: 'Наприклад: 1 або Центр Львів-1',
        type: 'text',
      },
    ],
  },
  {
    id: 7,
    title: 'Спільні тренування',
    description:
      'Підрозділи, які брали участь у міжпідроздільних тренуваннях.',
    route: '/api/subdivisions/intersubdivisional-trainings',
  },
  {
    id: 8,
    title: 'Середні оцінки інструкторів',
    description:
      'Середня оцінка за курс для кожного інструктора.',
    route: '/api/marks/avg-for-instructor',
  },
  {
    id: 9,
    title: 'Спорядження для служби',
    description:
      'Спорядження, видане рекрутам для проходження служби.',
    route: '/api/inventory/provided-inventory',
  },
  {
    id: 10,
    title: 'Кілька призначень',
    description:
      'Рекрути, які отримали призначення до кількох підрозділів.',
    route: '/api/recruits/in-few-subdivisions',
  },
  {
    id: 11,
    title: 'Активність центрів за рік',
    description:
      'Рекрутингові центри, які проводили навчальні сесії за останній рік.',
    route: '/api/centers/last-year',
  },
  {
    id: 12,
    title: 'Участь у тренуваннях',
    description:
      'Рекрути з найбільшою кількістю тренувань.',
    route: '/api/recruits/max-trainings-count',
  },
  {
    id: 13,
    title: 'Рейтинг підрозділів',
    description:
      'Підрозділи з найкращими середніми оцінками рекрутів.',
    route: '/api/subdivisions/max-avg-mark',
  },
  {
    id: 14,
    title: 'Інструктори різних підрозділів',
    description:
      'Інструктори, які провели тренування для кількох підрозділів.',
    route: '/api/instructors/provide-for-few-subdivisions',
  },
  {
    id: 15,
    title: 'Видача спорядження центрами',
    description:
      'Центри, які видали найбільше спорядження для навчання.',
    route: '/api/centers/max-equipment',
  },
  {
    id: 16,
    title: 'Пропуски навчальних сесій',
    description:
      'Рекрути, які пропустили більше ніж N сесій на певному курсі.',
    route: '/api/recruits/missed-sessions',
    fields: [
      {
        name: 'title',
        label: 'Назва курсу',
        placeholder: 'Базова військова підготовка',
        type: 'text',
      },
      {
        name: 'n',
        label: 'Кількість пропусків N',
        placeholder: '2',
        type: 'number',
      },
    ],
  },
];

// Розділи інформаційної системи

const sections = [
  {
    id: 'centers',
    title: 'Рекрутингові центри',
    description:
      'Інформація про діяльність центрів, навчальні сесії та забезпечення.',
    icon: Building2,
    queries: [6, 11, 15],
  },
  {
    id: 'recruits',
    title: 'Рекрути',
    description:
      'Призначення, успішність, навчання та відвідуваність рекрутів.',
    icon: Users,
    queries: [1, 3, 5, 10, 12, 16],
  },
  {
    id: 'subdivisions',
    title: 'Військові підрозділи',
    description:
      'Чисельність, успішність та спільні тренування підрозділів.',
    icon: Layers,
    queries: [4, 7, 13],
  },
  {
    id: 'instructors',
    title: 'Інструктори',
    description:
      'Навчальне навантаження та результати роботи інструкторів.',
    icon: UserRound,
    queries: [2, 8, 14],
  },
  {
    id: 'courses',
    title: 'Навчальні курси',
    description:
      'Завершення курсів, оцінки та відвідуваність.',
    icon: BookOpen,
    queries: [3, 5, 8, 16],
  },
  {
    id: 'sessions',
    title: 'Навчальні сесії',
    description:
      'Проведення навчальних сесій та контроль відвідуваності.',
    icon: CalendarDays,
    queries: [2, 6, 11, 16],
  },
  {
    id: 'trainings',
    title: 'Тренування',
    description:
      'Участь рекрутів, інструкторів та військових підрозділів.',
    icon: Dumbbell,
    queries: [7, 12, 14],
  },
  {
    id: 'equipment',
    title: 'Спорядження',
    description:
      'Забезпечення рекрутів спорядженням для навчання та служби.',
    icon: Package,
    queries: [9, 15],
  },
];

// Українські назви стовпців

const columnNames = {
  id: 'ID',
  recruit_id: 'ID рекрута',
  center_id: 'ID центру',
  instructor_id: 'ID інструктора',
  course_id: 'ID курсу',
  unit_id: 'ID підрозділу',
  full_name: 'ПІБ',
  recruit_name: 'Рекрут',
  instructor_name: 'Інструктор',
  name: 'Назва',
  title: 'Назва курсу',
  course_title: 'Назва курсу',
  course_name: 'Назва курсу',
  center_name: 'Рекрутинговий центр',
  unit_name: 'Військовий підрозділ',
  subdivision_name: 'Військовий підрозділ',
  city: 'Місто',
  address: 'Адреса',
  score: 'Оцінка',
  mark: 'Оцінка',
  avg_score: 'Середня оцінка',
  avg_mark: 'Середня оцінка',
  average_score: 'Середня оцінка',
  assigned_at: 'Дата призначення',
  appointment_date: 'Дата призначення',
  session_date: 'Дата сесії',
  training_date: 'Дата тренування',
  topic: 'Тема',
  equipment_name: 'Спорядження',
  equipment_type: 'Тип спорядження',
  quantity: 'Кількість',
  total_quantity: 'Загальна кількість',
  issued_at: 'Дата видачі',
  recruit_count: 'Кількість рекрутів',
  recruits_count: 'Кількість рекрутів',
  session_count: 'Кількість сесій',
  sessions_count: 'Кількість сесій',
  course_count: 'Кількість курсів',
  courses_count: 'Кількість курсів',
  training_count: 'Кількість тренувань',
  trainings_count: 'Кількість тренувань',
  missed_sessions: 'Кількість пропусків',
  status: 'Статус',
  count: 'Кількість',
};

function getColumnName(column) {
  return columnNames[column] || column.replaceAll('_', ' ');
}

function formatValue(value) {
  if (value === null || value === undefined) {
    return '—';
  }

  if (typeof value === 'boolean') {
    return value ? 'Так' : 'Ні';
  }

  if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}(T.*)?$/.test(value)
  ) {
    const [year, month, day] = value.slice(0, 10).split('-');

    return `${day}.${month}.${year}`;
  }

  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
}

// Таблиця результатів

function ResultTable({ rows }) {
  if (rows.length === 0) {
    return (
      <div className="empty-state">
        <Database size={38} />

        <h3>Записів не знайдено</h3>

        <p>
          У базі даних немає записів, які відповідають умовам
          цього запиту.
        </p>
      </div>
    );
  }

  const columns = [
    ...new Set(rows.flatMap((row) => Object.keys(row))),
  ];

  return (
    <div className="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>№</th>

            {columns.map((column) => (
              <th key={column}>
                {getColumnName(column)}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              <td>{index + 1}</td>

              {columns.map((column) => (
                <td key={column}>
                  {formatValue(row[column])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Виконання одного SQL-запиту через API

function QueryPanel({ query }) {
  const [params, setParams] = useState({});
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function executeQuery(event) {
    event.preventDefault();

    setError('');
    setRows(null);

    const searchParams = new URLSearchParams();

    for (const field of query.fields || []) {
      const value = String(
        params[field.name] ?? ''
      ).trim();

      if (!value) {
        setError(`Заповніть поле: ${field.label}`);
        return;
      }

      if (
        field.type === 'number' &&
        (
          !Number.isInteger(Number(value)) ||
          Number(value) < 0
        )
      ) {
        setError(
          'Кількість пропусків має бути цілим невід’ємним числом.'
        );

        return;
      }

      searchParams.set(field.name, value);
    }

    const queryString = searchParams.toString();

    const url =
      API_URL +
      query.route +
      (queryString ? `?${queryString}` : '');

    setLoading(true);

    const controller = new AbortController();

    const timeout = setTimeout(() => {
      controller.abort();
    }, 90000);

    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(
          data?.error ||
          `Помилка сервера: ${response.status}`
        );
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error(
          'Сервер повернув неочікуваний формат даних.'
        );
      }

      setRows(data);
    } catch (err) {
      if (err.name === 'AbortError') {
        setError(
          'Сервер не відповів вчасно. Спробуйте виконати запит повторно.'
        );
      } else {
        setError(err.message);
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  }

  return (
    <div className="query-panel">
      <span className="eyebrow">
        ЗАПИТ №{query.id}
      </span>

      <h2>{query.title}</h2>

      <p className="description">
        {query.description}
      </p>

      <form onSubmit={executeQuery}>
        {query.fields && (
          <div className="form-grid">
            {query.fields.map((field) => (
              <label key={field.name}>
                {field.label}

                <input
                  type={field.type}
                  placeholder={field.placeholder}
                  value={params[field.name] ?? ''}
                  min={
                    field.type === 'number'
                      ? 0
                      : undefined
                  }
                  step={
                    field.type === 'number'
                      ? 1
                      : undefined
                  }
                  onChange={(event) =>
                    setParams({
                      ...params,
                      [field.name]: event.target.value,
                    })
                  }
                />
              </label>
            ))}
          </div>
        )}

        <button
          className="primary-button"
          type="submit"
          disabled={loading}
        >
          <Play size={17} />

          {loading
            ? 'Виконується...'
            : 'Виконати запит'}
        </button>
      </form>

      {loading && (
        <div className="loading-state">
          <div className="spinner" />

          <h3>Завантаження даних</h3>

          <p>
            Очікуємо відповідь сервера. Перший запит
            може тривати до 50 секунд.
          </p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <AlertTriangle size={22} />

          <span>{error}</span>
        </div>
      )}

      {rows !== null && !loading && !error && (
        <div className="results">
          <div className="result-heading">
            <h3>Результати запиту</h3>

            <span className="count-badge">
              Записів: {rows.length}
            </span>
          </div>

          <ResultTable rows={rows} />
        </div>
      )}
    </div>
  );
}

// Головна сторінка

function HomePage({ navigate }) {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">
            ІНФОРМАЦІЙНО-АНАЛІТИЧНА СИСТЕМА
          </span>

          <h1>Рекрутинговий центр</h1>

          <p>
            Єдина система аналізу інформації про рекрутів,
            військові підрозділи, навчальні курси,
            інструкторів та матеріальне забезпечення.
          </p>

          <button
            className="primary-button"
            onClick={() => navigate('queries')}
          >
            Перейти до аналітики
            <ArrowRight size={18} />
          </button>
        </div>

        <div className="hero-symbol">
          <Shield size={150} strokeWidth={1} />
        </div>
      </section>

      <div className="stats-grid">
        <div className="stat-card">
          <Database size={26} />
          <strong>16</strong>
          <span>SQL-запитів</span>
        </div>

        <div className="stat-card">
          <Layers size={26} />
          <strong>{sections.length}</strong>
          <span>Тематичних розділів</span>
        </div>

        <div className="stat-card">
          <Building2 size={26} />
          <strong>7</strong>
          <span>Груп API-маршрутів</span>
        </div>

        <div className="stat-card">
          <Shield size={26} />
          <strong>PostgreSQL</strong>
          <span>Система бази даних</span>
        </div>
      </div>

      <div className="section-heading">
        <span className="eyebrow">
          ФУНКЦІОНАЛ СИСТЕМИ
        </span>

        <h2>Основні розділи</h2>

        <p>
          Оберіть напрям роботи з інформацією.
        </p>
      </div>

      <div className="sections-grid">
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <button
              className="section-card"
              key={section.id}
              onClick={() => navigate(section.id)}
            >
              <div className="section-icon">
                <Icon size={27} />
              </div>

              <h3>{section.title}</h3>

              <p>{section.description}</p>

              <div className="card-bottom">
                <span>
                  Запитів: {section.queries.length}
                </span>

                <ArrowRight size={20} />
              </div>
            </button>
          );
        })}
      </div>
    </>
  );
}

// Тематичні розділи

function SectionPage({ section, navigate }) {
  const [selectedId, setSelectedId] = useState(
    section.queries[0]
  );

  const availableQueries = queries.filter((query) =>
    section.queries.includes(query.id)
  );

  const selectedQuery = queries.find(
    (query) => query.id === selectedId
  );

  return (
    <>
      <button
        className="back-button"
        onClick={() => navigate('home')}
      >
        <ArrowLeft size={18} />
        На головну
      </button>

      <div className="page-heading">
        <span className="eyebrow">
          ІНФОРМАЦІЙНИЙ МОДУЛЬ
        </span>

        <h1>{section.title}</h1>

        <p>{section.description}</p>
      </div>

      <div className="query-layout">
        <div className="query-list">
          <div className="query-list-heading">
            ДОСТУПНІ ЗАПИТИ
          </div>

          {availableQueries.map((query) => (
            <button
              key={query.id}
              className={
                selectedId === query.id
                  ? 'query-item active'
                  : 'query-item'
              }
              onClick={() => setSelectedId(query.id)}
            >
              <span className="query-number">
                {String(query.id).padStart(2, '0')}
              </span>

              <span>{query.title}</span>

              <ArrowRight size={17} />
            </button>
          ))}
        </div>

        <QueryPanel
          key={selectedQuery.id}
          query={selectedQuery}
        />
      </div>
    </>
  );
}

// Сторінка всіх 16 запитів

function QueriesPage({ navigate }) {
  const [selectedId, setSelectedId] = useState(1);

  const selectedQuery = queries.find(
    (query) => query.id === selectedId
  );

  return (
    <>
      <button
        className="back-button"
        onClick={() => navigate('home')}
      >
        <ArrowLeft size={18} />
        На головну
      </button>

      <div className="page-heading">
        <span className="eyebrow">
          АНАЛІТИЧНИЙ МОДУЛЬ
        </span>

        <h1>SQL-запити</h1>

        <p>
          Повний перелік 16 запитів до бази даних
          рекрутингового центру.
        </p>
      </div>

      <div className="query-layout">
        <div className="query-list">
          <div className="query-list-heading">
            ПЕРЕЛІК ЗАПИТІВ
          </div>

          {queries.map((query) => (
            <button
              key={query.id}
              className={
                selectedId === query.id
                  ? 'query-item active'
                  : 'query-item'
              }
              onClick={() => setSelectedId(query.id)}
            >
              <span className="query-number">
                {String(query.id).padStart(2, '0')}
              </span>

              <span>{query.title}</span>

              <ArrowRight size={17} />
            </button>
          ))}
        </div>

        <QueryPanel
          key={selectedQuery.id}
          query={selectedQuery}
        />
      </div>
    </>
  );
}

// Бічна навігація

function Sidebar({ page, navigate, open, setOpen }) {
  return (
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand">
        <div className="brand-icon">
          <Shield size={30} />
        </div>

        <div>
          <strong>РЕКРУТИНГ</strong>
          <span>Інформаційна система</span>
        </div>

        <button
          className="close-menu"
          onClick={() => setOpen(false)}
          aria-label="Закрити меню"
        >
          <X size={22} />
        </button>
      </div>

      <nav>
        <button
          className={
            page === 'home'
              ? 'nav-item active'
              : 'nav-item'
          }
          onClick={() => navigate('home')}
        >
          <LayoutDashboard size={21} />
          Головна
        </button>

        <div className="nav-label">
          ДАНІ СИСТЕМИ
        </div>

        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <button
              key={section.id}
              className={
                page === section.id
                  ? 'nav-item active'
                  : 'nav-item'
              }
              onClick={() => navigate(section.id)}
            >
              <Icon size={21} />

              {section.title}
            </button>
          );
        })}

        <div className="nav-label">
          АНАЛІТИКА
        </div>

        <button
          className={
            page === 'queries'
              ? 'nav-item active'
              : 'nav-item'
          }
          onClick={() => navigate('queries')}
        >
          <Database size={21} />
          16 SQL-запитів
        </button>
      </nav>

      <div className="sidebar-footer">
        <Shield size={18} />
        Навчальний проєкт
      </div>
    </aside>
  );
}

// Основний компонент

function App() {
  const [page, setPage] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);

  function navigate(nextPage) {
    setPage(nextPage);
    setMenuOpen(false);
  }

  const currentSection = sections.find(
    (section) => section.id === page
  );

  return (
    <div className="app">
      <Sidebar
        page={page}
        navigate={navigate}
        open={menuOpen}
        setOpen={setMenuOpen}
      />

      {menuOpen && (
        <div
          className="mobile-overlay"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="main">
        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Відкрити меню"
          >
            <Menu size={25} />
          </button>

          <span>
            Інформаційна система рекрутингового центру
          </span>

          <Shield size={23} />
        </header>

        <div className="content">
          {page === 'home' && (
            <HomePage navigate={navigate} />
          )}

          {page === 'queries' && (
            <QueriesPage navigate={navigate} />
          )}

          {currentSection && (
            <SectionPage
              key={currentSection.id}
              section={currentSection}
              navigate={navigate}
            />
          )}

          <footer className="footer">
            НАВЧАЛЬНИЙ ПРОЄКТ · РЕКРУТИНГОВИЙ ЦЕНТР
          </footer>
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <App />
);