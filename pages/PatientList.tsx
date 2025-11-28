import React, { useEffect, useState } from 'react';
import { Search, Filter, Eye, Trash2, AlertCircle } from 'lucide-react';
import { PatientService } from '../services/patientService';
import { Patient, RiskLevel } from '../types';

export const PatientList: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchPatients = async () => {
    setLoading(true);
    const data = await PatientService.getAll();
    setPatients(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('¿Está seguro de eliminar este registro del censo?')) {
      await PatientService.delete(id);
      fetchPatients();
    }
  };

  // Filter Logic: Search by Name or Ficha
  const filteredPatients = patients.filter(p => {
    const term = searchTerm.toLowerCase();
    const matchName = `${p.firstName} ${p.lastName}`.toLowerCase().includes(term);
    const matchFicha = p.ficha.toLowerCase().includes(term);
    return matchName || matchFicha;
  });

  const getRiskBadge = (level: RiskLevel) => {
    const styles = {
      [RiskLevel.LOW]: 'bg-green-100 text-green-700',
      [RiskLevel.MEDIUM]: 'bg-yellow-100 text-yellow-700',
      [RiskLevel.HIGH]: 'bg-red-100 text-red-700',
      [RiskLevel.CRITICAL]: 'bg-red-600 text-white',
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[level]}`}>
        {level}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Censo de Embarazadas</h2>
          <p className="text-gray-500">Consulta y gestión de derechohabientes.</p>
        </div>
        <div className="flex gap-2">
            {/* Additional actions could go here */}
        </div>
      </header>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text"
            placeholder="Buscar por nombre o número de ficha..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition"
          />
        </div>
        <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600">
          <Filter className="w-5 h-5" />
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500">Cargando censo...</div>
        ) : filteredPatients.length === 0 ? (
          <div className="p-12 text-center text-gray-500 flex flex-col items-center">
            <AlertCircle className="w-12 h-12 mb-2 text-gray-300" />
            <p>No se encontraron pacientes que coincidan con la búsqueda.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Ficha</th>
                  <th className="px-6 py-4 font-semibold">Paciente</th>
                  <th className="px-6 py-4 font-semibold">Edad</th>
                  <th className="px-6 py-4 font-semibold">Sem. Gestación</th>
                  <th className="px-6 py-4 font-semibold">F.P.P</th>
                  <th className="px-6 py-4 font-semibold">Riesgo</th>
                  <th className="px-6 py-4 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPatients.map((patient) => (
                  <tr key={patient.id} className="hover:bg-gray-50 transition">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{patient.ficha}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{patient.firstName} {patient.lastName}</div>
                      <div className="text-xs text-gray-500">{patient.phone}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{patient.age}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                        <span className="font-medium text-primary-700">{patient.weeksPregnant} semanas</span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{patient.estimatedDueDate}</td>
                    <td className="px-6 py-4">
                      {getRiskBadge(patient.riskLevel)}
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-md transition" title="Ver detalles">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(patient.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-md transition" 
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
