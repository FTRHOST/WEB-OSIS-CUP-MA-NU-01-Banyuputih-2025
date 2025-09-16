import React from 'react';
import { Settings } from '../types';

interface KopPanitiaProps {
    settings: Settings;
}

const KopPanitia: React.FC<KopPanitiaProps> = ({ settings }) => {
    return (
        <div className="mb-8 text-center border-b-4 border-black pb-4 flex items-center justify-center gap-4">
            {settings.logo && (
                 <img src={settings.logo} className="h-20 w-20 object-contain" alt="Logo Kegiatan" />
            )}
            <div>
                <h2 className="text-2xl font-bold">PANITIA OSIS CUP TAHUN 2025</h2>
                <h3 className="text-xl font-semibold">MA NU 01 BANYUPUTIH</h3>
                <p className="text-sm">Alamat : Jl. Lapangan 9A Banyuputih Batang, 51271</p>
            </div>
        </div>
    );
};

export default KopPanitia;
