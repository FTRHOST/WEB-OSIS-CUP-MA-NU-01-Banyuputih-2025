import React, { useState, useMemo, useEffect } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import { dataLomba as initialLomba, dataUsers, dataPeserta } from '../../data/data';
import { Lomba, Pemenang, Peserta, KategoriLomba } from '../../types';
import Swal from 'sweetalert2';
import { useAuth } from '../../context/AuthContext';
import KopPanitia from '../../components/KopSurat';
import ReactDOMServer from 'react-dom/server';
import { useSettings } from '../../context/SettingsContext';

const printStyles = `
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @page { size: 21.5cm 33cm; margin: 1.5cm; }
    body { font-family: 'Times New Roman', serif; font-size: 12pt; -webkit-print-color-adjust: exact; print-color-adjust: exact; color: black; }
    table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    th, td { border: 1px solid black; padding: 8px; text-align: left; }
    th { background-color: #e9ecef !important; }
    .ttd-space { height: 80px; }
    .info-table { width: auto; margin-top: 0; margin-bottom: 1rem; }
    .info-table td { border: none; padding: 1px 8px 1px 0; }
  </style>
`;

// --- MODAL UNTUK INPUT JUARA ---
const EditJuaraModal: React.FC<{ lomba: Lomba, onClose: () => void, onSave: (lomba: Lomba) => void }> = ({ lomba, onClose, onSave }) => {
    const [pemenang, setPemenang] = useState<Pemenang[]>(lomba.pemenang || []);
    const [pesertaLomba, setPesertaLomba] = useState<Peserta[]>([]);

    useEffect(() => {
        setPesertaLomba(dataPeserta.filter(p => p.lomba === lomba.nama));
    }, [lomba]);

    const handlePemenangSelection = (index: number, pesertaId: string) => {
        const selectedPeserta = pesertaLomba.find(p => p.id.toString() === pesertaId);
        if (selectedPeserta) {
            const newPemenang = [...pemenang];
            const existingPemenang = { ...newPemenang[index], nama: selectedPeserta.nama, kelas: selectedPeserta.kelas };
            if(!newPemenang[index]) newPemenang[index] = {peringkat: (index + 1) as (1|2|3), nama: '', kelas: ''};
            newPemenang[index] = existingPemenang;
            setPemenang(newPemenang);
        }
    };
    
    const addPemenangField = () => {
        if (pemenang.length < 3) {
            setPemenang([...pemenang, { peringkat: (pemenang.length + 1) as (1|2|3), nama: '', kelas: '' }]);
        }
    };
    
    const removePemenang = (index: number) => {
        const newPemenang = pemenang.filter((_, i) => i !== index).map((p, idx) => ({...p, peringkat: (idx + 1) as (1|2|3)}));
        setPemenang(newPemenang);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ ...lomba, pemenang });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in-up">
                <div className="sticky top-0 bg-white dark:bg-gray-800 p-4 border-b dark:border-gray-700 flex justify-between items-center z-10">
                    <h3 className="text-xl font-bold">Input Juara: {lomba.nama}</h3>
                    <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-white text-2xl">&times;</button>
                </div>
                <div className="p-6 space-y-4">
                    {pemenang.sort((a,b) => a.peringkat - b.peringkat).map((p, index) => (
                        <div key={index} className="flex items-center space-x-2 p-2 border rounded-md dark:border-gray-600">
                            <span className="font-bold">Juara {p.peringkat}</span>
                            <select 
                                value={dataPeserta.find(pes => pes.nama === p.nama && pes.kelas === p.kelas)?.id || ''}
                                onChange={(e) => handlePemenangSelection(index, e.target.value)} 
                                required 
                                className="p-2 border rounded-md dark:bg-gray-700 dark:border-gray-600 flex-grow"
                            >
                                <option value="">-- Pilih Pemenang --</option>
                                {pesertaLomba.map(pes => <option key={pes.id} value={pes.id}>{pes.nama} ({pes.kelas})</option>)}
                            </select>
                            <button type="button" onClick={() => removePemenang(index)} className="text-red-500 hover:text-red-700 p-2"><i className="fas fa-trash"></i></button>
                        </div>
                    ))}
                     {pemenang.length < 3 && <button type="button" onClick={addPemenangField} className="text-sm text-green-600 hover:underline">+ Tambah Juara</button>}
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 flex flex-row-reverse rounded-b-lg sticky bottom-0">
                    <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 sm:ml-3 sm:w-auto sm:text-sm">Simpan</button>
                    <button type="button" onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 dark:bg-gray-600 dark:text-gray-200 dark:border-gray-500 sm:mt-0 sm:w-auto sm:text-sm">Batal</button>
                </div>
            </form>
        </div>
    );
};

