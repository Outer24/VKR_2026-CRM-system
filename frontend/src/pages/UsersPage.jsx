import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABELS } from '../constants/roles';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Modal, ModalActions } from '../components/ui/Modal';
import { FormField, FormInput, FormSelect } from '../components/forms/FormField';
import tableStyles from '../components/ui/DataTable.module.css';
import styles from './UsersPage.module.css';

const EMPTY_FORM = {
  email: '',
  fullName: '',
  role: 'operator',
  password: '',
  isActive: true,
};

function validateForm(form, isEdit) {
  const errors = {};
  if (!form.fullName?.trim()) errors.fullName = 'Укажите ФИО';
  if (!form.email?.trim()) errors.email = 'Укажите email';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Некорректный email';
  }
  if (!form.role) errors.role = 'Выберите роль';
  if (!isEdit && (!form.password || form.password.length < 6)) {
    errors.password = 'Пароль не менее 6 символов';
  }
  if (isEdit && form.password && form.password.length < 6) {
    errors.password = 'Пароль не менее 6 символов';
  }
  return errors;
}

export function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([api.getUsers(), api.getRoles()])
      .then(([u, r]) => {
        setUsers(u);
        setRoles(r);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setErrors({});
    setFormError('');
    setModal({ mode: 'create' });
  };

  const openEdit = (user) => {
    setForm({
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      password: '',
      isActive: user.isActive,
    });
    setErrors({});
    setFormError('');
    setModal({ mode: 'edit', user });
  };

  const closeModal = () => {
    setModal(null);
    setFormError('');
  };

  const handleSave = async () => {
    const validation = validateForm(form, modal?.mode === 'edit');
    setErrors(validation);
    if (Object.keys(validation).length) return;

    setSaving(true);
    setFormError('');
    try {
      if (modal.mode === 'create') {
        await api.createUser({
          email: form.email.trim(),
          fullName: form.fullName.trim(),
          role: form.role,
          password: form.password,
          isActive: form.isActive,
        });
      } else {
        await api.updateUser(modal.user.id, {
          email: form.email.trim(),
          fullName: form.fullName.trim(),
          role: form.role,
          isActive: form.isActive,
        });
        if (form.password) {
          await api.updateUserPassword(modal.user.id, form.password);
        }
      }
      closeModal();
      load();
    } catch (err) {
      setFormError(err.message || 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (user) => {
    if (user.id === currentUser.id && user.isActive) {
      window.alert('Нельзя заблокировать собственную учётную запись');
      return;
    }
    const next = !user.isActive;
    const label = next ? 'разблокировать' : 'заблокировать';
    if (!window.confirm(`${label.charAt(0).toUpperCase()}${label.slice(1)} пользователя ${user.fullName}?`)) {
      return;
    }
    try {
      await api.updateUser(user.id, { isActive: next });
      load();
    } catch (err) {
      window.alert(err.message || 'Ошибка');
    }
  };

  return (
    <>
      <PageHeader title="Пользователи" subtitle="Управление учётными записями сотрудников">
        <Button onClick={openCreate}>+ Добавить пользователя</Button>
      </PageHeader>

      <section className={tableStyles.card}>
        {loading ? (
          <p className={tableStyles.loading}>Загрузка…</p>
        ) : (
          <table className={tableStyles.table}>
            <thead>
              <tr>
                <th>№</th>
                <th>ФИО</th>
                <th>Email</th>
                <th>Роль</th>
                <th>Статус</th>
                <th>Создан</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={7}>Пользователи не найдены</td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.fullName}</td>
                    <td>{u.email}</td>
                    <td>{ROLE_LABELS[u.role] || u.roleLabel || u.role}</td>
                    <td>
                      <Badge variant={u.isActive ? 'success' : 'neutral'}>
                        {u.isActive ? 'Активен' : 'Заблокирован'}
                      </Badge>
                    </td>
                    <td>{u.createdAt}</td>
                    <td className={styles.actions}>
                      <Button variant="ghost" onClick={() => openEdit(u)}>
                        Изменить
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => toggleActive(u)}
                        disabled={u.id === currentUser.id && u.isActive}
                      >
                        {u.isActive ? 'Заблокировать' : 'Разблокировать'}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </section>

      {modal && (
        <Modal
          title={modal.mode === 'create' ? 'Новый пользователь' : 'Редактирование пользователя'}
          onClose={closeModal}
          footer={
            <ModalActions
              onCancel={closeModal}
              onSubmit={handleSave}
              loading={saving}
              submitLabel={modal.mode === 'create' ? 'Создать' : 'Сохранить'}
            />
          }
        >
          {formError && <p className={styles.formError}>{formError}</p>}

          <FormField label="ФИО" required error={errors.fullName}>
            <FormInput
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            />
          </FormField>

          <FormField label="Email" required error={errors.email}>
            <FormInput
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </FormField>

          <FormField label="Роль" required error={errors.role}>
            <FormSelect
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            >
              {roles.map((r) => (
                <option key={r.id} value={r.name}>
                  {ROLE_LABELS[r.name] || r.description}
                </option>
              ))}
            </FormSelect>
          </FormField>

          <FormField
            label={modal.mode === 'create' ? 'Пароль' : 'Новый пароль'}
            required={modal.mode === 'create'}
            error={errors.password}
          >
            <FormInput
              type="password"
              value={form.password}
              placeholder={modal.mode === 'edit' ? 'Оставьте пустым, чтобы не менять' : ''}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </FormField>

          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              disabled={modal.mode === 'edit' && modal.user.id === currentUser.id}
            />
            Учётная запись активна
          </label>
        </Modal>
      )}
    </>
  );
}
