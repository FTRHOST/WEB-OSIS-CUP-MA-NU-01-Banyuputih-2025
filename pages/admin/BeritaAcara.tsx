import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import KopPanitia from '../../components/KopSurat';
import { Lomba } from '../../types';
import ReactDOMServer from 'react-dom/server';
import { useSettings } from '../../context/SettingsContext';

interface BeritaAcaraItem extends Lomba {
    customId: number;
    nomorSurat: string;
}

const printStyles = `
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @page { size: 21.5cm 33cm; margin: 1.5cm; }
    body { font-family: 'Times New Roman', serif; font-size: 12pt; color: black; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { border: 1px solid black; padding: 8px; text-align: left; }
    th { background-color: #e9ecef !important; }
    .no-border-table th, .no-border-table td { border: none !important; padding: 2px 0; }
    .ttd-space { height: 100px; }
  </style>
`;

const AddBeritaAcaraModal: React.FC<{ onClose: () => void, onSave: (item: Lomba) => void }> = ({ onClose, onSave }) => {
    const { lomba: dataLomba } = useData();
    const [selectedLombaId, setSelectedLombaId] = useState<string>('');
    const selectedLomba = dataLomba.find(l => l.id.toString() === selectedLombaId);

    const handleSave = () => {
        if (selectedLomba) {
            onSave(selectedLomba);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg animate-fade-in-up">
                <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold">Tambah Berita Acara</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-white text-2xl">&times;</button>
                </div>
                <div className="p-6 space-y-4">
                     <label htmlFor="lomba-select" className="block text-sm font-medium mb-1">Pilih Lomba</label>
                    <select id="lomba-select" value={selectedLombaId} onChange={e => setSelectedLombaId(e.target.value)} className="w-full p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                        <option value="">-- Pilih Lomba untuk Dibuatkan Berita Acara --</option>
                        {dataLomba.map(l => <option key={l.id} value={l.id}>{l.nama}</option>)}
                    </select>
                    {selectedLomba && (
                        <div className="p-4 border rounded-md bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
                            <p><strong>Lomba:</strong> {selectedLomba.nama}</p>
                            <p><strong>Tanggal:</strong> {new Date(selectedLomba.tanggal).toLocaleDateString('id-ID', {day: '2-digit', month: 'long', year: 'numeric'})}</p>
                            <p><strong>Juara:</strong> {selectedLomba.pemenang && selectedLomba.pemenang.length > 0 ? `${selectedLomba.pemenang.length} pemenang diinput` : 'Belum diinput'}</p>
                        </div>
                    )}
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 flex flex-row-reverse rounded-b-lg">
                    <button onClick={handleSave} disabled={!selectedLomba} className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 disabled:bg-gray-400 sm:ml-3 sm:w-auto sm:text-sm">Simpan</button>
                    <button onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 dark:bg-gray-600 dark:text-gray-200 dark:border-gray-500 sm:mt-0 sm:w-auto sm:text-sm">Batal</button>
                </div>
            </div>
        </div>
    );
};

const BeritaAcara: React.FC = () => {
    const { settings } = useSettings();
    const { users: dataUsers } = useData();
    const [beritaAcaraList, setBeritaAcaraList] = useState<BeritaAcaraItem[]>(() => {
        const saved = localStorage.getItem('beritaAcaraList');
        return saved ? JSON.parse(saved) : [];
    });
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        localStorage.setItem('beritaAcaraList', JSON.stringify(beritaAcaraList));
    }, [beritaAcaraList]);

    const handleSave = (lomba: Lomba) => {
        const newItem: BeritaAcaraItem = {
            ...lomba,
            customId: Date.now(),
            nomorSurat: `001/BA/OSISCUP/${lomba.id}/${new Date().getFullYear()}`
        };
        setBeritaAcaraList(prev => [...prev, newItem]);
        setIsModalOpen(false);
    };

    const handlePrint = (item: BeritaAcaraItem) => {
        const koordinator = item.koordinatorId ? dataUsers.find(u => u.id === item.koordinatorId) : null;

        const pemenangTable = item.pemenang && item.pemenang.length > 0 ? `
            <table>
                <thead class="bg-gray-200"><tr><th class="text-center">Peringkat</th><th>Nama</th><th>Kelas</th></tr></thead>
                <tbody>
                    ${item.pemenang.sort((a,b) => a.peringkat - b.peringkat).map(p => `
                        <tr><td class="text-center">Juara ${p.peringkat}</td><td>${p.nama}</td><td>${p.kelas}</td></tr>
                    `).join('')}
                </tbody>
            </table>` : `<p class="p-4 border rounded bg-yellow-100 text-yellow-800">Hasil perlombaan belum diinput.</p>`;
        
        const printContent = `
            <div id="print-area">
                <div id="kop-surat-node"></div>
                <h3 class="text-center font-bold text-lg underline uppercase mt-6 mb-2">BERITA ACARA PERLOMBAAN</h3>
                <p class="text-center mb-6">Nomor: ${item.nomorSurat}</p>
                <p class="mb-4">Pada hari ini, ${new Date(item.tanggal).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, telah dilaksanakan perlombaan dalam rangka OSIS CUP MA NU 01 Banyuputih Tahun 2025 dengan rincian sebagai berikut:</p>
                <table class="mb-6 no-border-table">
                    <tbody>
                        <tr><td class="w-1/4">Nama Lomba</td><td>: ${item.nama}</td></tr>
                        <tr><td>Tempat</td><td>: ${item.tempat}</td></tr>
                        <tr><td>Waktu</td><td>: ${item.jam} WIB - Selesai</td></tr>
                        <tr><td>Juri / Wasit</td><td>: ${item.juriWasit.join(', ')}</td></tr>
                    </tbody>
                </table>
                <p class="mb-2">Dengan hasil sebagai berikut:</p>
                ${pemenangTable}
                <p class="mt-6">Demikian berita acara ini dibuat dengan sebenar-benarnya untuk dapat dipergunakan sebagaimana mestinya.</p>
                <div class="flex justify-between mt-16 text-center" style="display: flex; justify-content: space-between; margin-top: 4rem; text-align: center;">
                    <div>
                        <p>Juri/Wasit,</p>
                        <div class="ttd-space"></div>
                        <p class="font-bold underline">(${item.juriWasit[0]})</p>
                    </div>
                    <div>
                        <p>Banyuputih, ${new Date(item.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                        <p>Koordinator Lomba,</p>
                        <div class="ttd-space"></div>
                        <p class="font-bold underline">(${koordinator?.namaLengkap || '.........................'})</p>
                    </div>
                </div>
            </div>`;
        
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`<html><head><title>Berita Acara - ${item.nama}</title>${printStyles}</head><body>${printContent}</body></html>`);
            const kopSuratNode = printWindow.document.getElementById('kop-surat-node');
            if (kopSuratNode) {
                kopSuratNode.innerHTML = ReactDOMServer.renderToString(<KopPanitia settings={settings} />);
            }
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); }, 250);
        }
    };
    
    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                 <h1 className="text-2xl font-bold">Manajemen Berita Acara</h1>
                 <button onClick={() => setIsModalOpen(true)} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                    <i className="fas fa-plus mr-2"></i>Tambah Berita Acara
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {beritaAcaraList.map(item => (
                    <div key={item.customId} className="bg-gray-50 dark:bg-gray-700 rounded-lg shadow p-4 flex flex-col justify-between border dark:border-gray-600">
                       <div>
                         <h3 className="font-bold text-lg">{item.nama}</h3>
                         <p className="text-sm text-gray-500 dark:text-gray-400">{item.nomorSurat}</p>
                         <p className="text-sm mt-2">Tanggal: {new Date(item.tanggal).toLocaleDateString('id-ID', {day: '2-digit', month: 'long', year: 'numeric'})}</p>
                       </div>
                        <button onClick={() => handlePrint(item)} className="mt-4 text-sm w-full bg-blue-500 text-white px-3 py-1.5 rounded-md hover:bg-blue-600">
                           <i className="fas fa-print mr-2"></i>Cetak
                        </button>
                    </div>
                ))}
                 {beritaAcaraList.length === 0 && (
                    <div className="col-span-full text-center text-gray-500 py-10">
                        <p>Belum ada Berita Acara yang dibuat.</p>
                        <p>Klik tombol "Tambah Berita Acara" untuk memulai.</p>
                    </div>
                 )}
            </div>

            {isModalOpen && <AddBeritaAcaraModal onClose={() => setIsModalOpen(false)} onSave={handleSave} />}
        </div>
    );
};

export default BeritaAcara;
