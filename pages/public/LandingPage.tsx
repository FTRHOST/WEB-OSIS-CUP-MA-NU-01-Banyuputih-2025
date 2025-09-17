import React, { useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Lomba } from '../../types';

const athleteImage = 'https://png.pngtree.com/png-vector/20240317/ourmid/pngtree-group-of-athletes-from-different-kinds-of-sports-png-image_12000420.png';

const LombaDisplayCard: React.FC<Pick<Lomba, 'nama' | 'icon' | 'kategori'>> = ({ nama, icon, kategori }) => (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 text-center transform transition-all duration-300 ease-in-out hover:scale-105 hover:shadow-2xl cursor-pointer border border-gray-200 dark:border-gray-700">
        <i className={`fas ${icon} text-4xl text-green-500 mb-4`}></i>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{nama}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">{kategori}</p>
    </div>
);


const LandingPage: React.FC = () => {
    const { lomba: dataLomba, loading } = useData();

    const uniqueLombaForDisplay = useMemo(() => {
        const uniqueLombaMap = new Map<string, Lomba>();
        dataLomba.forEach(lomba => {
            const baseName = lomba.nama.replace(/ \((Putra|Putri)\)/, '').trim();
            if (!uniqueLombaMap.has(baseName)) {
                uniqueLombaMap.set(baseName, { ...lomba, nama: baseName });
            }
        });
        return Array.from(uniqueLombaMap.values());
    }, [dataLomba]);
    
    const olahraga = uniqueLombaForDisplay.filter(l => l.kategori === 'Olahraga');
    const seni = uniqueLombaForDisplay.filter(l => l.kategori === 'Seni');

    return (
        <div>
            {/* Hero Section */}
            <section className="bg-white dark:bg-gray-800 flex items-center">
                <div className="grid max-w-screen-xl px-4 py-20 mx-auto lg:gap-8 xl:gap-16 lg:py-32 lg:grid-cols-12">
                    <div className="mr-auto place-self-center lg:col-span-6 animate-fade-in-up">
                        <h1 className="max-w-2xl mb-6 text-4xl font-extrabold tracking-tight leading-none md:text-5xl xl:text-6xl">
                            <span className="text-gray-900 dark:text-white">OSIS CUP </span><span className="text-green-600 drop-shadow-md">MANSABA 2025</span>
                        </h1>
                        <p className="max-w-2xl mb-8 font-normal text-gray-600 md:text-lg lg:text-xl dark:text-gray-300 leading-relaxed" style={{ animationDelay: '150ms' }}>
                           Tunjukkan Bakatmu, Raih Kemenangan! <br />
                           Jadilah bagian dari ajang kreativitas dan sportivitas terbesar untuk siswa-siswi MA NU 01 Banyuputih. <br />
                           Segera daftarkan dirimu dan ukir prestasi!
                        </p>
                        <NavLink to="/pendaftaran" className="inline-flex items-center justify-center px-6 py-3 text-base font-medium text-center text-white bg-green-700 rounded-lg hover:bg-green-800 focus:ring-4 focus:ring-green-300 dark:focus:ring-green-900 transition-transform transform hover:scale-105 shadow-lg" style={{ animationDelay: '300ms' }}>
                            Daftar Sekarang!
                            <i className="fas fa-arrow-right ml-2"></i>
                        </NavLink>
                    </div>
                    <div className="hidden lg:mt-0 lg:col-span-6 lg:flex items-center justify-center">
                         <img src={athleteImage} alt="Athlete" className="rounded-lg transition-transform transform hover:scale-110 duration-300 ease-in-out animate-fade-in-up" style={{ animationDelay: '450ms' }}/>
                    </div>
                </div>
            </section>

            {/* Jenis Lomba Section */}
            <section className="py-12 bg-gray-50 dark:bg-gray-900">
                <div className="max-w-screen-xl mx-auto px-4">
                    <div className="text-center mb-10 animate-fade-in-up">
                        <h2 className="text-3xl font-bold">Kategori Perlombaan</h2>
                        <p className="text-gray-500 dark:text-gray-400">Temukan Lomba yang Sesuai dengan Bakatmu</p>
                    </div>
                    {loading ? <div className="text-center">Loading...</div> : <>
                        <div className="mb-12">
                            <h3 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-6 border-l-4 border-green-500 pl-4">Olahraga</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                                {olahraga.map((lomba, index) => <div key={lomba.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}><LombaDisplayCard {...lomba} /></div>)}
                            </div>
                        </div>

                         <div>
                            <h3 className="text-2xl font-bold text-green-600 dark:text-green-400 mb-6 border-l-4 border-green-500 pl-4">Seni</h3>
                             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                                {seni.map((lomba, index) => <div key={lomba.id} className="animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}><LombaDisplayCard {...lomba} /></div>)}
                            </div>
                        </div>
                    </>}
                </div>
            </section>

             {/* Contact and Social Media Section */}
            <section className="bg-white dark:bg-gray-800 py-16">
                <div className="max-w-screen-xl mx-auto px-4">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold">Informasi Lebih Lanjut</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center md:text-left">
                        {/* Left Column: Address */}
                        <div className="md:text-left">
                            <p className="text-gray-600 dark:text-gray-400">
                                <i className="fas fa-map-marker-alt mr-2 text-green-500"></i>
                                MA NU 01 BANYUPUTIH<br/>
                                Jl. Lapangan 9A, Banyuputih Batang 51271
                            </p>
                        </div>

                        {/* Middle Column: Contact Button */}
                        <div className="text-center">
                            <NavLink to="/kontak" className="inline-block bg-green-600 text-white font-bold py-4 px-10 rounded-lg hover:bg-green-700 transition-transform transform hover:scale-105">
                                Hubungi Panitia
                            </NavLink>
                        </div>

                        {/* Right Column: Social Media */}
                        <div className="flex justify-center md:justify-end items-center space-x-6">
                            <a href="/#" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-green-500 transition-all duration-300 transform hover:scale-110">
                                <i className="fab fa-instagram fa-2x"></i>
                            </a>
                            <a href="/#" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-green-500 transition-all duration-300 transform hover:scale-110">
                                <i className="fab fa-tiktok fa-2x"></i>
                            </a>
                            <a href="/#" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-green-500 transition-all duration-300 transform hover:scale-110">
                                <i className="fab fa-facebook fa-2x"></i>
                            </a>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default LandingPage;
