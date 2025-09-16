import React, { useMemo } from 'react';
import { useForm, SubmitHandler } from 'react-hook-form';
import Swal from 'sweetalert2';
import { dataLomba, kelasList, dataPeserta } from '../../data/data';
import { KategoriLomba } from '../../types';

type PendaftaranInputs = {
  nama: string;
  kelas: string;
  kategori: KategoriLomba | '';
  lomba: string;
  noHp: string;
};

const Pendaftaran: React.FC = () => {
  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm<PendaftaranInputs>({
    defaultValues: {
      kategori: '',
      lomba: '',
      kelas: '',
    }
  });

  const selectedKategori = watch('kategori');
  const selectedLombaId = watch('lomba');
  const selectedKelas = watch('kelas');

  const filteredLomba = useMemo(() => {
    if (!selectedKategori) return [];
    return dataLomba.filter(l => l.kategori === selectedKategori);
  }, [selectedKategori]);

  const selectedLomba = dataLomba.find(l => l.id.toString() === selectedLombaId);

  const onSubmit: SubmitHandler<PendaftaranInputs> = (data) => {
    
    // Validasi Unik: Mencegah pendaftaran ganda dari kelas yang sama untuk lomba yang sama.
    const isDuplicate = dataPeserta.some(
      peserta => peserta.kelas === data.kelas && 
                 peserta.lomba === selectedLomba?.nama
    );

    if (isDuplicate) {
      Swal.fire({
        icon: 'error',
        title: 'Pendaftaran Gagal',
        text: `Kelas ${data.kelas} sudah terdaftar pada lomba ${selectedLomba?.nama}. Satu kelas hanya boleh mendaftar satu kali per lomba.`,
        confirmButtonColor: '#d33',
      });
      return;
    }

    Swal.fire({
      title: 'Konfirmasi Pendaftaran',
      html: `
        <div class="text-left">
            <p class="my-1"><strong>Nama Peserta/Tim:</strong> ${data.nama}</p>
            <p class="my-1"><strong>Kelas:</strong> ${data.kelas}</p>
            <p class="my-1"><strong>Lomba:</strong> ${selectedLomba?.nama}</p>
            <p class="my-1"><strong>No. WhatsApp:</strong> ${data.noHp}</p>
        </div>
      `,
      icon: 'info',
      showCancelButton: true,
      confirmButtonColor: '#16a34a',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Ya, daftarkan!',
      cancelButtonText: 'Batal',
    }).then((result) => {
      if (result.isConfirmed) {
        // Logika untuk menambahkan peserta baru (di-disable di demo ini)
        // const newPeserta = { id: Date.now(), ...data, lomba: selectedLomba.nama };
        // dataPeserta.push(newPeserta);
        
        Swal.fire(
          'Pendaftaran Berhasil!',
          'Anda telah berhasil terdaftar. Data tidak disimpan pada versi demo ini.',
          'success'
        );
        reset();
      }
    });
  };

  const inputStyles = "mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm dark:bg-gray-700 dark:border-gray-600 disabled:bg-gray-200 dark:disabled:bg-gray-600 transition-colors duration-300";

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 animate-fade-in-up">
        <h1 className="text-3xl font-bold mb-6 text-center">Formulir Pendaftaran</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          <div>
            <label htmlFor="kategori" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Pilih Kategori Lomba</label>
            <select
              id="kategori"
              {...register('kategori', { required: 'Kategori wajib dipilih' })}
              className={inputStyles}
            >
              <option value="">-- Pilih Kategori --</option>
              <option value="Olahraga">Olahraga</option>
              <option value="Seni">Seni</option>
            </select>
            {errors.kategori && <p className="text-red-500 text-xs mt-1">{errors.kategori.message}</p>}
          </div>

          <div>
            <label htmlFor="lomba" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Pilih Jenis Lomba</label>
            <select
              id="lomba"
              {...register('lomba', { required: 'Jenis lomba wajib dipilih' })}
              className={inputStyles}
              disabled={!selectedKategori}
            >
              <option value="">-- Pilih Jenis Lomba --</option>
              {filteredLomba.map(l => <option key={l.id} value={l.id}>{l.nama}</option>)}
            </select>
            {errors.lomba && <p className="text-red-500 text-xs mt-1">{errors.lomba.message}</p>}
          </div>

          {selectedLomba && (
            <>
              <div>
                <label htmlFor="kelas" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Kelas</label>
                <select
                  id="kelas"
                  {...register('kelas', { required: 'Kelas wajib dipilih' })}
                  className={inputStyles}
                >
                  <option value="">-- Pilih Kelas --</option>
                  {kelasList.map(k => <option key={k} value={k}>{k}</option>)}
                </select>
                {errors.kelas && <p className="text-red-500 text-xs mt-1">{errors.kelas.message}</p>}
              </div>

              <div>
                <label htmlFor="nama" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {selectedLomba.isTeam ? `Nama Tim` : 'Nama Lengkap Peserta'}
                </label>
                <input
                  type="text"
                  id="nama"
                  {...register('nama', { 
                      required: 'Nama wajib diisi',
                      onBlur: (e) => { e.target.value = e.target.value.toUpperCase() }
                  })}
                  className={inputStyles}
                  placeholder={selectedLomba.isTeam ? `Contoh: TIM ${selectedLomba.nama.toUpperCase()} - ${selectedKelas || '10.1'}` : 'Contoh: AHMAD FAUZI'}
                />
                 {selectedLomba.isTeam && <p className="text-xs text-green-600 dark:text-green-400 mt-1 font-semibold">Nama tim harus diisi dengan format: TIM [Nama Lomba] - [Kelas Anda]</p>}
                {errors.nama && <p className="text-red-500 text-xs mt-1">{errors.nama.message}</p>}
              </div>

              <div>
                <label htmlFor="noHp" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nomor WhatsApp</label>
                <input
                  type="text"
                  inputMode="numeric"
                  id="noHp"
                  {...register('noHp', { 
                      required: 'No. WhatsApp wajib diisi',
                      pattern: {
                          value: /^[0-9]+$/,
                          message: 'No. WhatsApp hanya boleh berisi angka'
                      }
                  })}
                  onInput={(e) => {
                    e.currentTarget.value = e.currentTarget.value.replace(/[^0-9]/g, '');
                  }}
                  className={inputStyles}
                  placeholder="081234567890"
                />
                {errors.noHp && <p className="text-red-500 text-xs mt-1">{errors.noHp.message}</p>}
              </div>

              <div className="text-center pt-4">
                <button type="submit" className="inline-flex justify-center py-2 px-8 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all transform hover:scale-105">
                  Daftarkan
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default Pendaftaran;
