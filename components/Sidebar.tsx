import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const [isLaporanOpen, setIsLaporanOpen] = useState(false);

    const sidebar = useRef<HTMLElement>(null);

    // close on click outside
    useEffect(() => {
        const clickHandler = ({ target }: MouseEvent) => {
            if (!sidebar.current || !(target instanceof Node)) return;
            if (!sidebarOpen || sidebar.current.contains(target)) return;
            setSidebarOpen(false);
        };
        document.addEventListener('click', clickHandler);
        return () => document.removeEventListener('click', clickHandler);
    }, [sidebarOpen, setSidebarOpen]);

    // close if the esc key is pressed
    useEffect(() => {
        const keyHandler = ({ keyCode }: KeyboardEvent) => {
            if (!sidebarOpen || keyCode !== 27) return;
            setSidebarOpen(false);
        };
        document.addEventListener('keydown', keyHandler);
        return () => document.removeEventListener('keydown', keyHandler);
    }, [sidebarOpen, setSidebarOpen]);

    useEffect(() => {
        if (location.pathname.startsWith('/admin/laporan')) {
            setIsLaporanOpen(true);
        }
    }, [location.pathname]);

    const navLinkClass = "flex items-center p-3 my-1 text-gray-300 rounded-lg hover:bg-gray-700 group transition-colors";
    const activeNavLinkClass = "bg-green-600 text-white";
    const isLaporanPath = location.pathname.startsWith('/admin/laporan');

    return (
        <>
            {/* Overlay */}
            <div
                className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-200 md:hidden ${
                    sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
                onClick={() => setSidebarOpen(false)}
                aria-hidden="true"
            ></div>

            {/* Sidebar */}
            <aside
                ref={sidebar}
                className={`fixed inset-y-0 left-0 z-50 w-64 bg-gray-800 text-white flex flex-col transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:flex-shrink-0 ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
                aria-label="Sidebar"
                id="sidebar"
            >
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-semibold">Admin Panel</h2>
                        <p className="text-sm text-gray-400">{user?.namaLengkap} ({user?.role})</p>
                    </div>
                    <button
                        onClick={() => setSidebarOpen(false)}
                        className="text-gray-400 hover:text-white md:hidden"
                        aria-controls="sidebar"
                        aria-expanded={sidebarOpen}
                    >
                         <span className="sr-only">Close sidebar</span>
                        <i className="fas fa-times fa-lg"></i>
                    </button>
                </div>
                <div className="flex-grow overflow-y-auto px-3 py-4">
                    <ul className="space-y-2 font-medium">
                        <li>
                            <NavLink to="/admin/dashboard" className={({isActive}) => `${navLinkClass} ${isActive ? activeNavLinkClass : ''}`} onClick={() => setSidebarOpen(false)}>
                                <i className="fas fa-tachometer-alt w-5 h-5 text-gray-400 group-hover:text-white"></i>
                                <span className="ms-3">Dashboard</span>
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/admin/manajemen-lomba" className={({isActive}) => `${navLinkClass} ${isActive ? activeNavLinkClass : ''}`} onClick={() => setSidebarOpen(false)}>
                                 <i className="fas fa-trophy w-5 h-5 text-gray-400 group-hover:text-white"></i>
                                <span className="ms-3">Manajemen Lomba</span>
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/admin/sertifikat-juara" className={({isActive}) => `${navLinkClass} ${isActive ? activeNavLinkClass : ''}`} onClick={() => setSidebarOpen(false)}>
                                 <i className="fas fa-award w-5 h-5 text-gray-400 group-hover:text-white"></i>
                                <span className="ms-3">Sertifikat Juara</span>
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/admin/manajemen-peserta" className={({isActive}) => `${navLinkClass} ${isActive ? activeNavLinkClass : ''}`} onClick={() => setSidebarOpen(false)}>
                                <i className="fas fa-users w-5 h-5 text-gray-400 group-hover:text-white"></i>
                                <span className="ms-3">Manajemen Peserta</span>
                            </NavLink>
                        </li>
                        <li>
                            <NavLink to="/admin/berita-acara" className={({isActive}) => `${navLinkClass} ${isActive ? activeNavLinkClass : ''}`} onClick={() => setSidebarOpen(false)}>
                                 <i className="fas fa-file-alt w-5 h-5 text-gray-400 group-hover:text-white"></i>
                                <span className="ms-3">Berita Acara</span>
                            </NavLink>
                        </li>
                        <li>
                            <button onClick={() => setIsLaporanOpen(!isLaporanOpen)} className={`w-full text-left ${navLinkClass} ${isLaporanPath ? activeNavLinkClass : ''}`}>
                                 <i className="fas fa-chart-line w-5 h-5 text-gray-400 group-hover:text-white"></i>
                                <span className="ms-3 flex-1">Laporan</span>
                                 <i className={`fas fa-chevron-down transition-transform ${isLaporanOpen ? 'rotate-180' : ''}`}></i>
                            </button>
                            {isLaporanOpen && (
                                <ul className="pl-6 mt-1 space-y-1">
                                    <li>
                                        <NavLink to="/admin/laporan/progress" className={({isActive}) => `${navLinkClass} !p-2 ${isActive ? 'bg-gray-700' : ''}`} onClick={() => setSidebarOpen(false)}>Progress Peserta</NavLink>
                                    </li>
                                    <li>
                                        <NavLink to="/admin/laporan/juara" className={({isActive}) => `${navLinkClass} !p-2 ${isActive ? 'bg-gray-700' : ''}`} onClick={() => setSidebarOpen(false)}>Rekap Juara</NavLink>
                                    </li>
                                    <li>
                                        <NavLink to="/admin/laporan/klasemen" className={({isActive}) => `${navLinkClass} !p-2 ${isActive ? 'bg-gray-700' : ''}`} onClick={() => setSidebarOpen(false)}>Rekap Klasemen</NavLink>
                                    </li>
                                </ul>
                            )}
                        </li>
                        {user?.role === 'admin' && (
                           <>
                                <li>
                                    <NavLink to="/admin/manajemen-user" className={({isActive}) => `${navLinkClass} ${isActive ? activeNavLinkClass : ''}`} onClick={() => setSidebarOpen(false)}>
                                        <i className="fas fa-user-cog w-5 h-5 text-gray-400 group-hover:text-white"></i>
                                        <span className="ms-3">Manajemen User</span>
                                    </NavLink>
                                </li>
                                <li>
                                    <NavLink to="/admin/pengaturan" className={({isActive}) => `${navLinkClass} ${isActive ? activeNavLinkClass : ''}`} onClick={() => setSidebarOpen(false)}>
                                        <i className="fas fa-cog w-5 h-5 text-gray-400 group-hover:text-white"></i>
                                        <span className="ms-3">Pengaturan</span>
                                    </NavLink>
                                </li>
                           </>
                        )}
                    </ul>
                </div>
                <div className="p-4 mt-auto border-t border-gray-700">
                    <button onClick={logout} className="w-full flex items-center justify-center p-2 text-gray-300 rounded-lg hover:bg-red-600 hover:text-white group transition-colors">
                        <i className="fas fa-sign-out-alt w-5 h-5 mr-3"></i>
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;