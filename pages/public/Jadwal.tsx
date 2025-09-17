import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { Lomba, KategoriLomba } from '../../types';

const Modal: React.FC<{ lomba: Lomba; onClose: () => void }> = ({ lomba, onClose }) => {
    const { peserta } = useData();
    const pesertaLomba = peserta.filter(p => p.lomba === lomba.nama);
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4 transition-opacity duration-300">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg relative max-h-[90vh] overflow-y-auto animate-fade-in-up">
                <div className="sticky top-0 bg-white dark:bg-gray-800 p-4 border-b dark:border-gray-700 flex justify-between items-center">
                    <h3 className="text-2xl font-bold">{lomba.nama}</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-white text-2xl">&times;</button>
                </div>
                <div className="p-6 space-y-4">
                    <p><strong>Kategori:</strong> <span className="bg-green-100 text-green-800 text-xs font-medium me-2 px-2.5 py-0.5 rounded dark:bg-green-900 dark:text-green-300">{lomba.kategori}</span></p>
                    <p><strong>Tanggal & Waktu:</strong> {new Date(lomba.tanggal).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} - {lomba.jam} WIB</p>
                    <p><strong>Tempat:</strong> {lomba.tempat}</p>
                    <p><strong>Juri/Wasit:</strong> {lomba.juriWasit.join(', ')}</p>

                    <div className="pt-4 border-t dark:border-gray-700">
                        <h4 className="font-semibold text-lg mb-2">Daftar Pemenang</h4>
                        {lomba.pemenang && lomba.pemenang.length > 0 ? (
                            <ul className="space-y-2">
                                {lomba.pemenang.sort((a,b) => a.peringkat - b.peringkat).map(p => (
                                    <li key={p.peringkat} className="flex items-center p-2 rounded-md bg-gray-50 dark:bg-gray-700">
                                        <i className={`fas fa-trophy mr-3 ${p.peringkat === 1 ? 'text-yellow-400' : p.peringkat === 2 ? 'text-gray-400' : 'text-yellow-600'}`}></i>
                                        <span><strong>Juara {p.peringkat}:</strong> {p.nama} ({p.kelas})</span>
                                    </li>
                                ))}
                            </ul>
                        ) : <p className="text-gray-500">Belum ada pemenang.</p>}
                    </div>
                     <div className="pt-4 border-t dark:border-gray-700">
                        <h4 className="font-semibold text-lg mb-2">Peserta Terdaftar ({pesertaLomba.length})</h4>
                         {pesertaLomba.length > 0 ? (
                            <ul className="list-disc list-inside">
                                {pesertaLomba.map(p => <li key={p.id}>{p.nama} ({p.kelas})</li>)}
                            </ul>
                        ) : <p className="text-gray-500">Belum ada peserta terdaftar.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

const Jadwal: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'Semua' | KategoriLomba>('Semua');
    const [selectedLomba, setSelectedLomba] = useState<Lomba | null>(null);
    const { lomba: dataLomba, loading } = useData();

    const filteredLomba = useMemo(() => {
        const sorted = [...dataLomba].sort((a,b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime());
        if (activeTab === 'Semua') return sorted;
        return sorted.filter(l => l.kategori === activeTab);
    }, [activeTab, dataLomba]);

    const tabs: ('Semua' | KategoriLomba)[] = ['Semua', 'Olahraga', 'Seni'];
    
    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold mb-6 text-center animate-fade-in-up">Jadwal Lomba</h1>
            <div className="mb-6 flex justify-center animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <div className="bg-gray-200 dark:bg-gray-700 rounded-lg p-1 flex space-x-1">
                    {tabs.map(tab => (
                        <button 
                            key={tab} 
                            onClick={() => setActiveTab(tab)} 
                            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === tab ? 'bg-green-500 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>
            {loading ? <div className="text-center">Memuat jadwal...</div> :
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLomba.map((lomba, index) => (
                    <div 
                        key={lomba.id} 
                        onClick={() => setSelectedLomba(lomba)} 
                        className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all transform ease-in-out duration-300 animate-fade-in-up"
                        style={{ animationDelay: `${200 + index * 50}ms` }}
                    >
                        <div className="flex items-center mb-2">
                             <i className={`fas ${lomba.icon} text-green-500 text-xl mr-3`}></i>
                             <h2 className="text-xl font-bold text-gray-900 dark:text-white">{lomba.nama}</h2>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 ml-8">{lomba.kategori}</p>
                        <p className="flex items-center mb-2"><i className="far fa-calendar-alt w-4 mr-2 text-green-500 text-center"></i> {new Date(lomba.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
                        <p className="flex items-center"><i className="far fa-clock w-4 mr-2 text-green-500 text-center"></i> {lomba.jam} WIB</p>
                        <p className="flex items-center mt-2"><i className="fas fa-map-marker-alt w-4 mr-2 text-green-500 text-center"></i> {lomba.tempat}</p>
                    </div>
                ))}
            </div>
            }
            {selectedLomba && <Modal lomba={selectedLomba} onClose={() => setSelectedLomba(null)} />}
        </div>
    );
};

export default Jadwal;
