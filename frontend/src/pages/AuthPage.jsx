import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loginUserAsync, registerUserAsync } from '../features/auth/authSlice';
import styles from './AuthPage.module.css';

export default function AuthPage({ mode = 'login' }) {
  const isRegister = mode === 'register';
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth?.user);
  const loading = useSelector((state) => state.auth?.loading);
  const storeError = useSelector((state) => state.auth?.error);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  useEffect(() => { if (user) navigate(location.state?.from || '/', { replace: true }); }, [location.state, navigate, user]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    const action = isRegister ? registerUserAsync(form) : loginUserAsync({ email: form.email, password: form.password });
    const result = await dispatch(action);
    if (isRegister ? registerUserAsync.fulfilled.match(result) : loginUserAsync.fulfilled.match(result)) navigate(location.state?.from || '/', { replace: true });
    else setError(result.payload || 'Unable to continue. Please check your details.');
  };

  return <section className={styles.page}><div className={styles.card}><p className={styles.eyebrow}>XSTORE ACCOUNT</p><h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1><p className={styles.intro}>{isRegister ? 'Save your preferences and keep every order in one place.' : 'Sign in to manage orders, shops and your delivery details.'}</p><form onSubmit={submit} className={styles.form}>{isRegister && <label>Name<input required autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>}<label>Email<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><label>Password<input required minLength={6} type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>{(error || storeError) && <p className={styles.error} role="alert">{error || storeError}</p>}<button type="submit" disabled={loading}>{loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}</button></form><p className={styles.switch}>{isRegister ? 'Already have an account?' : 'New to Xstore?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create one'}</Link></p></div></section>;
}
