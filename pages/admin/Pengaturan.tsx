import React, { useState } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import Swal from 'sweetalert2';
import { useSettings } from '../../context/SettingsContext';
import { MedalPoints } from '../../types';

const Pengaturan: React.FC = () => {
    const { settings, updateSettings } = useSettings();
    const { register, handleSubmit, formState: { errors } } = useForm<MedalPoints>({
        defaultValues: settings.points,
    });
    const [logoPreview, setLogoPreview] = useState<string | null>(settings.logo);

    const handleLogoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveLogo = () => {
        updateSettings({ logo: logoPreview });
        Swal.fire({
            icon: 'success',
            title: 'Logo Berhasil Disimpan',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
        });
    };

    const onPointsSubmit: SubmitHandler<MedalPoints> = (data) => {
        const numericData = {
            emas: Number(data.emas),
            perak: Number(data.perak),
            perunggu: Number(data.perunggu),
        };
        updateSettings({ points: numericData });
        Swal.fire({
            icon: 'success',
            title: 'Poin Berhasil Disimpan',
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000,
        });
    };
    
    const inputStyles = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600";
    const labelStyles = "block text-sm font-medium text-gray-700 dark:text-gray-300";

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Pengaturan Aplikasi</h1>

            {/* Logo Settings Card */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold mb-4">Pengaturan Logo Kegiatan</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="md:col-span-1">
                        <p className={labelStyles}>Preview Logo</p>
                        <div className="mt-2 w-32 h-32 flex items-center justify-center border-2 border-dashed rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                            {logoPreview ? (
                                <img src={logoPreview} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                            ) : (
                                <span className="text-gray-400 text-sm">No Logo</span>
                            )}
                        </div>
                    </div>
                    <div className="md:col-span-2 space-y-4">
                        <div>
                             <label htmlFor="logo-upload" className={labelStyles}>Upload Logo Baru</label>
                             <input 
                                id="logo-upload" 
                                type="file" 
                                accept="image/*"
                                onChange={handleLogoChange}
                                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100 dark:file:bg-gray-600 dark:file:text-gray-300 dark:hover:file:bg-gray-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">Gunakan file .PNG dengan background transparan untuk hasil terbaik.</p>
                        </div>
                        <button onClick={handleSaveLogo} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                            <i className="fas fa-save mr-2"></i>Simpan Logo
                        </button>
                    </div>
                </div>
            </div>

            {/* Medal Points Settings Card */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold mb-4">Pengaturan Poin Medali</h2>
                <form onSubmit={handleSubmit(onPointsSubmit)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label htmlFor="emas" className={labelStyles}>🥇 Poin Emas (Juara 1)</label>
                            <input type="number" id="emas" {...register('emas', { required: true, valueAsNumber: true })} className={inputStyles} />
                        </div>
                        <div>
                            <label htmlFor="perak" className={labelStyles}>🥈 Poin Perak (Juara 2)</label>
                            <input type="number" id="perak" {...register('perak', { required: true, valueAsNumber: true })} className={inputStyles} />
                        </div>
                        <div>
                            <label htmlFor="perunggu" className={labelStyles}>🥉 Poin Perunggu (Juara 3)</label>
                            <input type="number" id="perunggu" {...register('perunggu', { required: true, valueAsNumber: true })} className={inputStyles} />
                        </div>
                    </div>
                    <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                        <i className="fas fa-save mr-2"></i>Simpan Poin
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Pengaturan;
