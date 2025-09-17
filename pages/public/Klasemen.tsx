import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { Klasemen } from '../../types';
import { useSettings } from '../../context/SettingsContext';

type SortKey = 'emas' | 'perak' | 'perunggu' | 'total' | 'kelas' | 'poin';
type SortDirection = 'asc' | 'desc';

const KlasemenPage: React.FC = () => {
    const { settings } = useSettings();
    const { klasemen: dataKlasemen, loading } = useData();
    const [sortKey, setSortKey] = useState<SortKey>('poin');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

    const sortedKlasemen = useMemo(() => {
        const klasemenWithPoints = dataKlasemen.map(k => {
            const totalPoin = (k.emas * settings.points.emas) + (k.perak * settings.points.perak) + (k.perunggu * settings.points.perunggu);
            return { ...k, totalPoin };
        });

        const sorted = [...klasemenWithPoints].sort((a, b) => {
            let valA, valB;

            if (sortKey === 'total') {
                valA = a.emas + a.perak + a.perunggu;
                valB = b.emas + b.perak + b.perunggu;
            } else if (sortKey === 'poin') {
                valA = a.totalPoin;
                valB = b.totalPoin;
            }
            else if (sortKey === 'kelas') {
                valA = a.kelas;
                valB = b.kelas;
            } else {
                valA = a[sortKey];
                valB = b[sortKey];
            }

            if (valA < valB) return -1;
            if (valA > valB) return 1;

            // Secondary sort by points, then gold, then silver, then bronze
            if (a.totalPoin !== b.totalPoin) return b.totalPoin - a.totalPoin;
            if (a.emas !== b.emas) return b.emas - a.emas;
            if (a.perak !== b.perak) return b.perak - a.perak;
            if (a.perunggu !== b.perunggu) return b.perunggu - a.perunggu;

            return 0;
        });

        if (sortKey === 'kelas' && sortDirection === 'desc') {
            return sorted.reverse();
        }
        if (sortKey !== 'kelas' && sortDirection === 'asc') {
             return sorted.reverse();
        }

        return sorted;
    }, [sortKey, sortDirection, dataKlasemen, settings.points]);

    const handleSort = (key: SortKey) => {
        if (sortKey === key) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortKey(key);
            setSortDirection('desc');
        }
    };
    
    const SortableHeader: React.FC<{ sortKeyName: SortKey; label: string }> = ({ sortKeyName, label }) => (
        <th scope="col" className="px-6 py-3 cursor-pointer transition-colors duration-300 hover:bg-gray-200 dark:hover:bg-gray-600" onClick={() => handleSort(sortKeyName)}>
            <div className="flex items-center justify-center">
                {label}
                {sortKey === sortKeyName && (
                    <i className={`fas fa-sort-${sortDirection === 'asc' ? 'up' : 'down'} ml-2`}></i>
                )}
            </div>
        </th>
    );

    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <h1 className="text-3xl font-bold mb-6 text-center animate-fade-in-up">Klasemen Medali</h1>
            <div className="relative overflow-x-auto shadow-md sm:rounded-lg animate-fade-in-up" style={{ animationDelay: '150ms' }}>
                <table className="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr className="text-center">
                            <th scope="col" className="px-6 py-3">Peringkat</th>
                            <SortableHeader sortKeyName="kelas" label="Kelas" />
                            <SortableHeader sortKeyName="emas" label="🥇 Emas" />
                            <SortableHeader sortKeyName="perak" label="🥈 Perak" />
                            <SortableHeader sortKeyName="perunggu" label="🥉 Perunggu" />
                            <SortableHeader sortKeyName="total" label="Total Medali" />
                            <SortableHeader sortKeyName="poin" label="Total Poin" />
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan={7} className="text-center p-8">Memuat klasemen...</td></tr>
                        ) : sortedKlasemen.length === 0 ? (
                            <tr><td colSpan={7} className="text-center p-8">Belum ada data klasemen.</td></tr>
                        ) : (
                            sortedKlasemen.map((k, index) => (
                                <tr 
                                    key={k.kelas} 
                                    className="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 text-center animate-fade-in-up"
                                    style={{ animationDelay: `${200 + index * 30}ms` }}
                                >
                                    <td className="px-6 py-4 font-medium">{index + 1}</td>
                                    <th scope="row" className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap dark:text-white">
                                        {k.kelas}
                                    </th>
                                    <td className="px-6 py-4">{k.emas}</td>
                                    <td className="px-6 py-4">{k.perak}</td>
                                    <td className="px-6 py-4">{k.perunggu}</td>
                                    <td className="px-6 py-4 font-bold">{k.emas + k.perak + k.perunggu}</td>
                                    <td className="px-6 py-4 font-bold text-green-600 dark:text-green-400">{k.totalPoin}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default KlasemenPage;
