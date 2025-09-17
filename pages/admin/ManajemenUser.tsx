import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { User, UserRole } from '../../types';
import Swal from 'sweetalert2';
import KopPanitia from '../../components/KopSurat';
import ReactDOMServer from 'react-dom/server';
import { useSettings } from '../../context/SettingsContext';


const UserFormModal: React.FC<{ userToEdit: User | null; onClose: () => void; onSave: (user: User | Omit<User, 'id'>) => void; }> = ({ userToEdit, onClose, onSave }) => {
    const { lomba: dataLomba } = useData();
    const isEditMode = !!userToEdit;
    const [formData, setFormData] = useState<Partial<User>>(() =>
        isEditMode ? userToEdit : { namaLengkap: '', username: '', password: '', role: 'koordinator', lombaKoordinatorIds: [] }
    );
    const [showPassword, setShowPassword] = useState(false);

    const inputStyles = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600";

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newRole = e.target.value as UserRole;
        const updatedLombaIds = newRole === 'koordinator' ? formData.lombaKoordinatorIds : [];
        setFormData({ ...formData, role: newRole, lombaKoordinatorIds: updatedLombaIds });
    };

    const handleLombaCheckboxChange = (lombaId: number) => {
        const currentIds = formData.lombaKoordinatorIds || [];
        const newIds = currentIds.includes(lombaId)
            ? currentIds.filter(id => id !== lombaId)
            : [...currentIds, lombaId];
        setFormData({ ...formData, lombaKoordinatorIds: newIds });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
         if (!isEditMode && (!formData.namaLengkap || !formData.username || !formData.password)) {
            Swal.fire('Input Tidak Lengkap', 'Nama Lengkap, Username, dan Password wajib diisi.', 'error');
            return;
        }

        const basePayload = {
            namaLengkap: formData.namaLengkap || '',
            username: formData.username || '',
            role: formData.role || 'koordinator',
            lombaKoordinatorIds: formData.role === 'koordinator' ? (formData.lombaKoordinatorIds || []) : [],
        };
        
        let userToSave: User | Omit<User, 'id'>;

        if (isEditMode) {
            userToSave = {
                ...basePayload,
                id: userToEdit.id,
                // Password is not sent for updates
            };
        } else {
            userToSave = {
                ...basePayload,
                password: formData.password || '',
            };
        }
        
        onSave(userToSave);
    }
    
    return (
         <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg animate-fade-in-up">
                <form onSubmit={handleSubmit}>
                    <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                        <h3 className="text-xl font-bold">{isEditMode ? `Edit User: ${userToEdit.namaLengkap}` : 'Tambah User Baru'}</h3>
                        <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-white text-2xl">&times;</button>
                    </div>
                    <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                        <div>
                            <label className="block text-sm font-medium">Nama Lengkap</label>
                            <input type="text" name="namaLengkap" value={formData.namaLengkap || ''} onChange={handleChange} className={inputStyles} required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Username</label>
                            <input type="text" name="username" value={formData.username || ''} onChange={handleChange} disabled={isEditMode} className={`${inputStyles} disabled:bg-gray-100 dark:disabled:bg-gray-600`} required />
                        </div>
                        {!isEditMode && (
                            <div className="relative">
                                <label className="block text-sm font-medium">Password</label>
                                <input type={showPassword ? 'text' : 'password'} name="password" value={formData.password || ''} onChange={handleChange} className={inputStyles} required />
                                 <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 top-6 px-3 flex items-center text-sm leading-5 text-gray-500">
                                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>
                        )}
                        <div>
                             <label className="block text-sm font-medium">Role</label>
                             <select name="role" value={formData.role} onChange={handleRoleChange} className={inputStyles}>
                                <option value="admin">Admin</option>
                                <option value="koordinator">Koordinator</option>
                             </select>
                        </div>
                        {formData.role === 'koordinator' && (
                             <div>
                                <label className="block text-sm font-medium mb-2">Lomba yang Dikoordinasi</label>
                                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border border-gray-300 rounded-md dark:border-gray-600">
                                    {dataLomba.map(lomba => (
                                        <label key={lomba.id} className="flex items-center space-x-2">
                                            <input 
                                                type="checkbox"
                                                checked={formData.lombaKoordinatorIds?.includes(lomba.id)}
                                                onChange={() => handleLombaCheckboxChange(lomba.id)}
                                                className="rounded text-green-500 focus:ring-green-500"
                                            />
                                            <span>{lomba.nama}</span>
                                        </label>
                                    ))}
                                </div>
                             </div>
                        )}
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse rounded-b-lg">
                        <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 sm:ml-3 sm:w-auto sm:text-sm">Simpan</button>
                        <button type="button" onClick={onClose} className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 dark:bg-gray-600 dark:text-gray-200 dark:border-gray-500 sm:mt-0 sm:w-auto sm:text-sm">Batal</button>
                    </div>
                </form>
            </div>
        </div>
    )
}

