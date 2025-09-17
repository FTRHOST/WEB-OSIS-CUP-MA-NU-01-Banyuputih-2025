import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import Swal from 'sweetalert2';
import { Lomba, Peserta, User, Klasemen, Pemenang } from '../types';
import api from '../services/api';
import { kelasList as defaultKelasList } from '../data/data';
import { useSettings } from './SettingsContext';

interface DataContextType {
  lomba: Lomba[];
  peserta: Peserta[];
  users: User[];
  kelasList: string[];
  klasemen: Klasemen[];
  loading: boolean;
  addPeserta: (newPeserta: Omit<Peserta, 'id'>) => Promise<boolean>;
  updatePeserta: (updatedPeserta: Peserta) => Promise<boolean>;
  deletePeserta: (pesertaId: number) => Promise<boolean>;
  updateJuara: (lombaId: number, pemenang: Pemenang[]) => Promise<boolean>;
  addLomba: (newLomba: Omit<Lomba, 'id' | 'pemenang' | 'icon'>) => Promise<boolean>;
  updateLomba: (updatedLomba: Lomba) => Promise<boolean>;
  deleteLomba: (lombaId: number) => Promise<boolean>;
  acakNomorUndi: (lombaNama: string) => Promise<boolean>;
  addUser: (newUser: Omit<User, 'id'>) => Promise<boolean>;
  updateUser: (updatedUser: User) => Promise<boolean>;
  deleteUser: (userId: number) => Promise<boolean>;
  syncKlasemen: () => Promise<boolean>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const showToast = (icon: 'success' | 'error', title: string) => {
    Swal.fire({ icon, title, toast: true, position: 'top-end', showConfirmButton: false, timer: 3000 });
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [lomba, setLomba] = useState<Lomba[]>([]);
  const [peserta, setPeserta] = useState<Peserta[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [kelasList, setKelasList] = useState<string[]>(defaultKelasList);
  const [klasemen, setKlasemen] = useState<Klasemen[]>([]);
  const [loading, setLoading] = useState(true);
  const { settings } = useSettings();

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/data');
      setLomba(response.data.lomba);
      setPeserta(response.data.peserta);
      setUsers(response.data.users);
      setKelasList(response.data.kelasList);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      Swal.fire('Error', 'Gagal memuat data dari server.', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const calculateKlasemen = useCallback(() => {
    const klasemenMap: { [key: string]: Klasemen } = {};
    kelasList.forEach(k => {
        klasemenMap[k] = { kelas: k, emas: 0, perak: 0, perunggu: 0 };
    });

    lomba.forEach(l => {
      if (l.pemenang) {
        l.pemenang.forEach(p => {
          if (!klasemenMap[p.kelas]) {
            klasemenMap[p.kelas] = { kelas: p.kelas, emas: 0, perak: 0, perunggu: 0 };
          }
          if (p.peringkat === 1) klasemenMap[p.kelas].emas++;
          if (p.peringkat === 2) klasemenMap[p.kelas].perak++;
          if (p.peringkat === 3) klasemenMap[p.kelas].perunggu++;
        });
      }
    });

    setKlasemen(Object.values(klasemenMap));
  }, [lomba, kelasList]);

  useEffect(() => {
    if (lomba.length > 0) {
      calculateKlasemen();
    }
  }, [lomba, settings.points, calculateKlasemen]);
  
  const addPeserta = async (newPeserta: Omit<Peserta, 'id'>): Promise<boolean> => {
    try {
      const response = await api.post('/peserta', newPeserta);
      setPeserta(prev => [...prev, response.data]);
      showToast('success', 'Peserta berhasil didaftarkan!');
      return true;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Gagal mendaftarkan peserta.';
      Swal.fire('Error', message, 'error');
      return false;
    }
  };

  const updatePeserta = async (updatedPeserta: Peserta): Promise<boolean> => {
    try {
        const response = await api.put(`/peserta/${updatedPeserta.id}`, updatedPeserta);
        setPeserta(prev => prev.map(p => p.id === updatedPeserta.id ? response.data : p));
        showToast('success', 'Data peserta berhasil diperbarui!');
        return true;
    } catch (error) {
        Swal.fire('Error', 'Gagal memperbarui data peserta.', 'error');
        return false;
    }
  };
  
  const deletePeserta = async (pesertaId: number): Promise<boolean> => {
      try {
          await api.delete(`/peserta/${pesertaId}`);
          // Refetch all data to ensure consistency after deletion, especially for klasemen
          await fetchData();
          showToast('success', 'Peserta berhasil dihapus.');
          return true;
      } catch (error) {
          Swal.fire('Error', 'Gagal menghapus peserta.', 'error');
          return false;
      }
  };

  const updateJuara = async (lombaId: number, pemenang: Pemenang[]): Promise<boolean> => {
      try {
          const response = await api.put(`/lomba/${lombaId}/juara`, { pemenang });
          setLomba(prev => prev.map(l => l.id === lombaId ? response.data : l));
          showToast('success', 'Data juara berhasil disimpan.');
          return true;
      } catch (error) {
          Swal.fire('Error', 'Gagal menyimpan data juara.', 'error');
          return false;
      }
  };

  const addLomba = async (newLomba: Omit<Lomba, 'id' | 'pemenang' | 'icon'>): Promise<boolean> => {
    try {
        const response = await api.post('/lomba', newLomba);
        setLomba(prev => [...prev, response.data]);
        showToast('success', 'Lomba berhasil ditambahkan.');
        return true;
    } catch (error) {
        Swal.fire('Error', 'Gagal menambah lomba.', 'error');
        return false;
    }
  };

  const updateLomba = async (updatedLomba: Lomba): Promise<boolean> => {
    try {
        const response = await api.put(`/lomba/${updatedLomba.id}`, updatedLomba);
        setLomba(prev => prev.map(l => l.id === updatedLomba.id ? response.data : l));
        showToast('success', 'Lomba berhasil diperbarui.');
        return true;
    } catch (error) {
        Swal.fire('Error', 'Gagal memperbarui lomba.', 'error');
        return false;
    }
  };
  
  const deleteLomba = async (lombaId: number): Promise<boolean> => {
      try {
          await api.delete(`/lomba/${lombaId}`);
          setLomba(prev => prev.filter(l => l.id !== lombaId));
          showToast('success', 'Lomba berhasil dihapus.');
          return true;
      } catch (error) {
          Swal.fire('Error', 'Gagal menghapus lomba.', 'error');
          return false;
      }
  };
  
  const acakNomorUndi = async (lombaNama: string): Promise<boolean> => {
      try {
          const response = await api.post('/peserta/acak-undi', { lomba: lombaNama });
          setPeserta(prev => prev.map(p => {
              const updated = response.data.find((u: Peserta) => u.id === p.id);
              return updated || p;
          }));
          showToast('success', `Nomor undi untuk ${lombaNama} berhasil diacak.`);
          return true;
      } catch (error) {
          Swal.fire('Error', 'Gagal mengacak nomor undi.', 'error');
          return false;
      }
  };

  const addUser = async (newUser: Omit<User, 'id'>): Promise<boolean> => {
      try {
          const response = await api.post('/users', newUser);
          setUsers(prev => [...prev, response.data]);
          showToast('success', 'User baru berhasil ditambahkan.');
          return true;
      } catch (error: any) {
          const message = error.response?.data?.message || 'Gagal menambah user.';
          Swal.fire('Error', message, 'error');
          return false;
      }
  };

  const updateUser = async (updatedUser: User): Promise<boolean> => {
      try {
          const response = await api.put(`/users/${updatedUser.id}`, updatedUser);
          setUsers(prev => prev.map(u => u.id === updatedUser.id ? response.data : u));
          showToast('success', 'Data user berhasil diperbarui.');
          return true;
      } catch (error) {
          Swal.fire('Error', 'Gagal memperbarui user.', 'error');
          return false;
      }
  };

  const deleteUser = async (userId: number): Promise<boolean> => {
      try {
          await api.delete(`/users/${userId}`);
          setUsers(prev => prev.filter(u => u.id !== userId));
          showToast('success', 'User berhasil dihapus.');
          return true;
      } catch (error: any) {
           const message = error.response?.data?.message || 'Gagal menghapus user.';
          Swal.fire('Error', message, 'error');
          return false;
      }
  };

  const syncKlasemen = async (): Promise<boolean> => {
    try {
        await api.post('/klasemen/sync');
        await fetchData(); // Reload all data to reflect changes
        showToast('success', 'Klasemen berhasil disinkronkan.');
        return true;
    } catch (error) {
        Swal.fire('Error', 'Gagal melakukan sinkronisasi klasemen.', 'error');
        return false;
    }
  };


  return (
    <DataContext.Provider value={{
      lomba, peserta, users, kelasList, klasemen, loading,
      addPeserta, updatePeserta, deletePeserta,
      updateJuara, addLomba, updateLomba, deleteLomba,
      acakNomorUndi, addUser, updateUser, deleteUser,
      syncKlasemen,
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};