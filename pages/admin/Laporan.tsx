import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { dataPeserta, dataLomba, dataKlasemen, kelasList } from '../../data/data';
import KopPanitia from '../../components/KopSurat';
import { useSettings } from '../../context/SettingsContext';

const PrintButton: React.FC<{ elementId: string, title: string }> = ({ elementId, title }) => {
    const handlePrint = () => {
        const printContents = document.getElementById(elementId)?.innerHTML;
        const kopSurat = document.getElementById('kop-surat-laporan')?.innerHTML;
        
        if (printContents) {
            const printWindow = window.open('', '_blank');
            printWindow?.document.write(`
              <html>
                <head>
                  <title>${title}</title>
                  <script src="https://cdn.tailwindcss.com"></script>
                  <style>
                    @page {
                        size: 21.5cm 33cm; /* F4 size */
                        margin: 1.5cm;
                    }
                    body { font-family: 'Times New Roman', serif; }
                    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
                    th, td { border: 1px solid #333; padding: 8px; text-align: left; }
                    th { background-color: #f2f2f2 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    h2, h3, h4 { margin-bottom: 1rem; text-align: center; }
                    .no-print { display: none !important; }
                  </style>
                </head>
                <body>
                    ${kopSurat || ''}
                    <h3 class="text-xl font-bold uppercase">${title}</h3>
                    ${printContents}
                </body>
              </html>
            `);
            printWindow?.document.close();
            printWindow?.focus();
            setTimeout(() => {
                printWindow?.print();
            }, 250);
        }
    };
    return (
        <button onClick={handlePrint} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 no-print">
            <i className="fas fa-print mr-2"></i>Cetak Laporan
        </button>
    );
};

