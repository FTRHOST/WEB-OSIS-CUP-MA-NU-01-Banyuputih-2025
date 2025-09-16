import React, { useState, useMemo, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { dataPeserta as initialPeserta, dataLomba, kelasList } from '../../data/data';
import { Peserta, KategoriLomba, Lomba } from '../../types';
import Swal from 'sweetalert2';
import KopPanitia from '../../components/KopSurat';
import ReactDOMServer from 'react-dom/server';
import { useSettings } from '../../context/SettingsContext';

type SortKey = keyof Peserta | 'nomorUndi';
type SortDirection = 'asc' | 'desc';

// --- FORM MODAL ---
type PesertaFormInputs = {
    nama: string;
    kelas: string;
    kategori: KategoriLomba | '';
    lombaId: string;
    noHp: string;
};

const PesertaFormModal: React.FC<{
    onClose: () => void;
    onSave: (peserta: Peserta) => void;
    pesertaToEdit: Peserta | null;
}> = ({ onClose, onSave, pesertaToEdit }) => {
    const isEditMode = !!pesertaToEdit;
    const { register, handleSubmit, watch, formState: { errors }, reset, setValue } = useForm<PesertaFormInputs>();
    
    const selectedKategori = watch('kategori');

    useEffect(() => {
        if (isEditMode) {
            const lomba = dataLomba.find(l => l.nama === pesertaToEdit.lomba);
            reset({
                nama: pesertaToEdit.nama,
                kelas: pesertaToEdit.kelas,
                kategori: pesertaToEdit.kategori,
                lombaId: lomba?.id.toString(),
                noHp: pesertaToEdit.noHp,
            });
        } else {
             reset({ nama: '', kelas: '', kategori: '', lombaId: '', noHp: '' });
        }
    }, [pesertaToEdit, isEditMode, reset]);
    
    const filteredLomba = useMemo(() => {
        if (!selectedKategori) return [];
        return dataLomba.filter(l => l.kategori === selectedKategori);
    }, [selectedKategori]);

    const onSubmit: SubmitHandler<PesertaFormInputs> = (data) => {
        const selectedLomba = dataLomba.find(l => l.id.toString() === data.lombaId);
        if (!selectedLomba) {
            Swal.fire('Error', 'Lomba tidak valid.', 'error');
            return;
        }

        const savedPeserta: Peserta = {
            id: isEditMode ? pesertaToEdit.id : Date.now(),
            nama: data.nama.toUpperCase(),
            kelas: data.kelas,
            lomba: selectedLomba.nama,
            kategori: selectedLomba.kategori,
            noHp: data.noHp,
            nomorUndi: isEditMode ? pesertaToEdit.nomorUndi : undefined,
        };
        onSave(savedPeserta);
    };
    
    const inputStyles = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg animate-fade-in-up">
                <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                    <h3 className="text-xl font-bold">{isEditMode ? 'Edit Peserta' : 'Tambah Peserta'}</h3>
                    <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-white text-2xl">&times;</button>
                </div>
                <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                    <div><label className="block text-sm font-medium">Kategori</label><select {...register('kategori', { required: true })} className={inputStyles}><option value="">-- Pilih Kategori --</option><option value="Olahraga">Olahraga</option><option value="Seni">Seni</option></select></div>
                    <div><label className="block text-sm font-medium">Lomba</label><select {...register('lombaId', { required: true })} className={inputStyles} disabled={!selectedKategori}><option value="">-- Pilih Lomba --</option>{filteredLomba.map(l => <option key={l.id} value={l.id}>{l.nama}</option>)}</select></div>
                    <div><label className="block text-sm font-medium">Nama Peserta/Tim</label><input type="text" {...register('nama', { required: true })} className={inputStyles} placeholder="NAMA LENGKAP"/></div>
                    <div><label className="block text-sm font-medium">Kelas</label><select {...register('kelas', { required: true })} className={inputStyles}><option value="">-- Pilih Kelas --</option>{kelasList.map(k => <option key={k} value={k}>{k}</option>)}</select></div>
                    <div><label className="block text-sm font-medium">No. HP</label><input type="tel" {...register('noHp', { required: true })} className={inputStyles} placeholder="081234567890"/></div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 flex flex-row-reverse rounded-b-lg">
                    <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 sm:ml-3 sm:w-auto sm:text-sm">Simpan</button>
                    <button type="button" onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 dark:bg-gray-600 dark:text-gray-200 dark:border-gray-500 sm:mt-0 sm:w-auto sm:text-sm">Batal</button>
                </div>
            </form>
        </div>
    );
}

