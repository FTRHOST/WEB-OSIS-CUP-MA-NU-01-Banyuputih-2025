
import React from 'react';

interface ContactPerson {
    name: string;
    role: string;
    phone: string;
    icon: string;
}

const contactData: ContactPerson[] = [
    { name: 'Ahmad Fauzi', role: 'Ketua Pelaksana', phone: '0812-3456-7890', icon: 'fa-user-tie' },
    { name: 'Bunga Citra', role: 'Sekretaris', phone: '0823-4567-8901', icon: 'fa-user-edit' },
    { name: 'Candra Wijaya', role: 'Koordinator Lomba', phone: '0834-5678-9012', icon: 'fa-user-cog' },
    { name: 'Dewi Lestari', role: 'Humas', phone: '0855-6789-0123', icon: 'fa-bullhorn' },
];

const ContactCard: React.FC<ContactPerson> = ({ name, role, phone, icon }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 text-center transition-all duration-300 transform hover:scale-105 hover:shadow-xl">
        <div className="mb-4">
            <i className={`fas ${icon} text-4xl text-green-500`}></i>
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">{name}</h3>
        <p className="text-gray-500 dark:text-gray-400">{role}</p>
        <div className="mt-4">
             <a href={`https://wa.me/${phone.replace(/-/g, '')}`} target="_blank" rel="noopener noreferrer" className="inline-block bg-green-500 text-white font-bold py-2 px-4 rounded-full hover:bg-green-600 transition-colors duration-300">
                <i className="fab fa-whatsapp mr-2"></i>{phone}
            </a>
        </div>
    </div>
);

const Kontak: React.FC = () => {
    return (
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <div className="text-center mb-12 animate-fade-in-up">
                <h1 className="text-4xl font-extrabold dark:text-white">Kontak Panitia</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Hubungi kami jika ada pertanyaan lebih lanjut.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {contactData.map((person, index) => (
                    <div key={index} className="animate-fade-in-up" style={{ animationDelay: `${150 + index * 100}ms` }}>
                        <ContactCard {...person} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Kontak;