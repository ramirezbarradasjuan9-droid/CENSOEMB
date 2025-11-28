import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, UserPlus, FileBarChart, HeartPulse } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
      isActive 
        ? 'bg-primary-50 text-primary-700 font-medium' 
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`;

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col fixed left-0 top-0 z-20 hidden md:flex">
      <div className="p-6 flex items-center gap-2 border-b border-gray-100">
        <div className="bg-primary-600 p-2 rounded-lg">
          <HeartPulse className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-900 leading-tight">GestorMaternal</h1>
          <p className="text-xs text-gray-500">Censo & Control</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        <NavLink to="/" className={linkClass}>
          <LayoutDashboard className="w-5 h-5" />
          Dashboard
        </NavLink>
        <NavLink to="/register" className={linkClass}>
          <UserPlus className="w-5 h-5" />
          Nuevo Registro
        </NavLink>
        <NavLink to="/list" className={linkClass}>
          <Users className="w-5 h-5" />
          Censo / Búsqueda
        </NavLink>
        <NavLink to="/reports" className={linkClass}>
          <FileBarChart className="w-5 h-5" />
          Reportes
        </NavLink>
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl p-4 text-white">
          <h3 className="font-medium text-sm mb-1">Base de Datos</h3>
          <p className="text-xs text-primary-100 mb-3">Conectado y Sincronizado</p>
          <div className="flex items-center gap-2 text-xs opacity-90">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            Estado: Activo
          </div>
        </div>
      </div>
    </aside>
  );
};
