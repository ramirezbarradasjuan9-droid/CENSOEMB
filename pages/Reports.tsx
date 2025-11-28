import React, { useEffect, useState } from 'react';
import { PatientService } from '../services/patientService';
import { Patient } from '../types';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, 
    Legend, ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { Baby, Clock, Syringe, ClipboardList } from 'lucide-react';

export const Reports: React.FC = () => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
        const data = await PatientService.getAll();
        setPatients(data);
        setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Generando reportes...</div>;

  // --- DATA PROCESSING ---
  const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

  // 1. Partos por Mes y Tipo (Normal vs Cesarea)
  const monthlyBirths: Record<string, { name: string, normal: number, cesarea: number, total: number }> = {};
  
  // 2. Total de Embarazos (Registros) por Mes
  const monthlyCensus: Record<string, { name: string, total: number }> = {};

  patients.forEach(p => {
    // Logic for Births
    if (p.isDelivered && p.deliveryDate) {
        const date = new Date(p.deliveryDate);
        const monthIndex = date.getMonth(); // 0-11
        const key = monthNames[monthIndex];
        
        if (!monthlyBirths[key]) monthlyBirths[key] = { name: key, normal: 0, cesarea: 0, total: 0 };
        
        if (p.deliveryType === 'Normal') monthlyBirths[key].normal++;
        if (p.deliveryType === 'Cesarea') monthlyBirths[key].cesarea++;
        monthlyBirths[key].total++;
    }

    // Logic for Census (Registrations)
    // Assuming createdAt indicates when they entered the census
    const regDate = new Date(p.createdAt);
    const regMonthIndex = regDate.getMonth();
    const regKey = monthNames[regMonthIndex];
    if (!monthlyCensus[regKey]) monthlyCensus[regKey] = { name: regKey, total: 0 };
    monthlyCensus[regKey].total++;
  });

  // Chart Data Arrays (Sorted by month index)
  const birthsChartData = monthNames.map(m => monthlyBirths[m] || { name: m, normal: 0, cesarea: 0, total: 0 });
  const censusChartData = monthNames.map(m => monthlyCensus[m] || { name: m, total: 0 });

  const totalBirthsAnnual = Object.values(monthlyBirths).reduce((acc, curr) => acc + curr.total, 0);
  const totalCensusAnnual = Object.values(monthlyCensus).reduce((acc, curr) => acc + curr.total, 0);

  // Lists
  const deliveredList = patients
    .filter(p => p.isDelivered)
    .sort((a, b) => new Date(b.deliveryDate || '').getTime() - new Date(a.deliveryDate || '').getTime());

  const pendingList = patients
    .filter(p => !p.isDelivered)
    .sort((a, b) => new Date(a.estimatedDueDate).getTime() - new Date(b.estimatedDueDate).getTime());

  // Stats
  // Count patients who have at least one vaccine (Example logic, can be strict "all vaccines")
  const vaccinatedCount = patients.filter(p => p.vaccineTdpa || p.vaccineInfluenza).length;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
       <header>
        <h2 className="text-2xl font-bold text-gray-800">Reportes Integrales</h2>
        <p className="text-gray-500">Análisis detallado de partos, pendientes y censo anual.</p>
      </header>

      {/* KPI Cards Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm border-l-4 border-l-teal-500">
             <div className="flex justify-between items-start">
                 <div>
                     <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Partos (Año)</p>
                     <p className="text-3xl font-bold text-gray-900 mt-1">{totalBirthsAnnual}</p>
                 </div>
                 <Baby className="w-8 h-8 text-teal-100 bg-teal-600 rounded-lg p-1.5" />
             </div>
          </div>
          
          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm border-l-4 border-l-amber-500">
             <div className="flex justify-between items-start">
                 <div>
                     <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Por Aliviarse</p>
                     <p className="text-3xl font-bold text-gray-900 mt-1">{pendingList.length}</p>
                 </div>
                 <Clock className="w-8 h-8 text-amber-100 bg-amber-600 rounded-lg p-1.5" />
             </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm border-l-4 border-l-blue-500">
             <div className="flex justify-between items-start">
                 <div>
                     <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Total Censo</p>
                     <p className="text-3xl font-bold text-gray-900 mt-1">{totalCensusAnnual}</p>
                 </div>
                 <ClipboardList className="w-8 h-8 text-blue-100 bg-blue-600 rounded-lg p-1.5" />
             </div>
          </div>

           <div className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm border-l-4 border-l-purple-500">
             <div className="flex justify-between items-start">
                 <div>
                     <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">Vacunación (1+)</p>
                     <p className="text-3xl font-bold text-gray-900 mt-1">{patients.length ? Math.round((vaccinatedCount / patients.length) * 100) : 0}%</p>
                 </div>
                 <Syringe className="w-8 h-8 text-purple-100 bg-purple-600 rounded-lg p-1.5" />
             </div>
          </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Births Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Partos Realizados (Mes/Tipo)</h3>
            <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={birthsChartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                        <ReTooltip />
                        <Legend />
                        <Bar dataKey="normal" name="Normal" stackId="a" fill="#14b8a6" radius={[0, 0, 4, 4]} />
                        <Bar dataKey="cesarea" name="Cesárea" stackId="a" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Census Registration Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Dinámica del Censo (Nuevos Registros)</h3>
             <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={censusChartData}>
                        <defs>
                            <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                        <ReTooltip />
                        <Area type="monotone" dataKey="total" name="Embarazadas Registradas" stroke="#3b82f6" fillOpacity={1} fill="url(#colorTotal)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* DETAILED LISTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Delivered List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-teal-50/50 flex justify-between items-center">
                  <h3 className="font-semibold text-teal-900 flex items-center gap-2">
                      <Baby className="w-5 h-5" /> Mujeres que tuvieron parto
                  </h3>
                  <span className="bg-white text-teal-700 text-xs px-2 py-1 rounded font-bold shadow-sm">Total: {deliveredList.length}</span>
              </div>
              <div className="overflow-auto max-h-[400px]">
                  <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 text-gray-500 font-medium sticky top-0">
                          <tr>
                              <th className="px-4 py-3">Nombre</th>
                              <th className="px-4 py-3">Ficha</th>
                              <th className="px-4 py-3">Fecha Parto</th>
                              <th className="px-4 py-3">Tipo</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                          {deliveredList.map(p => (
                              <tr key={p.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 font-medium text-gray-900">{p.firstName} {p.lastName}</td>
                                  <td className="px-4 py-3 text-gray-500 text-xs">{p.ficha}</td>
                                  <td className="px-4 py-3 text-gray-700">{p.deliveryDate}</td>
                                  <td className="px-4 py-3">
                                      <span className={`px-2 py-0.5 rounded text-xs ${p.deliveryType === 'Cesarea' ? 'bg-rose-100 text-rose-700' : 'bg-teal-100 text-teal-700'}`}>
                                          {p.deliveryType}
                                      </span>
                                  </td>
                              </tr>
                          ))}
                          {deliveredList.length === 0 && (
                              <tr><td colSpan={4} className="p-4 text-center text-gray-400">Sin registros de partos aún.</td></tr>
                          )}
                      </tbody>
                  </table>
              </div>
          </div>

          {/* Pending List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-4 border-b border-gray-100 bg-amber-50/50 flex justify-between items-center">
                  <h3 className="font-semibold text-amber-900 flex items-center gap-2">
                      <Clock className="w-5 h-5" /> Faltan por Aliviarse
                  </h3>
                  <span className="bg-white text-amber-700 text-xs px-2 py-1 rounded font-bold shadow-sm">Total: {pendingList.length}</span>
              </div>
              <div className="overflow-auto max-h-[400px]">
                  <table className="w-full text-left text-sm">
                      <thead className="bg-gray-50 text-gray-500 font-medium sticky top-0">
                          <tr>
                              <th className="px-4 py-3">Nombre</th>
                              <th className="px-4 py-3">Ficha</th>
                              <th className="px-4 py-3">F. Probable</th>
                              <th className="px-4 py-3 text-right">Semanas</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                          {pendingList.map(p => (
                              <tr key={p.id} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 font-medium text-gray-900">{p.firstName} {p.lastName}</td>
                                  <td className="px-4 py-3 text-gray-500 text-xs">{p.ficha}</td>
                                  <td className="px-4 py-3 text-gray-700 font-medium">{p.estimatedDueDate}</td>
                                  <td className="px-4 py-3 text-right text-gray-600">{p.weeksPregnant}</td>
                              </tr>
                          ))}
                          {pendingList.length === 0 && (
                              <tr><td colSpan={4} className="p-4 text-center text-gray-400">No hay pacientes pendientes.</td></tr>
                          )}
                      </tbody>
                  </table>
              </div>
          </div>

      </div>
    </div>
  );
};