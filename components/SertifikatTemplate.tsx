import React from 'react';

interface SertifikatProps {
    nomorSertifikat: string;
    namaPenerima: string;
    kelasPenerima: string;
    peringkat: 1 | 2 | 3;
    namaLomba: string;
    tanggalLomba: string;
}

const SertifikatTemplate: React.FC<SertifikatProps> = ({
    nomorSertifikat,
    namaPenerima,
    kelasPenerima,
    peringkat,
    namaLomba,
    tanggalLomba,
}) => {
    const tanggalAcara = new Date(tanggalLomba).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
    
    const peringkatText = `Juara ${peringkat}`;

    return (
        <div className="w-[29.7cm] h-[21cm] bg-white p-8 border-[10px] border-double border-green-800 flex flex-col items-center justify-between text-black relative">
            {/* Background pattern */}
            <div className="absolute inset-0 bg-repeat bg-center opacity-5" style={{backgroundImage: "url('data:image/svg+xml,%3Csvg width=\"60\" height=\"60\" viewBox=\"0 0 60 60\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cg fill=\"none\" fill-rule=\"evenodd\"%3E%3Cg fill=\"%239C92AC\" fill-opacity=\"0.1\"%3E%3Cpath d=\"M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')"}}></div>
            
            {/* Header */}
            <div className="text-center w-full">
                <h1 className="text-lg font-bold">PEMERINTAH KABUPATEN BATANG</h1>
                <h2 className="text-lg font-bold">DINAS PENDIDIKAN DAN KEBUDAYAAN</h2>
                <h3 className="text-2xl font-bold">MA NU 01 BANYUPUTIH</h3>
                <p className="text-xs">Alamat : Jl. Lapangan 9A Banyuputih Batang, 51271</p>
                <div className="w-full h-1 bg-black mt-2 mb-1"></div>
                <div className="w-full h-0.5 bg-black"></div>
            </div>

            {/* Main Content */}
            <div className="text-center flex-grow flex flex-col justify-center">
                <h4 className="text-6xl mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                    SERTIFIKAT
                </h4>
                <p className="text-sm">Nomor: {nomorSertifikat}</p>
                
                <p className="mt-8 text-lg">Diberikan kepada:</p>
                <p className="text-4xl font-bold my-4 underline decoration-wavy decoration-from-font">
                    {namaPenerima.toUpperCase()}
                </p>
                <p className="text-lg">({kelasPenerima})</p>

                <p className="mt-6 max-w-3xl mx-auto text-lg leading-relaxed">
                    Sebagai <span className="font-bold text-xl">{peringkatText.toUpperCase()}</span> dalam Lomba <span className="font-bold text-xl">{namaLomba.toUpperCase()}</span> pada kegiatan OSIS CUP MA NU 01 BANYUPUTIH yang diselenggarakan pada tanggal {tanggalAcara}.
                </p>
            </div>

            {/* Footer / Signatures */}
            <div className="w-full flex justify-around items-end text-center text-sm">
                <div>
                    <p className="mb-20">Kepala Sekolah,</p>
                    <p className="font-bold underline">Drs. H. Mukhsin, M.Si.</p>
                    <p>NIP. 196801011994031008</p>
                </div>
                <div>
                    <p>Banyuputih, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p className="mb-20">Ketua Panitia,</p>
                    <p className="font-bold underline">Ahmad Fauzi</p>
                    <p>NIS. 12345678</p>
                </div>
            </div>
        </div>
    );
};

export default SertifikatTemplate;