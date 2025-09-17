// Fix: Imported useState from React to resolve "Cannot find name 'useState'" errors.
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { Klasemen, KategoriLomba } from '../../types';
import { useSettings } from '../../context/SettingsContext';
import ReactDOMServer from 'react-dom/server';
import KopPanitia from '../../components/KopSurat';

// --- Helper Functions ---
const printStyles = `
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @page { size: A4; margin: 1.5cm; }
    body { font-family: 'Times New Roman', serif; font-size: 11pt; color: black; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { border: 1px solid black; padding: 6px; text-align: left; }
    th { background-color: #e9ecef !important; }
    .text-center { text-align: center; }
    h3, h4 { text-align: center; }
    .lomba-group { page-break-inside: avoid; margin-bottom: 1.5rem; }
    .grid-container { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; }
    .grid-item { }
    .info-table { width: auto; margin-top: 0; margin-bottom: 1rem; border: none !important; }
    .info-table td { border: none; padding: 1px 8px 1px 0; }
  </style>
`;

const handlePrint = (title: string, content: string, settings: any) => {
    const kopSuratHTML = ReactDOMServer.renderToString(<KopPanitia settings={settings} />);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
        printWindow.document.write(`<html><head><title>${title}</title>${printStyles}</head><body>${kopSuratHTML}${content}</body></html>`);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => { printWindow.print(); }, 250);
    }
};

// --- Main Layout for Laporan ---
const Laporan: React.FC = () => {
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            {/* Tab navigation removed as requested. Outlet renders the sub-page directly. */}
            <Outlet />
        </div>
    );
};

export default Laporan;

