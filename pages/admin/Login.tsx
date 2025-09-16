
import React, { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';

type LoginFormInputs = {
    username: string;
    password?: string;
};

const Login: React.FC = () => {
    const { register, handleSubmit, formState: { errors } } = useForm<LoginFormInputs>();
    const [loginError, setLoginError] = useState<string>('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();
    const { settings } = useSettings();

    const onSubmit: SubmitHandler<LoginFormInputs> = async (data) => {
        setLoginError('');
        setIsLoading(true);
        const success = await login(data.username, data.password);
        setIsLoading(false);
        if (success) {
            navigate('/admin/dashboard');
        } else {
            setLoginError('Username atau password salah.');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100 dark:bg-gray-900">
            <div className="w-full max-w-md p-8 space-y-8 bg-white dark:bg-gray-800 rounded-lg shadow-lg animate-fade-in-up">
                <div className="text-center">
                    {settings.logo && (
                        <div className="flex justify-center mb-6">
                            <img src={settings.logo} alt="Event Logo" className="h-24 object-contain" />
                        </div>
                    )}
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Login</h1>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">OSIS CUP MA NU 01 BANYUPUTIH 2025</p>
                </div>
                <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
                    <div>
                        <label htmlFor="username" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Username</label>
                        <input
                            id="username"
                            type="text"
                            {...register('username', { required: 'Username wajib diisi' })}
                            className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            placeholder="username"
                        />
                         {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
                    </div>
                    <div className="relative">
                        <label htmlFor="password"  className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Password</label>
                        <input
                            id="password"
                            type={showPassword ? 'text' : 'password'}
                            {...register('password', { required: 'Password wajib diisi' })}
                            className="bg-gray-50 border border-gray-300 text-gray-900 sm:text-sm rounded-lg focus:ring-green-500 focus:border-green-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white"
                            placeholder="••••••••"
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 top-7 px-3 flex items-center text-sm leading-5 text-gray-500">
                            <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                        </button>
                         {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                    </div>
                     {loginError && <p className="text-red-500 text-sm text-center">{loginError}</p>}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full px-5 py-3 text-base font-medium text-center text-white bg-green-600 rounded-lg hover:bg-green-700 focus:ring-4 focus:ring-green-300 dark:focus:ring-green-900 transition-all duration-300 disabled:bg-gray-400"
                    >
                        {isLoading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                 <div className="text-center mt-4">
                    <NavLink to="/" className="text-sm font-medium text-green-600 hover:underline dark:text-green-500">
                        <i className="fas fa-arrow-left mr-2"></i>Kembali ke Halaman Utama
                    </NavLink>
                </div>
            </div>
        </div>
    );
};

export default Login;
