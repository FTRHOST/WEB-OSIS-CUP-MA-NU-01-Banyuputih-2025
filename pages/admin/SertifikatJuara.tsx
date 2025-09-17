import React, { useState } from 'react';
import ReactDOMServer from 'react-dom/server';
import { useData } from '../../context/DataContext';
import { Lomba, Pemenang } from '../../types';
import SertifikatTemplate from '../../components/SertifikatTemplate';

const SertifikatJuara: React.FC = () => {
    const { lomba: dataLomba, loading } = useData();
    const [selectedLombaId, setSelectedLombaId] = useState<string>('');

    const lombaDenganPemenang = dataLomba.filter(l => l.pemenang && l.pemenang.length > 0);
    const selectedLomba = lombaDenganPemenang.find(l => l.id.toString() === selectedLombaId);

    const handlePrint = (pemenang: Pemenang, lomba: Lomba) => {
        const certificateNumber = `SERT/OC/2025/${lomba.id}/${pemenang.peringkat}`;
        
        const certificateComponent = (
            <SertifikatTemplate 
                namaPenerima={pemenang.nama}
                kelasPenerima={pemenang.kelas}
                peringkat={pemenang.peringkat}
                namaLomba={lomba.nama}
                tanggalLomba={lomba.tanggal}
                nomorSertifikat={certificateNumber}
            />
        );

        const printContent = ReactDOMServer.renderToString(certificateComponent);

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Sertifikat - ${pemenang.nama}</title>
                        <script src="https://cdn.tailwindcss.com"></script>
                        <link rel="preconnect" href="https://fonts.googleapis.com">
                        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
                        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
                        <style>
                            @page {
                                size: A4 landscape;
                                margin: 0;
                            }
                            body {
                                margin: 0;
                                font-family: 'Times New Roman', serif;
                                -webkit-print-color-adjust: exact;
                                print-color-adjust: exact;
                            }
                        </style>
                    </head>
                    <body>${printContent}</body>
                </html>
            `);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); }, 500);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-6">Cetak Sertifikat Juara</h1>

            <div className="mb-6">
                <label htmlFor="lomba-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Pilih Lomba
                </label>
                <select
                    id="lomba-select"
                    value={selectedLombaId}
                    onChange={e => setSelectedLombaId(e.target.value)}
                    className="w-full max-w-lg p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                    <option value="">-- Pilih Lomba dengan Pemenang --</option>
                    {lombaDenganPemenang.map(l => <option key={l.id} value={l.id}>{l.nama}</option>)}
                </select>
            </div>

            {loading ? <div className="text-center p-8">Memuat data pemenang...</div> :
            selectedLomba ? (
                <div>
                    <h2 className="text-xl font-semibold mb-4">Daftar Pemenang: {selectedLomba.nama}</h2>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                <tr>
                                    <th scope="col" className="px-6 py-3">Peringkat</th>
                                    <th scope="col" className="px-6 py-3">Nama</th>
                                    <th scope="col" className="px-6 py-3">Kelas</th>
                                    <th scope="col" className="px-6 py-3 text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedLomba.pemenang.sort((a,b) => a.peringkat - b.peringkat).map(p => (
                                    <tr key={p.peringkat} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover-bg-gray-600">
                                        <td className="px-6 py-4 font-bold">Juara {p.peringkat}</td>
                                        <td className="px-6 py-4">{p.nama}</td>
                                        <td className="px-6 py-4">{p.kelas}</td>
                                        <td className="px-6 py-4 text-center">
                                            <button
                                                onClick={() => handlePrint(p, selectedLomba)}
                                                className="bg-green-600 text-white px-3 py-1 rounded-md hover:bg-green-700 transition-colors text-xs"
                                            >
                                                <i className="fas fa-print mr-2"></i>Cetak Sertifikat
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="text-center text-gray-500 py-10">
                    <p>Silakan pilih lomba untuk menampilkan daftar pemenang.</p>
                </div>
            )}
        </div>
    );
};

export default SertifikatJuara;
