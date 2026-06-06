import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import styles from './LoginPage.module.css';

const DEMO_ACCOUNTS = [
  { email: 'manager@crm.local', role: 'Менеджер' },
  { email: 'operator@crm.local', role: 'Оператор' },
  { email: 'accountant@crm.local', role: 'Бухгалтер' },
  { email: 'admin@crm.local', role: 'Администратор' },
];

export function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Ошибка входа');
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('demo123');
    setError('');
  };

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <img src="/logo.png" alt="Логотип" className={styles.heroLogo} />
        <h1>CRM Приёмной комиссии</h1>
        <p>Университет «Синергия» — учёт абитуриентов и заявлений</p>
      </section>
      <section className={styles.formSection}>
        <form className={styles.form} onSubmit={handleSubmit}>
          <h2>Вход в систему</h2>
          {error && <p className={styles.error}>{error}</p>}
          <label className={styles.label}>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label className={styles.label}>
            Пароль
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </label>
          <Button type="submit" disabled={loading} className={styles.submit}>
            {loading ? 'Вход…' : 'Войти'}
          </Button>
          <div className={styles.demo}>
            <p>Тестовые учётные записи (пароль для всех: demo123):</p>
            <ul>
              {DEMO_ACCOUNTS.map((a) => (
                <li key={a.email}>
                  <button type="button" onClick={() => fillDemo(a.email)}>
                    {a.role} — {a.email}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </form>
      </section>
    </div>
  );
}