const ManajemenPeserta: React.FC = () => {
    const { settings } = useSettings();
    const [peserta, setPeserta] = useState<Peserta[]>(() => {
        const saved = localStorage.getItem('pesertaData');
        return saved ? JSON.parse(saved) : initialPeserta.map(p => ({ ...p, nomorUndi: p.nomorUndi ?? undefined }));
    });
    const [searchTerm, setSearchTerm] = useState('');
    const [sortKey, setSortKey] = useState<SortKey>('lomba');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    
    const [selectedKategori, setSelectedKategori] = useState<KategoriLomba | ''>('');
    const [filteredLombaList, setFilteredLombaList] = useState<Lomba[]>([]);
    const [selectedLomba, setSelectedLomba] = useState<string>('');
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [pesertaToEdit, setPesertaToEdit] = useState<Peserta | null>(null);

    useEffect(() => {
        localStorage.setItem('pesertaData', JSON.stringify(peserta));
    }, [peserta]);
    
    useEffect(() => {
        if (selectedKategori) {
            setFilteredLombaList(dataLomba.filter(l => l.kategori === selectedKategori));
            setSelectedLomba('');
        } else {
            setFilteredLombaList([]);
            setSelectedLomba('');
        }
    }, [selectedKategori]);


    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDirection('asc');
        }
    };
    
    const sortedAndFilteredPeserta = useMemo(() => {
        let filtered = [...peserta];

        if(selectedKategori){
            filtered = filtered.filter(p => p.kategori === selectedKategori);
        }
        if(selectedLomba){
            filtered = filtered.filter(p => p.lomba === selectedLomba);
        }
        if (searchTerm) {
            filtered = filtered.filter(p =>
                p.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.kelas.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.lomba.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        return [...filtered].sort((a, b) => {
            const valA = a[sortKey] ?? (sortKey === 'nomorUndi' ? Infinity : '');
            const valB = b[sortKey] ?? (sortKey === 'nomorUndi' ? Infinity : '');

            if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }, [peserta, searchTerm, sortKey, sortDirection, selectedKategori, selectedLomba]);

    const handleOpenModal = (p: Peserta | null = null) => {
        setPesertaToEdit(p);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setPesertaToEdit(null);
        setIsModalOpen(false);
    };

    const handleSavePeserta = (savedPeserta: Peserta) => {
        const isDuplicate = peserta.some(p => 
            p.kelas === savedPeserta.kelas && 
            p.lomba === savedPeserta.lomba &&
            p.id !== savedPeserta.id
        );

        if (isDuplicate) {
            Swal.fire({
                icon: 'error',
                title: 'Pendaftaran Gagal',
                text: `Kelas ${savedPeserta.kelas} sudah terdaftar pada lomba ${savedPeserta.lomba}.`,
                confirmButtonColor: '#d33',
            });
            return;
        }
        
        const isEditing = peserta.some(p => p.id === savedPeserta.id);
        if (isEditing) {
            setPeserta(peserta.map(p => p.id === savedPeserta.id ? savedPeserta : p));
            Swal.fire('Berhasil!', 'Data peserta telah diperbarui.', 'success');
        } else {
            setPeserta(prev => [...prev, savedPeserta]);
            Swal.fire('Berhasil!', 'Peserta baru telah ditambahkan.', 'success');
        }
        handleCloseModal();
    };

    const handleDeletePeserta = (id: number) => {
        const pToDelete = peserta.find(p => p.id === id);
        Swal.fire({
            title: 'Anda Yakin?',
            text: `Anda akan menghapus peserta "${pToDelete?.nama}". Aksi ini tidak dapat dibatalkan!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Ya, Hapus!'
        }).then((result) => {
            if (result.isConfirmed) {
                setPeserta(prev => prev.filter(p => p.id !== id));
                Swal.fire('Dihapus!', 'Data peserta berhasil dihapus.', 'success');
            }
        });
    };
    
    const acakNomorUndi = () => {
        Swal.fire({
            title: 'Anda yakin?',
            text: `Ini akan mengacak ulang nomor undi untuk lomba ${selectedLomba}!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Ya, acak!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                const pesertaLombaIni = peserta.filter(p => p.lomba === selectedLomba);
                const pesertaLain = peserta.filter(p => p.lomba !== selectedLomba);

                // Fisher-Yates (aka Knuth) Shuffle
                let array = [...pesertaLombaIni];
                for (let i = array.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [array[i], array[j]] = [array[j], array[i]];
                }
                
                const numbered = array.map((p, index) => ({ ...p, nomorUndi: index + 1 }));
                
                setPeserta([...pesertaLain, ...numbered]);

                Swal.fire(
                    'Berhasil!',
                    `Nomor undi untuk ${selectedLomba} telah diacak.`,
                    'success'
                )
            }
        })
    }
    
     const handlePrint = () => {
        const kopSuratHTML = ReactDOMServer.renderToString(<KopPanitia settings={settings} />);
        const printStyles = `
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @page { size: 21.5cm 33cm; margin: 1.5cm; }
            body { font-family: 'Times New Roman', serif; font-size: 12pt; color: black; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
            th, td { border: 1px solid black; padding: 8px; text-align: left; }
            th { background-color: #e9ecef !important; }
            .text-center { text-align: center; }
          </style>
        `;

        let reportTitle = "DAFTAR PESERTA OSIS CUP 2025";
        if (selectedLomba) {
            reportTitle = `DAFTAR PESERTA LOMBA ${selectedLomba.toUpperCase()}`;
        } else if (selectedKategori) {
            reportTitle = `DAFTAR PESERTA KATEGORI ${selectedKategori.toUpperCase()}`;
        }

        const tableRows = sortedAndFilteredPeserta.map((p, index) => `
            <tr>
                <td class="text-center">${index + 1}</td>
                <td class="text-center">${p.nomorUndi || '-'}</td>
                <td>${p.nama}</td>
                <td>${p.kelas}</td>
                <td>${p.lomba}</td>
                <td>${p.noHp}</td>
            </tr>
        `).join('');

        const printContent = `
            <h3 class="text-center font-bold text-lg uppercase mt-6 mb-4">${reportTitle}</h3>
            <table>
                <thead>
                    <tr>
                        <th class="text-center">No. Urut</th>
                        <th class="text-center">No. Undi</th>
                        <th>Nama Peserta / Tim</th>
                        <th>Kelas</th>
                        <th>Lomba</th>
                        <th>No. HP</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows.length > 0 ? tableRows : `<tr><td colspan="6" class="text-center">Tidak ada data peserta.</td></tr>`}
                </tbody>
            </table>
        `;

        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`<html><head><title>${reportTitle}</title>${printStyles}</head><body>${kopSuratHTML}${printContent}</body></html>`);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); }, 250);
        }
    };

    const SortableHeader: React.FC<{ sortKeyName: SortKey; label: string }> = ({ sortKeyName, label }) => (
        <th scope="col" className="px-6 py-3 cursor-pointer" onClick={() => handleSort(sortKeyName)}>
            <div className="flex items-center">
                {label}
                {sortKey === sortKeyName && (
                    <i className={`fas fa-sort-${sortDirection === 'asc' ? 'up' : 'down'} ml-2`}></i>
                )}
            </div>
        </th>
    );

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                <h1 className="text-2xl font-bold">Manajemen Peserta</h1>
                 <div className="flex flex-wrap gap-2">
                    <button onClick={() => handleOpenModal()} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                        <i className="fas fa-plus mr-2"></i>Tambah Peserta
                    </button>
                    <button onClick={handlePrint} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        <i className="fas fa-print mr-2"></i>Cetak Data
                    </button>
                 </div>
            </div>
            
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <select value={selectedKategori} onChange={e => setSelectedKategori(e.target.value as KategoriLomba | '')} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                    <option value="">Semua Kategori</option>
                    <option value="Olahraga">Olahraga</option>
                    <option value="Seni">Seni</option>
                </select>
                <select value={selectedLomba} onChange={e => setSelectedLomba(e.target.value)} disabled={!selectedKategori} className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600">
                     <option value="">Semua Lomba</option>
                     {filteredLombaList.map(l => <option key={l.id} value={l.nama}>{l.nama}</option>)}
                </select>
                 <input
                    type="text"
                    placeholder="Cari nama, kelas, atau lomba..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="p-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600"
                />
            </div>
            
            {selectedKategori === 'Seni' && selectedLomba && (
                 <div className="flex justify-end mb-4">
                    <button onClick={acakNomorUndi} className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors">
                        <i className="fas fa-random mr-2"></i>Acak Nomor Undi ({selectedLomba})
                    </button>
                </div>
            )}

            <div className="relative overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-center">No.</th>
                            <SortableHeader sortKeyName="nomorUndi" label="No. Undi" />
                            <SortableHeader sortKeyName="nama" label="Nama Peserta/Tim" />
                            <SortableHeader sortKeyName="kelas" label="Kelas" />
                            <SortableHeader sortKeyName="lomba" label="Lomba" />
                            <th scope="col" className="px-6 py-3">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedAndFilteredPeserta.map((p, index) => (
                            <tr key={p.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                                <td className="px-6 py-4 text-center">{index + 1}</td>
                                <td className="px-6 py-4 font-bold text-lg text-center">{p.nomorUndi || '-'}</td>
                                <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                    {p.nama}
                                </th>
                                <td className="px-6 py-4">{p.kelas}</td>
                                <td className="px-6 py-4">{p.lomba}</td>
                                <td className="px-6 py-4 flex items-center space-x-3">
                                    <button onClick={() => handleOpenModal(p)} className="text-blue-600 hover:underline"><i className="fas fa-edit"></i></button>
                                    <button onClick={() => handleDeletePeserta(p.id)} className="text-red-600 hover:underline"><i className="fas fa-trash"></i></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {sortedAndFilteredPeserta.length === 0 && <p className="text-center text-gray-500 py-8">Tidak ada data peserta yang cocok.</p>}
            </div>
            {isModalOpen && <PesertaFormModal onClose={handleCloseModal} onSave={handleSavePeserta} pesertaToEdit={pesertaToEdit} />}
        </div>
    );
};

export default ManajemenPeserta;
