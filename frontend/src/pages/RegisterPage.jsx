import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import api, { extractApiError } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const usernameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const usernameId = useId();
  const usernameErrId = useId();
  const usernameHintId = useId();
  const emailId = useId();
  const emailErrId = useId();
  const passwordId = useId();
  const passwordErrId = useId();
  const passwordHintId = useId();

  const [values, setValues] = useState({ username: '', email: '', password: '' });
  const [errors, setErrors] = useState({ username: '', email: '', password: '' });
  const [touched, setTouched] = useState({ username: false, email: false, password: false });
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = 'Create Account | Linklytics';
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validateField = (field, value) => {
    if (field === 'username') {
      const trimmed = value.trim();
      if (!trimmed) return 'Please choose a username.';
      if (trimmed.length < 3) return 'Username must be at least 3 characters.';
      return '';
    }
    if (field === 'email') {
      const trimmed = value.trim();
      if (!trimmed) return 'Please enter your email address.';
      if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
      return '';
    }
    if (field === 'password') {
      if (!value) return 'Please enter a password.';
      if (value.length < 6) return 'Password must be at least 6 characters.';
      return '';
    }
    return '';
  };

  const handleChange = (field) => (e) => {
    const nextValue = e.target.value;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleBlur = (field) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (values[field] !== '') {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, values[field]) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      username: validateField('username', values.username),
      email: validateField('email', values.email),
      password: validateField('password', values.password),
    };
    setTouched({ username: true, email: true, password: true });
    setErrors(nextErrors);

    if (nextErrors.username) {
      usernameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.password) {
      passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setServerError('');
    try {
      await api.post('/api/auth/public/register', {
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      showToast('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      setServerError(extractApiError(err, 'Registration failed. Please check your details and try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-10rem)] max-w-md items-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="text-center">
          <span className="mx-auto inline-flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <UserPlus className="size-5" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">Create your account</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Start shortening links and monitoring click analytics.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          {serverError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
              {serverError}
            </div>
          )}

          <div>
            <label htmlFor={usernameId} className="block text-sm font-semibold text-slate-700">
              Username <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <p id={usernameHintId} className="mt-0.5 text-xs text-slate-500">
              At least 3 characters.
            </p>
            <input
              ref={usernameRef}
              id={usernameId}
              name="username"
              type="text"
              required
              minLength={3}
              autoComplete="username"
              spellCheck={false}
              autoCorrect="off"
              autoCapitalize="none"
              enterKeyHint="next"
              value={values.username}
              aria-invalid={touched.username && errors.username ? 'true' : 'false'}
              aria-describedby={
                touched.username && errors.username
                  ? `${usernameHintId} ${usernameErrId}`
                  : usernameHintId
              }
              onChange={handleChange('username')}
              onBlur={handleBlur('username')}
              className={`mt-1.5 block w-full min-h-12 rounded-lg border px-3.5 py-2.5 text-slate-900 ${
                touched.username && errors.username ? 'border-red-500 bg-red-50/30' : 'border-slate-300 bg-white'
              }`}
            />
            {touched.username && errors.username && (
              <p id={usernameErrId} className="mt-1.5 text-sm font-medium text-red-700">
                {errors.username}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={emailId} className="block text-sm font-semibold text-slate-700">
              Email <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <input
              ref={emailRef}
              id={emailId}
              name="email"
              type="email"
              required
              autoComplete="email"
              spellCheck={false}
              enterKeyHint="next"
              value={values.email}
              aria-invalid={touched.email && errors.email ? 'true' : 'false'}
              aria-describedby={touched.email && errors.email ? emailErrId : undefined}
              onChange={handleChange('email')}
              onBlur={handleBlur('email')}
              className={`mt-1.5 block w-full min-h-12 rounded-lg border px-3.5 py-2.5 text-slate-900 ${
                touched.email && errors.email ? 'border-red-500 bg-red-50/30' : 'border-slate-300 bg-white'
              }`}
            />
            {touched.email && errors.email && (
              <p id={emailErrId} className="mt-1.5 text-sm font-medium text-red-700">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={passwordId} className="block text-sm font-semibold text-slate-700">
              Password <span aria-hidden="true" className="text-red-600">*</span>
            </label>
            <p id={passwordHintId} className="mt-0.5 text-xs text-slate-500">
              At least 6 characters.
            </p>
            <div className="relative mt-1.5">
              <input
                ref={passwordRef}
                id={passwordId}
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                enterKeyHint="done"
                value={values.password}
                aria-invalid={touched.password && errors.password ? 'true' : 'false'}
                aria-describedby={
                  touched.password && errors.password
                    ? `${passwordHintId} ${passwordErrId}`
                    : passwordHintId
                }
                onChange={handleChange('password')}
                onBlur={handleBlur('password')}
                className={`block w-full min-h-12 rounded-lg border py-2.5 pe-12 ps-3.5 text-slate-900 ${
                  touched.password && errors.password ? 'border-red-500 bg-red-50/30' : 'border-slate-300 bg-white'
                }`}
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-1 inset-ie-1 inline-flex min-w-10 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              </button>
            </div>
            {touched.password && errors.password && (
              <p id={passwordErrId} className="mt-1.5 text-sm font-medium text-red-700">
                {errors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
          >
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-700 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
