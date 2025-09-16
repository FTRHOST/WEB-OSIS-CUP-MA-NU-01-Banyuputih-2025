import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { settings } = useSettings();

  const navLinkClasses = "block py-2 px-3 text-gray-700 rounded hover:bg-gray-200 md:hover:bg-transparent md:border-0 md:hover:text-green-700 md:p-0 dark:text-gray-300 md:dark:hover:text-green-500 dark:hover:bg-gray-700 dark:hover:text-white md:dark:hover:bg-transparent transition-colors duration-300";
  const activeLinkClasses = "text-white bg-green-700 md:bg-transparent md:text-green-700 dark:md:text-green-500";
  
  return (
    <nav className="bg-white border-gray-200 dark:bg-gray-800 shadow-md sticky top-0 z-50">
      <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
        <NavLink to="/" className="flex items-center space-x-3 rtl:space-x-reverse">
          {settings.logo ? (
            <img src={settings.logo} className="h-10" alt="Event Logo" />
          ) : (
            <span className="self-center text-2xl font-semibold whitespace-nowrap dark:text-white">OSIS CUP MA NU 01</span>
          )}
        </NavLink>
        <button
          onClick={() => setIsOpen(!isOpen)}
          type="button"
          className="inline-flex items-center p-2 w-10 h-10 justify-center text-sm text-gray-500 rounded-lg md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
          aria-controls="navbar-default"
          aria-expanded={isOpen}
        >
          <span className="sr-only">Open main menu</span>
          <i className={`fas ${isOpen ? 'fa-times' : 'fa-bars'} fa-lg`}></i>
        </button>
        <div className={`w-full md:block md:w-auto transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0 md:max-h-full md:opacity-100'}`} id="navbar-default">
          <ul className="font-medium flex flex-col p-4 md:p-0 mt-4 border border-gray-100 rounded-lg bg-gray-50 md:flex-row md:space-x-8 rtl:space-x-reverse md:mt-0 md:border-0 md:bg-white dark:bg-gray-800 md:dark:bg-gray-800 dark:border-gray-700">
            <li>
              <NavLink to="/" className={({isActive}) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`} end>Beranda</NavLink>
            </li>
            <li>
              <NavLink to="/pendaftaran" className={({isActive}) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Pendaftaran</NavLink>
            </li>
            <li>
              <NavLink to="/jadwal" className={({isActive}) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Jadwal</NavLink>
            </li>
            <li>
              <NavLink to="/klasemen" className={({isActive}) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Klasemen</NavLink>
            </li>
            <li>
              <NavLink to="/kontak" className={({isActive}) => `${navLinkClasses} ${isActive ? activeLinkClasses : ''}`}>Kontak</NavLink>
            </li>
             <li>
              <NavLink to="/login" className="block py-2 px-4 text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors text-center">
                <i className="fas fa-sign-in-alt mr-2"></i>Login
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;