import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Navigate } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { signIn, requestPasswordReset } from '../services/authService';
import { loginSchema } from '../utils/validators';
import { useAuth } from '../hooks/useAuth.jsx';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';

export default function Login() {
  const { session } = useAuth();
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [mensajeReset, setMensajeReset] = useState('');

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  if (session) return <Navigate to="/dashboard" replace />;

  async function onSubmit(values) {
    setErrorGeneral('');
    setEnviando(true);
    try {
      await signIn(values.email, values.password);
    } catch (err) {
      setErrorGeneral('Correo o contraseña incorrectos. Verifica tus datos e intenta de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  async function handleReset() {
    const email = getValues('email');
    if (!email) {
      setErrorGeneral('Ingresa tu correo para poder enviarte el enlace de recuperación.');
      return;
    }
    try {
      await requestPasswordReset(email);
      setMensajeReset('Te enviamos un enlace para restablecer tu contraseña.');
    } catch (err) {
      setErrorGeneral('No pudimos enviar el enlace de recuperación. Intenta más tarde.');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-ec-bg px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div className="h-12 w-12 rounded-xl bg-ec-dark flex items-center justify-center mb-3">
            <Leaf size={24} className="text-ec-emerald100" />
          </div>
          <h1 className="text-lg font-semibold text-ec-dark">EC Carbon Manager</h1>
          <p className="text-sm text-ec-slate/60">Estrategia Climática</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card p-6 space-y-4">
          <Input
            label="Correo electrónico"
            type="email"
            placeholder="nombre@empresa.com"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Contraseña"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password')}
          />

          {errorGeneral && <p className="text-xs text-red-600">{errorGeneral}</p>}
          {mensajeReset && <p className="text-xs text-ec-emerald">{mensajeReset}</p>}

          <Button type="submit" disabled={enviando} className="w-full justify-center">
            {enviando ? 'Ingresando…' : 'Ingresar'}
          </Button>

          <button
            type="button"
            onClick={handleReset}
            className="w-full text-center text-xs text-ec-slate/60 hover:text-ec-dark"
          >
            ¿Olvidaste tu contraseña?
          </button>
        </form>
      </div>
    </div>
  );
}