const ManajemenUser: React.FC = () => {
    const { settings } = useSettings();
    const { users, lomba: dataLomba, addUser, updateUser, deleteUser, loading } = useData();
    const [modalTarget, setModalTarget] = useState<User | 'new' | null>(null);

    const handleEditClick = (user: User) => {
        setModalTarget(user);
    };

    const handleModalClose = () => {
        setModalTarget(null);
    };

    const handleModalSave = async (userToSave: User | Omit<User, 'id'>) => {
        let success = false;
        if ('id' in userToSave) {
            success = await updateUser(userToSave);
        } else {
            success = await addUser(userToSave);
        }
        if (success) {
            handleModalClose();
        }
    };

    const handleDelete = (user: User) => {
        if (user.id === 1) {
            Swal.fire('Aksi Ditolak', 'Administrator utama tidak dapat dihapus.', 'error');
            return;
        }
        Swal.fire({
            title: 'Anda Yakin?',
            text: `Anda akan menghapus user "${user.namaLengkap}". Aksi ini tidak dapat dibatalkan!`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                deleteUser(user.id);
            }
        });
    };
    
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
            .capitalize { text-transform: capitalize; }
          </style>
        `;
        
        const tableRows = users.map(user => `
            <tr>
                <td>${user.namaLengkap}</td>
                <td>${user.username}</td>
                <td class="capitalize">${user.role}</td>
                <td>${user.lombaKoordinatorIds?.map(id => dataLomba.find(l => l.id === id)?.nama).join(', ') || '-'}</td>
            </tr>
        `).join('');

        const printContent = `
            <h3 class="text-center font-bold text-lg uppercase mt-6 mb-4">DATA PETUGAS OSIS CUP 2025</h3>
            <table>
                <thead>
                    <tr>
                        <th>Nama Lengkap</th>
                        <th>Username</th>
                        <th>Role</th>
                        <th>Lomba Dikoordinasi</th>
                    </tr>
                </thead>
                <tbody>
                    ${tableRows}
                </tbody>
            </table>
        `;
        
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(`<html><head><title>Data Petugas OSIS CUP 2025</title>${printStyles}</head><body>${kopSuratHTML}${printContent}</body></html>`);
            printWindow.document.close();
            printWindow.focus();
            setTimeout(() => { printWindow.print(); }, 250);
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                <h1 className="text-2xl font-bold">Manajemen User</h1>
                <div className="flex flex-wrap gap-2">
                     <button onClick={() => setModalTarget('new')} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors">
                        <i className="fas fa-plus mr-2"></i>Tambah User
                    </button>
                    <button onClick={handlePrint} className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        <i className="fas fa-print mr-2"></i>Cetak Data Petugas
                    </button>
                </div>
            </div>
            <div className="relative overflow-x-auto">
                <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" className="px-6 py-3">Nama Lengkap</th>
                            <th scope="col" className="px-6 py-3">Username</th>
                            <th scope="col" className="px-6 py-3">Role</th>
                            <th scope="col" className="px-6 py-3">Lomba Dikoordinasi</th>
                            <th scope="col" className="px-6 py-3">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={5} className="text-center p-8">Memuat data user...</td></tr>
                        ) : users.map(user => (
                            <tr key={user.id} className="bg-white border-b dark:bg-gray-800 dark:border-gray-700">
                                <td className="px-6 py-4 font-medium">{user.namaLengkap}</td>
                                <td className="px-6 py-4">{user.username}</td>
                                <td className="px-6 py-4 capitalize">{user.role}</td>
                                <td className="px-6 py-4">{user.lombaKoordinatorIds?.map(id => dataLomba.find(l => l.id === id)?.nama).join(', ') || '-'}</td>
                                <td className="px-6 py-4 flex items-center space-x-3">
                                    <button onClick={() => handleEditClick(user)} className="font-medium text-green-600 dark:text-green-500 hover:underline">
                                        <i className="fas fa-edit mr-1"></i> Edit
                                    </button>
                                    {user.id !== 1 && (
                                        <button onClick={() => handleDelete(user)} className="font-medium text-red-600 dark:text-red-500 hover:underline">
                                            <i className="fas fa-trash-alt mr-1"></i> Hapus
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             {modalTarget !== null && <UserFormModal userToEdit={modalTarget === 'new' ? null : modalTarget} onClose={handleModalClose} onSave={handleModalSave} />}
        </div>
    );
};

export default ManajemenUser;