const ProgressPesertaContent: React.FC = () => {
    const [selectedLombaId, setSelectedLombaId] = useState<string>('');

    const progressData = React.useMemo(() => {
        if (!selectedLombaId) return [];
        const lombaName = dataLomba.find(l => l.id.toString() === selectedLombaId)?.nama;
        if (!lombaName) return [];
        return kelasList.map(kelas => ({
            kelas,
            status: dataPeserta.some(p => p.kelas === kelas && p.lomba === lombaName) ? 'Sudah Mendaftar' : 'Belum Mendaftar',
        }));
    }, [selectedLombaId]);

    return (
        <div>
            <div className="mb-4 no-print">
                <label htmlFor="lomba-progress-filter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pilih Lomba</label>
                <select 
                    id="lomba-progress-filter" 
                    value={selectedLombaId} 
                    onChange={e => setSelectedLombaId(e.target.value)}
                    className="w-full p-2 border rounded-lg dark:bg-gray-600 dark:border-gray-500"
                >
                    <option value="">-- Tampilkan Progress Lomba --</option>
                    {dataLomba.map(l => <option key={l.id} value={l.id}>{l.nama}</option>)}
                </select>
            </div>
            <div id="progress-report">
                {selectedLombaId ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-gray-200 dark:bg-gray-600"><tr><th className="px-4 py-2 text-left">Kelas</th><th className="px-4 py-2 text-center">Status Pendaftaran</th></tr></thead>
                            <tbody>
                                {progressData.map(({ kelas, status }) => (
                                    <tr key={kelas} className="border-b dark:border-gray-600">
                                        <td className="px-4 py-2 font-medium">{kelas}</td>
                                        <td className={`px-4 py-2 text-center font-semibold ${status === 'Sudah Mendaftar' ? 'text-green-600' : 'text-red-500'}`}>{status}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : <div className="text-center text-gray-500 p-8"><p>Silakan pilih lomba untuk melihat progress pendaftaran per kelas.</p></div>}
            </div>
        </div>
    );
};

const RekapPendaftaranContent: React.FC = () => {
    const rekapTerdaftar = React.useMemo(() => {
        return dataLomba.map(lomba => {
            const kelasTerdaftar = [...new Set(dataPeserta
                .filter(p => p.lomba === lomba.nama)
                .map(p => p.kelas))]
                .sort();
            return {
                id: lomba.id,
                nama: lomba.nama,
                kelas: kelasTerdaftar.join(', '),
            };
        });
    }, []);

    const rekapBelumMendaftar = React.useMemo(() => {
        return dataLomba.map(lomba => {
            const kelasTerdaftarSet = new Set(dataPeserta.filter(p => p.lomba === lomba.nama).map(p => p.kelas));
            const kelasBelumDaftar = kelasList
                .filter(k => !kelasTerdaftarSet.has(k))
                .sort();
            return {
                id: lomba.id,
                nama: lomba.nama,
                kelas: kelasBelumDaftar.join(', '),
            };
        });
    }, []);

    return (
         <div className="space-y-12">
            {/* Rekap Pendaftar Section */}
            <div>
                <div className="flex justify-between items-center mb-2">
                    <h4 className="font-bold text-lg">Rekap Pendaftar</h4>
                    <PrintButton 
                        elementId="rekap-terdaftar-report" 
                        title="Laporan Rekap Pendaftar" 
                    />
                </div>
                <div id="rekap-terdaftar-report">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-200 dark:bg-gray-600">
                            <tr>
                                <th className="px-4 py-2 text-left w-12">No.</th>
                                <th className="px-4 py-2 text-left w-1/3">Jenis Lomba</th>
                                <th className="px-4 py-2 text-left">Kelas</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rekapTerdaftar.map((item, index) => (
                                <tr key={item.id} className="border-b dark:border-gray-600">
                                    <td className="px-4 py-2 text-center">{index + 1}</td>
                                    <td className="px-4 py-2 font-medium">{item.nama}</td>
                                    <td className="px-4 py-2">{item.kelas || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Rekap Belum Mendaftar Section */}
            <div>
                <div className="flex justify-between items-center mb-2">
                    <h4 className="font-bold text-lg">Rekap Belum Mendaftar</h4>
                    <PrintButton 
                        elementId="rekap-belum-mendaftar-report" 
                        title="Laporan Rekap Belum Mendaftar" 
                    />
                </div>
                <div id="rekap-belum-mendaftar-report">
                    <table className="w-full text-sm">
                        <thead className="bg-gray-200 dark:bg-gray-600">
                            <tr>
                                <th className="px-4 py-2 text-left w-12">No.</th>
                                <th className="px-4 py-2 text-left w-1/3">Jenis Lomba</th>
                                <th className="px-4 py-2 text-left">Kelas</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rekapBelumMendaftar.map((item, index) => (
                                <tr key={item.id} className="border-b dark:border-gray-600">
                                    <td className="px-4 py-2 text-center">{index + 1}</td>
                                    <td className="px-4 py-2 font-medium">{item.nama}</td>
                                    <td className="px-4 py-2">{item.kelas || '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};


export const ProgressLaporanPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'progress' | 'rekap'>('progress');

    return (
    <>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Laporan Progress Peserta</h3>
            {activeTab === 'progress' && (
                <PrintButton
                    elementId="progress-report"
                    title="Laporan Progress Peserta"
                />
            )}
        </div>

        <div className="mb-4 border-b dark:border-gray-600 no-print">
            <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                <button
                    onClick={() => setActiveTab('progress')}
                    className={`whitespace-nowrap py-2 px-4 border-b-2 font-medium text-sm rounded-t-lg ${activeTab === 'progress' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                >
                    Progress Per Lomba
                </button>
                <button
                    onClick={() => setActiveTab('rekap')}
                     className={`whitespace-nowrap py-2 px-4 border-b-2 font-medium text-sm rounded-t-lg ${activeTab === 'rekap' ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                >
                    Rekap Pendaftaran
                </button>
            </nav>
        </div>

        <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700 min-h-[300px]">
             {activeTab === 'progress' ? <ProgressPesertaContent /> : <RekapPendaftaranContent />}
        </div>
    </>
);
}

const JuaraReportContent: React.FC = () => {
    const allWinners = dataLomba.filter(l => l.pemenang.length > 0);
    return (
        <div id="juara-report">
            {allWinners.length > 0 ? (
                <div className="space-y-6">
                    {allWinners.map(lomba => (
                        <div key={lomba.id}>
                            <h4 className="font-semibold text-md mb-2 border-b pb-1">{lomba.nama} ({lomba.kategori})</h4>
                            <table className="w-full text-sm">
                                <thead><tr><th className="px-4 py-2">Peringkat</th><th className="px-4 py-2">Nama</th><th className="px-4 py-2">Kelas</th></tr></thead>
                                <tbody>{lomba.pemenang.sort((a,b)=> a.peringkat - b.peringkat).map(p => (<tr key={p.peringkat} className="border-b dark:border-gray-600"><td className="px-4 py-2 font-medium">Juara {p.peringkat}</td><td className="px-4 py-2">{p.nama}</td><td className="px-4 py-2">{p.kelas}</td></tr>))}</tbody>
                            </table>
                        </div>
                    ))}
                </div>
            ) : <p>Belum ada pemenang yang diumumkan.</p>}
        </div>
    );
};

export const JuaraLaporanPage: React.FC = () => (
     <>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Laporan Juara</h3>
            <PrintButton elementId="juara-report" title="Laporan Juara" />
        </div>
        <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700 min-h-[300px]">
            <JuaraReportContent />
        </div>
    </>
);

const KlasemenReportContent: React.FC = () => {
    const { settings } = useSettings();
    const sortedKlasemen = [...dataKlasemen].map(k => {
        const totalPoin = (k.emas * settings.points.emas) + (k.perak * settings.points.perak) + (k.perunggu * settings.points.perunggu);
        return { ...k, totalPoin };
    }).sort((a, b) => {
        if (a.totalPoin !== b.totalPoin) return b.totalPoin - a.totalPoin;
        if (a.emas !== b.emas) return b.emas - a.emas;
        if (a.perak !== b.perak) return b.perak - a.perak;
        return b.perunggu - a.perunggu;
    });
    return (
        <div id="klasemen-report">
            <table className="w-full text-sm">
                 <thead className="bg-gray-200 dark:bg-gray-600"><tr className="text-center"><th className="px-4 py-2">Peringkat</th><th className="px-4 py-2">Kelas</th><th className="px-4 py-2">🥇 Emas</th><th className="px-4 py-2">🥈 Perak</th><th className="px-4 py-2">🥉 Perunggu</th><th className="px-4 py-2">Total Medali</th><th className="px-4 py-2">Total Poin</th></tr></thead>
                <tbody>
                    {sortedKlasemen.map((k, index) => (<tr key={k.kelas} className="border-b dark:border-gray-600 text-center"><td className="px-4 py-2 font-medium">{index + 1}</td><td className="px-4 py-2 font-medium">{k.kelas}</td><td className="px-4 py-2">{k.emas}</td><td className="px-4 py-2">{k.perak}</td><td className="px-4 py-2">{k.perunggu}</td><td className="px-4 py-2 font-bold">{k.emas + k.perak + k.perunggu}</td><td className="px-4 py-2 font-bold">{k.totalPoin}</td></tr>))}
                </tbody>
            </table>
        </div>
    );
};

export const KlasemenLaporanPage: React.FC = () => (
    <>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold">Laporan Klasemen</h3>
            <PrintButton elementId="klasemen-report" title="Laporan Klasemen" />
        </div>
        <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700 min-h-[300px]">
            <KlasemenReportContent />
        </div>
    </>
)

const Laporan: React.FC = () => {
    const { settings } = useSettings();
    return (
         <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6">Laporan</h1>
            <Outlet />
            {/* Hidden Kop Surat for printing */}
            <div id="kop-surat-laporan" className="hidden">
                 <KopPanitia settings={settings} />
            </div>
        </div>
    );
};

export default Laporan;