// --- Progress Laporan Page (NEW & IMPROVED) ---
export const ProgressLaporanPage: React.FC = () => {
    const { lomba, peserta, kelasList, loading } = useData();
    const { settings } = useSettings();
    const [activeTab, setActiveTab] = useState<'perLomba' | 'rekap' | 'rekapBelum'>('perLomba');
    const [selectedLomba, setSelectedLomba] = useState<string>('');

    React.useEffect(() => {
        if (lomba.length > 0) {
            setSelectedLomba(lomba[0].nama);
        }
    }, [lomba]);

    const progressPerLombaData = React.useMemo(() => {
        if (!selectedLomba) return [];
        const pesertaDiLomba = new Set(peserta.filter(p => p.lomba === selectedLomba).map(p => p.kelas));
        return kelasList.map(kelas => ({
            kelas,
            status: pesertaDiLomba.has(kelas),
        }));
    }, [selectedLomba, peserta, kelasList]);

    const rekapPendaftaranData = React.useMemo(() => {
        const rekapMap = new Map<string, Set<string>>();
        peserta.forEach(p => {
            if (!rekapMap.has(p.lomba)) {
                rekapMap.set(p.lomba, new Set());
            }
            rekapMap.get(p.lomba)!.add(p.kelas);
        });
        return lomba.map(l => ({
            nama: l.nama,
            kelas: Array.from(rekapMap.get(l.nama) || []).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
        }));
    }, [lomba, peserta]);

    const rekapBelumMendaftarData = React.useMemo(() => {
        const rekapMap = new Map<string, Set<string>>();
        // First, get all classes that HAVE registered for each lomba
        peserta.forEach(p => {
            if (!rekapMap.has(p.lomba)) {
                rekapMap.set(p.lomba, new Set());
            }
            rekapMap.get(p.lomba)!.add(p.kelas);
        });

        // Now, for each lomba, find the classes that are NOT in the map
        return lomba.map(l => {
            const registeredClasses = rekapMap.get(l.nama) || new Set();
            const unregisteredClasses = kelasList.filter(k => !registeredClasses.has(k));
            return {
                nama: l.nama,
                kelas: unregisteredClasses.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
            };
        });
    }, [lomba, peserta, kelasList]);
    
    const onPrint = () => {
        let title = '';
        let content = '';
        if (activeTab === 'perLomba') {
            title = `Laporan Progress Pendaftaran - ${selectedLomba}`;
            content = `
                <h3 class="font-bold text-lg uppercase mt-6 mb-4">Laporan Progress Pendaftaran</h3>
                <table class="info-table">
                    <tbody><tr><td><strong>Lomba</strong></td><td>: ${selectedLomba}</td></tr></tbody>
                </table>
                <table>
                    <thead><tr><th>Kelas</th><th>Status Pendaftaran</th></tr></thead>
                    <tbody>
                        ${progressPerLombaData.map(d => `<tr><td>${d.kelas}</td><td>${d.status ? 'Sudah Mendaftar' : 'Belum Mendaftar'}</td></tr>`).join('')}
                    </tbody>
                </table>
            `;
        } else if (activeTab === 'rekap') {
            title = 'Laporan Rekap Pendaftaran';
            content = `
                <h3 class="font-bold text-lg uppercase mt-6 mb-4">Laporan Rekap Pendaftaran</h3>
                <table>
                    <thead><tr><th>No</th><th>Jenis Lomba</th><th>Kelas Pendaftar</th></tr></thead>
                    <tbody>
                        ${rekapPendaftaranData.map((d, i) => `<tr><td class="text-center">${i + 1}</td><td>${d.nama}</td><td>${d.kelas.join(', ')}</td></tr>`).join('')}
                    </tbody>
                </table>
            `;
        } else {
             title = 'Laporan Rekap Belum Mendaftar';
            content = `
                <h3 class="font-bold text-lg uppercase mt-6 mb-4">Laporan Rekap Belum Mendaftar</h3>
                <table>
                    <thead><tr><th>No</th><th>Jenis Lomba</th><th>Kelas Belum Mendaftar</th></tr></thead>
                    <tbody>
                        ${rekapBelumMendaftarData.map((d, i) => `<tr><td class="text-center">${i + 1}</td><td>${d.nama}</td><td>${d.kelas.join(', ')}</td></tr>`).join('')}
                    </tbody>
                </table>
            `;
        }
        handlePrint(title, content, settings);
    };

    const tabButtonClass = (tabName: 'perLomba' | 'rekap' | 'rekapBelum') =>
        `px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
            activeTab === tabName
                ? 'bg-white dark:bg-gray-800 border-b-2 border-green-500 text-green-600'
                : 'bg-transparent text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
        }`;

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Laporan Progress Peserta</h2>
                <button onClick={onPrint} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                    <i className="fas fa-print mr-2"></i>Cetak Laporan
                </button>
            </div>

            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="flex space-x-2">
                    <button onClick={() => setActiveTab('perLomba')} className={tabButtonClass('perLomba')}>
                        Progress Per Lomba
                    </button>
                    <button onClick={() => setActiveTab('rekap')} className={tabButtonClass('rekap')}>
                        Rekap Pendaftaran
                    </button>
                    <button onClick={() => setActiveTab('rekapBelum')} className={tabButtonClass('rekapBelum')}>
                        Rekap Belum Mendaftar
                    </button>
                </nav>
            </div>

            <div className="mt-4">
                {loading ? <p>Memuat data...</p> : (
                    <>
                        {activeTab === 'perLomba' && (
                            <div>
                                <label htmlFor="lomba-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Pilih Lomba</label>
                                <select id="lomba-select" value={selectedLomba} onChange={e => setSelectedLomba(e.target.value)} className="mt-1 block w-full md:w-1/3 p-2 border border-gray-300 rounded-md dark:bg-gray-700 dark:border-gray-600">
                                    {lomba.map(l => <option key={l.id} value={l.nama}>{l.nama}</option>)}
                                </select>
                                <div className="relative overflow-x-auto mt-4">
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                            <tr><th className="px-6 py-3">Kelas</th><th className="px-6 py-3">Status Pendaftaran</th></tr>
                                        </thead>
                                        <tbody>
                                            {progressPerLombaData.map(d => (
                                                <tr key={d.kelas} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                                    <td className="px-6 py-4 font-medium">{d.kelas}</td>
                                                    <td className={`px-6 py-4 font-semibold ${d.status ? 'text-green-600' : 'text-red-600'}`}>
                                                        {d.status ? 'Sudah Mendaftar' : 'Belum Mendaftar'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                        {activeTab === 'rekap' && (
                             <div>
                                <h3 className="text-lg font-semibold mb-2">Rekap Pendaftar</h3>
                                <div className="relative overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                            <tr><th className="px-6 py-3 w-12">No.</th><th className="px-6 py-3">Jenis Lomba</th><th className="px-6 py-3">Kelas</th></tr>
                                        </thead>
                                        <tbody>
                                            {rekapPendaftaranData.map((d, i) => (
                                                <tr key={d.nama} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                                    <td className="px-6 py-4 text-center">{i + 1}</td>
                                                    <td className="px-6 py-4 font-medium">{d.nama}</td>
                                                    <td className="px-6 py-4">{d.kelas.join(', ')}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                         {activeTab === 'rekapBelum' && (
                             <div>
                                <h3 className="text-lg font-semibold mb-2">Rekap Belum Mendaftar</h3>
                                <div className="relative overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                            <tr><th className="px-6 py-3 w-12">No.</th><th className="px-6 py-3">Jenis Lomba</th><th className="px-6 py-3">Kelas</th></tr>
                                        </thead>
                                        <tbody>
                                            {rekapBelumMendaftarData.map((d, i) => (
                                                <tr key={d.nama} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                                    <td className="px-6 py-4 text-center">{i + 1}</td>
                                                    <td className="px-6 py-4 font-medium">{d.nama}</td>
                                                    <td className="px-6 py-4">{d.kelas.join(', ')}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

// --- Juara Laporan Page (UNTOUCHED) ---
export const JuaraLaporanPage: React.FC = () => {
    const { lomba, loading } = useData();
    const { settings } = useSettings();
    const [filterKategori, setFilterKategori] = useState<KategoriLomba | ''>('');

    const juaraData = React.useMemo(() => {
        return lomba
            .filter(l => l.pemenang && l.pemenang.length > 0)
            .filter(l => filterKategori === '' || l.kategori === filterKategori);
    }, [lomba, filterKategori]);

    const onPrint = () => {
        const title = `LAPORAN REKAP JUARA ${filterKategori ? filterKategori.toUpperCase() : ''}`;
        const content = `
            <h3 class="font-bold text-lg uppercase mt-6 mb-4">${title}</h3>
            ${juaraData.map(l => `
                <div class="lomba-group">
                    <h4 class="font-bold underline mb-2">${l.nama.toUpperCase()}</h4>
                    <table>
                         <thead>
                            <tr>
                                <th class="w-1/4">Peringkat</th>
                                <th>Nama</th>
                                <th>Kelas</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${l.pemenang.sort((a,b) => a.peringkat - b.peringkat).map(p => `
                                <tr>
                                    <td>Juara ${p.peringkat}</td>
                                    <td>${p.nama}</td>
                                    <td>${p.kelas}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            `).join('')}
        `;
        handlePrint(title, content, settings);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Rekapitulasi Juara</h2>
                <div className="flex items-center gap-4">
                     <select value={filterKategori} onChange={(e) => setFilterKategori(e.target.value as KategoriLomba | '')} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                        <option value="">Semua Kategori</option>
                        <option value="Olahraga">Olahraga</option>
                        <option value="Seni">Seni</option>
                    </select>
                    <button onClick={onPrint} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        <i className="fas fa-print mr-2"></i>Cetak Laporan
                    </button>
                </div>
            </div>
             {loading ? <p>Memuat data...</p> : (
                <div className="space-y-6">
                    {juaraData.map(lomba => (
                        <div key={lomba.id} className="p-4 border rounded-lg dark:border-gray-700">
                             <h3 className="font-bold text-lg mb-2">{lomba.nama}</h3>
                             <table className="w-full text-sm">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th className="px-4 py-2">Peringkat</th>
                                        <th className="px-4 py-2">Nama</th>
                                        <th className="px-4 py-2">Kelas</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {lomba.pemenang.sort((a,b) => a.peringkat - b.peringkat).map((p, i) => (
                                        <tr key={i} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                            <td className="px-4 py-2 font-medium">Juara ${p.peringkat}</td>
                                            <td className="px-4 py-2">{p.nama}</td>
                                            <td className="px-4 py-2">{p.kelas}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ))}
                     {juaraData.length === 0 && <p className="text-center text-gray-500 py-8">Tidak ada data juara untuk ditampilkan.</p>}
                </div>
            )}
        </div>
    );
};

// --- Klasemen Laporan Page (UNTOUCHED) ---
export const KlasemenLaporanPage: React.FC = () => {
    const { klasemen, loading, syncKlasemen } = useData();
    const { settings } = useSettings();
    const [isSyncing, setIsSyncing] = useState(false);

    const handleSync = async () => {
        setIsSyncing(true);
        await syncKlasemen();
        setIsSyncing(false);
    }

    const sortedKlasemen = React.useMemo(() => {
        const klasemenWithPoints = klasemen.map(k => ({
            ...k,
            totalPoin: (k.emas * settings.points.emas) + (k.perak * settings.points.perak) + (k.perunggu * settings.points.perunggu),
            totalMedali: k.emas + k.perak + k.perunggu,
        }));

        return [...klasemenWithPoints].sort((a, b) => {
            if (a.totalPoin !== b.totalPoin) return b.totalPoin - a.totalPoin;
            if (a.emas !== b.emas) return b.emas - a.emas;
            if (a.perak !== b.perak) return b.perak - a.perak;
            if (a.perunggu !== b.perunggu) return b.perunggu - a.perunggu;
            return a.kelas.localeCompare(b.kelas);
        });
    }, [klasemen, settings.points]);

    const onPrint = () => {
        const content = `
            <h3 class="font-bold text-lg uppercase mt-6 mb-4">LAPORAN REKAP KLASEMEN AKHIR</h3>
            <table>
                <thead>
                    <tr>
                        <th class="text-center">Peringkat</th>
                        <th>Kelas</th>
                        <th class="text-center">Emas</th>
                        <th class="text-center">Perak</th>
                        <th class="text-center">Perunggu</th>
                        <th class="text-center">Total Poin</th>
                    </tr>
                </thead>
                <tbody>
                    ${sortedKlasemen.map((d, i) => `
                        <tr>
                            <td class="text-center">${i + 1}</td>
                            <td>${d.kelas}</td>
                            <td class="text-center">${d.emas}</td>
                            <td class="text-center">${d.perak}</td>
                            <td class="text-center">${d.perunggu}</td>
                            <td class="text-center">${d.totalPoin}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
        handlePrint('Laporan Rekap Klasemen', content, settings);
    };

    return (
        <div>
            <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
                <h2 className="text-xl font-semibold">Rekapitulasi Klasemen Akhir</h2>
                <div className="flex gap-2">
                    <button onClick={handleSync} disabled={isSyncing} className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors disabled:bg-gray-400">
                        <i className={`fas ${isSyncing ? 'fa-spinner fa-spin' : 'fa-sync-alt'} mr-2`}></i>
                        {isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Klasemen'}
                    </button>
                    <button onClick={onPrint} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        <i className="fas fa-print mr-2"></i>Cetak Laporan
                    </button>
                </div>
            </div>
             {loading ? <p>Memuat data...</p> : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-3">Peringkat</th>
                                <th className="px-6 py-3">Kelas</th>
                                <th className="px-6 py-3">🥇</th>
                                <th className="px-6 py-3">🥈</th>
                                <th className="px-6 py-3">🥉</th>
                                <th className="px-6 py-3">Total Poin</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedKlasemen.map((d, i) => (
                                <tr key={d.kelas} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                    <td className="px-6 py-4 font-medium text-center">{i + 1}</td>
                                    <td className="px-6 py-4 font-medium">{d.kelas}</td>
                                    <td className="px-6 py-4 text-center">{d.emas}</td>
                                    <td className="px-6 py-4 text-center">{d.perak}</td>
                                    <td className="px-6 py-4 text-center">{d.perunggu}</td>
                                    <td className="px-6 py-4 font-bold text-center">{d.totalPoin}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};