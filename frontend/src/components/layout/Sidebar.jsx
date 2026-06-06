import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getVisibleMenuItems } from '../../utils/permissions';
import { ROLE_LABELS } from '../../constants/roles';
import { SidebarIcon } from './SidebarIcon';
import styles from './Sidebar.module.css';

export function Sidebar() {
  const { user, logout } = useAuth();
  const menuItems = getVisibleMenuItems(user.role);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <img src="/logo.png" alt="Логотип" className={styles.logo} />
        <span className={styles.brandText}>CRM Приёмной комиссии</span>
      </div>
      <nav className={styles.nav}>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
          >
            <span className={styles.icon}>
              <SidebarIcon name={item.icon} />
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className={styles.footer}>
        <p className={styles.userName}>{user.fullName}</p>
        <p className={styles.userRole}>{ROLE_LABELS[user.role]}</p>
        <button type="button" className={styles.logout} onClick={logout}>
          Выход
        </button>
      </div>
    </aside>
  );
}