// --- MODAL UNTUK TAMBAH/EDIT LOMBA ---
type LombaFormInputs = { nama: string; kategori: KategoriLomba; isTeam: string; tanggal: string; jam: string; tempat: string; juriWasit: string; };

const LombaFormModal: React.FC<{
    onClose: () => void;
    onSave: (lomba: Lomba) => void;
    lombaToEdit: Lomba | null;
}> = ({ onClose, onSave, lombaToEdit }) => {
    const { register, handleSubmit, formState: { errors }, reset } = useForm<LombaFormInputs>();
    const isEditMode = !!lombaToEdit;

    useEffect(() => {
        if (isEditMode) {
            reset({
                nama: lombaToEdit.nama,
                kategori: lombaToEdit.kategori,
                isTeam: lombaToEdit.isTeam.toString(),
                tanggal: lombaToEdit.tanggal,
                jam: lombaToEdit.jam,
                tempat: lombaToEdit.tempat,
                juriWasit: lombaToEdit.juriWasit.join(', '),
            });
        }
    }, [lombaToEdit, isEditMode, reset]);

    const inputStyles = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600";
    
    const onSubmit: SubmitHandler<LombaFormInputs> = (data) => {
        const lombaData: Lomba = {
            id: isEditMode ? lombaToEdit.id : Date.now(),
            nama: data.nama,
            kategori: data.kategori,
            isTeam: data.isTeam === 'true',
            tanggal: data.tanggal,
            jam: data.jam,
            tempat: data.tempat,
            juriWasit: data.juriWasit.split(',').map(s => s.trim()).filter(Boolean),
            pemenang: isEditMode ? lombaToEdit.pemenang : [],
            icon: isEditMode ? lombaToEdit.icon : 'fa-medal',
        };
        onSave(lombaData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <form onSubmit={handleSubmit(onSubmit)} className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in-up">
                <div className="sticky top-0 bg-white dark:bg-gray-800 p-4 border-b dark:border-gray-700 flex justify-between items-center z-10">
                    <h3 className="text-xl font-bold">{isEditMode ? 'Edit Lomba' : 'Tambah Lomba Baru'}</h3>
                    <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-white text-2xl">&times;</button>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium">Nama Lomba</label><input type="text" {...register('nama', { required: 'Nama Lomba wajib diisi' })} className={inputStyles} />{errors.nama && <p className="text-red-500 text-xs mt-1">{errors.nama.message}</p>}</div>
                    <div><label className="block text-sm font-medium">Kategori</label><select {...register('kategori', { required: 'Kategori wajib dipilih' })} className={inputStyles}><option value="Olahraga">Olahraga</option><option value="Seni">Seni</option></select></div>
                    <div><label className="block text-sm font-medium">Jenis Peserta</label><select {...register('isTeam', { required: 'Jenis Peserta wajib dipilih' })} className={inputStyles}><option value="false">Individu</option><option value="true">Beregu</option></select></div>
                    <div><label className="block text-sm font-medium">Tanggal</label><input type="date" {...register('tanggal', { required: 'Tanggal wajib diisi' })} className={inputStyles} /></div>
                    <div><label className="block text-sm font-medium">Waktu</label><input type="time" {...register('jam', { required: 'Waktu wajib diisi' })} className={inputStyles} /></div>
                    <div><label className="block text-sm font-medium">Lokasi</label><input type="text" {...register('tempat', { required: 'Lokasi wajib diisi' })} className={inputStyles} /></div>
                    <div className="md:col-span-2"><label className="block text-sm font-medium">Juri/Wasit</label><input type="text" {...register('juriWasit', { required: 'Juri/Wasit wajib diisi' })} className={inputStyles} placeholder="Pisahkan dengan koma jika lebih dari satu" />{errors.juriWasit && <p className="text-red-500 text-xs mt-1">{errors.juriWasit.message}</p>}</div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 flex flex-row-reverse rounded-b-lg sticky bottom-0">
                    <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 sm:ml-3 sm:w-auto sm:text-sm">Simpan Lomba</button>
                    <button type="button" onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 dark:bg-gray-600 dark:text-gray-200 dark:border-gray-500 sm:mt-0 sm:w-auto sm:text-sm">Batal</button>
                </div>
            </form>
        </div>
    )
}

// --- KOMPONEN UTAMA ---
const ManajemenLomba: React.FC = () => {
    const { user } = useAuth();
    const { settings } = useSettings();
    const [lombaList, setLombaList] = useState<Lomba[]>(() => {
        const savedLomba = localStorage.getItem('lombaData');
        return savedLomba ? JSON.parse(savedLomba) : initialLomba;
    });
    const [juaraEditingLomba, setJuaraEditingLomba] = useState<Lomba | null>(null);
    const [formModalLomba, setFormModalLomba] = useState<Lomba | null>(null);
    const [isFormModalOpen, setIsFormModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'Semua' | 'Olahraga' | 'Seni'>('Semua');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        localStorage.setItem('lombaData', JSON.stringify(lombaList));
    }, [lombaList]);
    
    const userLombas = useMemo(() => {
        if (!user) return [];
        if (user.role === 'admin') return lombaList;
        const koordinator = dataUsers.find(u => u.id === user.id);
        const userCoordIds = koordinator?.lombaKoordinatorIds || user.lombaKoordinatorIds || [];
        return lombaList.filter(l => l.koordinatorId ? userCoordIds.includes(l.koordinatorId) : userCoordIds.includes(l.id));
    }, [user, lombaList]);

    const filteredLombas = useMemo(() => {
        return userLombas
            .filter(l => activeTab === 'Semua' || l.kategori === activeTab)
            .filter(l => l.nama.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [userLombas, activeTab, searchTerm]);
    
    const openFormModal = (lomba: Lomba | null) => {
        setFormModalLomba(lomba);
        setIsFormModalOpen(true);
    };
    
    const closeFormModal = () => {
        setFormModalLomba(null);
        setIsFormModalOpen(false);
    };

    const handleSaveJuara = (updatedLomba: Lomba) => {
        setLombaList(lombaList.map(l => l.id === updatedLomba.id ? updatedLomba : l));
        setJuaraEditingLomba(null);
        Swal.fire('Berhasil!', `Data juara ${updatedLomba.nama} telah diperbarui.`, 'success');
    };

    const handleSaveLomba = (lomba: Lomba) => {
        const isEditing = lombaList.some(l => l.id === lomba.id);
        if (isEditing) {
            setLombaList(lombaList.map(l => (l.id === lomba.id ? lomba : l)));
            Swal.fire('Berhasil!', `Lomba ${lomba.nama} telah diperbarui.`, 'success');
        } else {
            setLombaList(prev => [...prev, lomba]);
            Swal.fire('Berhasil!', `Lomba ${lomba.nama} telah ditambahkan.`, 'success');
        }
        closeFormModal();
    };

    const handleDeleteLomba = (lombaId: number) => {
        const lombaToDelete = lombaList.find(l => l.id === lombaId);
        Swal.fire({
            title: 'Anda Yakin?',
            text: `Anda akan menghapus lomba "${lombaToDelete?.nama}". Aksi ini tidak dapat dibatalkan!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                setLombaList(prev => prev.filter(l => l.id !== lombaId));
                Swal.fire('Dihapus!', `Lomba ${lombaToDelete?.nama} berhasil dihapus.`, 'success');
            }
        });
    };

    const handlePrintDaftarHadir = (lomba: Lomba) => {
        const kopComponent = <KopPanitia settings={settings} />;
        const kopSuratHTML = ReactDOMServer.renderToString(kopComponent);

        let pesertaLomba = dataPeserta.filter(p => p.lomba === lomba.nama);
        if (lomba.kategori === 'Seni') {
            pesertaLomba.sort((a, b) => (a.nomorUndi ?? Infinity) - (b.nomorUndi ?? Infinity));
        }

        const pesertaRows = pesertaLomba.map((p, index) => `
            <tr>
                <td class="text-center">${lomba.kategori === 'Seni' ? p.nomorUndi || '-' : index + 1}</td>
                <td>${p.nama}</td>
                <td>${p.kelas}</td>
                <td class="w-1/4"></td>
            </tr>
        `).join('');

        const printContent = `
            <h3 class="text-center font-bold text-lg underline uppercase mt-6 mb-4">DAFTAR HADIR PESERTA</h3>
            <table class="info-table">
                <tbody>
                    <tr>
                        <td><strong>Nama Lomba</strong></td>
                        <td>: ${lomba.nama}</td>
                    </tr>
                    <tr>
                        <td><strong>Tanggal</strong></td>
                        <td>: ${new Date(lomba.tanggal).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                    </tr>
                </tbody>
            </table>
            <table>
                <thead>
                    <tr>
                        <th class="w-20 text-center">${lomba.kategori === 'Seni' ? 'No. Undi' : 'No.'}</th>
                        <th>Nama Peserta / Tim</th>
                        <th>Kelas</th>
                        <th>Tanda Tangan</th>
                    </tr>
                </thead>
                <tbody>${pesertaRows || `<tr><td colspan="4" class="text-center">Belum ada peserta terdaftar.</td></tr>`}</tbody>
            </table>
        `;
        
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`<html><head><title>Daftar Hadir - ${lomba.nama}</title>${printStyles}</head><body>${kopSuratHTML}${printContent}</body></html>`);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); }, 250);
        }
    };

    const tabs: ('Semua' | 'Olahraga' | 'Seni')[] = ['Semua', 'Olahraga', 'Seni'];
    
    const formatDate = (dateString: string) => {
      return new Date(dateString).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric' });
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                 <h1 className="text-2xl font-bold">Manajemen Lomba</h1>
                 {user?.role === 'admin' && (
                    <button onClick={() => openFormModal(null)} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors w-full md:w-auto">
                        <i className="fas fa-plus mr-2"></i>Tambah Lomba
                    </button>
                 )}
            </div>

            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                <div className="w-full md:w-auto bg-gray-200 dark:bg-gray-700 rounded-lg p-1 flex space-x-1">
                    {tabs.map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === tab ? 'bg-green-500 text-white shadow' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'}`}>
                            {tab}
                        </button>
                    ))}
                </div>
                <div className="relative w-full md:w-1/3">
                    <input type="text" placeholder="Cari lomba..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full p-2 pl-10 border rounded-lg dark:bg-gray-700 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-green-500" />
                    <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredLombas.map(lomba => (
                    <div key={lomba.id} className="bg-white dark:bg-gray-700 rounded-lg shadow-md p-5 flex flex-col justify-between border border-gray-200 dark:border-gray-600 transition-all duration-300 ease-in-out hover:shadow-xl hover:border-green-500">
                        <div className="flex-grow">
                            <div className="flex justify-between items-start mb-3">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {lomba.nama}
                                    <span className="text-sm font-normal text-gray-500 dark:text-gray-400 ml-2">[{lomba.kategori}]</span>
                                </h2>
                                 {user?.role === 'admin' && (
                                    <button onClick={() => openFormModal(lomba)} className="text-xs font-semibold text-red-500 border border-red-500 rounded-md px-3 py-1 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                                        edit
                                    </button>
                                 )}
                            </div>
                            
                            <div className="text-sm text-gray-500 dark:text-gray-400 space-y-2 mb-4">
                                <p>{formatDate(lomba.tanggal)} - {lomba.jam} WIB</p>
                                <div className="flex justify-between items-center">
                                    <span>[{lomba.tempat}]</span>
                                    <span>
                                        <span className="font-semibold text-gray-700 dark:text-gray-300">Juri/Wasit: </span>
                                        {lomba.juriWasit.join(', ')}
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        <div>
                            <hr className="dark:border-gray-600 my-3" />
                            <div className="flex flex-wrap justify-start items-center gap-x-6 gap-y-2">
                                <button onClick={() => handlePrintDaftarHadir(lomba)} className="flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                                    <i className="fas fa-clipboard-list mr-2"></i>daftar hadir
                                </button>
                                <button onClick={() => setJuaraEditingLomba(lomba)} className="flex items-center text-sm font-medium text-green-600 dark:text-green-500 hover:underline">
                                     <i className="fas fa-trophy mr-2"></i>Input Juara
                                </button>
                                {user?.role === 'admin' && (
                                    <button onClick={() => handleDeleteLomba(lomba.id)} className="flex items-center text-sm font-medium text-red-600 dark:text-red-500 hover:underline">
                                         <i className="fas fa-trash-alt mr-2"></i>hapus
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {juaraEditingLomba && <EditJuaraModal lomba={juaraEditingLomba} onClose={() => setJuaraEditingLomba(null)} onSave={handleSaveJuara} />}
            {isFormModalOpen && <LombaFormModal onClose={closeFormModal} onSave={handleSaveLomba} lombaToEdit={formModalLomba} />}
        </div>
    );
};

export default ManajemenLomba;