import React from 'react';
import type { Page } from '../types';

interface SidebarProps {
  activePage: Page;
  setActivePage: (page: Page) => void;
}

const NavItem: React.FC<{
  page: Page;
  activePage: Page;
  setActivePage: (page: Page) => void;
  icon: React.ReactNode;
  label: string;
}> = ({ page, activePage, setActivePage, icon, label }) => {
  const isActive = activePage === page;
  return (
    <button
      onClick={() => setActivePage(page)}
      className={`flex items-center w-full px-4 py-3 text-left transition-colors duration-200 rounded-lg
        ${isActive ? 'bg-[#6b9080] text-white shadow-md' : 'text-white/80 hover:bg-[#a4c3b2]/20'}`}
    >
      <span className="mr-3">{icon}</span>
      <span className="font-medium">{label}</span>
    </button>
  );
};

const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
  const navItems: { page: Page; label: string; icon: React.ReactNode }[] = [
    { page: 'qa', label: 'Q&A Assistant', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg> },
    { page: 'analyze', label: 'Report Analysis', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V7a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> },
    { page: 'spt', label: 'SPT Generator', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> },
    { page: 'guide', label: 'Reporting Guide', icon: <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
  ];

  return (
    <aside className="w-64 bg-[#21372d] text-white p-4 flex flex-col">
      <div className="text-2xl font-bold mb-8 flex items-center gap-2">
         <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-[#a4c3b2]" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.884 5.86 7.177 6.153l2.66 2.661a1 1 0 001.414 0l2.66-2.661a1 1 0 01.293-.707c.03-.034.062-.067.096-.099.342-.304.778-.37.939-.08l.001.001.001.001c.16.29.094.725-.248 1.028l-3.33 3.33a1 1 0 01-1.414 0l-3.33-3.33a1.01 1.01 0 01-.248-1.028z" clipRule="evenodd" />
        </svg>
        <span>TaxAgent</span>
      </div>
      <nav className="flex flex-col space-y-2">
        {navItems.map(item => (
          <NavItem key={item.page} {...item} activePage={activePage} setActivePage={setActivePage} />
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;