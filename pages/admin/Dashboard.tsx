import React from 'react';
import { NavLink } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';

// --- Redesigned StatCard Component ---
interface StatCardProps {
    title: string;
    value: number | string;
    icon: string;
    bgColor: string;
    iconColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, bgColor, iconColor }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 flex items-center justify-between transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</p>
            <p className="text-4xl font-bold text-gray-900 dark:text-white mt-1">{value}</p>
        </div>
        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${bgColor}`}>
            <i className={`fas ${icon} text-3xl ${iconColor}`}></i>
        </div>
    </div>
);

// --- Quick Action Link Component ---
interface QuickActionProps {
    to: string;
    icon: string;
    label: string;
}

const QuickActionLink: React.FC<QuickActionProps> = ({ to, icon, label }) => (
    <NavLink to={to} className="flex items-center p-3 text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600/50 transition-all duration-300 ease-in-out transform hover:translate-x-2">
        <i className={`fas ${icon} w-6 text-center text-green-500`}></i>
        <span className="ml-4 font-medium">{label}</span>
    </NavLink>
);

// --- Main Dashboard Component ---
const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const { peserta, lomba, kelasList, loading } = useData();

    const totalPeserta = peserta.length;
    const totalLomba = lomba.length;
    const totalKelas = kelasList.length;

    const upcomingLomba = lomba
        .filter(l => new Date(l.tanggal) >= new Date())
        .sort((a, b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime())
        .slice(0, 3);

    if (loading) {
        return <div className="text-center text-lg">Loading Dashboard...</div>
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="animate-fade-in-up">
                <h1 className="text-4xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
                <p className="text-lg text-gray-500 dark:text-gray-400 mt-1">Selamat datang kembali, {user?.namaLengkap}!</p>
            </div>
            
            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}><StatCard title="Total Peserta" value={totalPeserta} icon="fa-users" bgColor="bg-green-100 dark:bg-green-900/50" iconColor="text-green-500" /></div>
                <div className="animate-fade-in-up" style={{ animationDelay: '200ms' }}><StatCard title="Total Lomba" value={totalLomba} icon="fa-trophy" bgColor="bg-blue-100 dark:bg-blue-900/50" iconColor="text-blue-500" /></div>
                <div className="animate-fade-in-up" style={{ animationDelay: '300ms' }}><StatCard title="Total Kelas" value={totalKelas} icon="fa-school" bgColor="bg-yellow-100 dark:bg-yellow-900/50" iconColor="text-yellow-500" /></div>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Left Column: Welcome & Upcoming */}
                <div className="lg:col-span-3 space-y-8">
                    {/* Welcome Panel */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg animate-fade-in-up" style={{ animationDelay: '400ms' }}>
                        <h2 className="text-2xl font-bold mb-4 flex items-center"><i className="fas fa-rocket text-green-500 mr-3"></i>Selamat Datang di Panel Admin</h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            Panel ini memberikan Anda akses penuh untuk mengelola seluruh aspek OSIS CUP MANSABA 2025. 
                            Gunakan menu di samping atau Aksi Cepat untuk navigasi yang lebih mudah dan efisien.
                        </p>
                    </div>

                    {/* Upcoming Lomba Panel */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg animate-fade-in-up" style={{ animationDelay: '500ms' }}>
                        <h2 className="text-2xl font-bold mb-4 flex items-center"><i className="fas fa-calendar-alt text-blue-500 mr-3"></i>Jadwal Lomba Terdekat</h2>
                        <div className="space-y-4">
                            {upcomingLomba.length > 0 ? (
                                upcomingLomba.map(lomba => (
                                    <div key={lomba.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                        <div>
                                            <p className="font-semibold text-gray-800 dark:text-white">{lomba.nama}</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{lomba.tempat}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-semibold text-green-600 dark:text-green-400">
                                                {new Date(lomba.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}
                                            </p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">{lomba.jam} WIB</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 dark:text-gray-400 text-center py-4">Tidak ada lomba yang akan datang.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Quick Actions */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg animate-fade-in-up" style={{ animationDelay: '600ms' }}>
                    <h2 className="text-2xl font-bold mb-4 flex items-center"><i className="fas fa-bolt text-yellow-500 mr-3"></i>Aksi Cepat</h2>
                    <div className="space-y-3">
                        <QuickActionLink to="/admin/manajemen-lomba" icon="fa-trophy" label="Manajemen Lomba" />
                        <QuickActionLink to="/admin/manajemen-peserta" icon="fa-users" label="Manajemen Peserta" />
                        <QuickActionLink to="/admin/berita-acara" icon="fa-file-alt" label="Buat Berita Acara" />
                        <QuickActionLink to="/admin/laporan/klasemen" icon="fa-chart-bar" label="Lihat Laporan Klasemen" />
                        {user?.role === 'admin' && (
                            <QuickActionLink to="/admin/manajemen-user" icon="fa-user-cog" label="Manajemen User" />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
