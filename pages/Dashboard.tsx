import React, { useEffect, useState } from 'react';
import { Users, AlertTriangle, Calendar, Activity } from 'lucide-react';
import { PatientService } from '../services/patientService';
import { Patient, RiskLevel } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    total: 0,
    highRisk: 0,
    upcomingDue: 0,
    avgAge: 0
  });
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const patients = await PatientService.getAll();
        
        const highRiskCount = patients.filter(p => p.riskLevel === RiskLevel.HIGH || p.riskLevel === RiskLevel.CRITICAL).length;
        const totalAge = patients.reduce((acc, curr) => acc + curr.age, 0);
        
        // Count patients due in next 30 days
        const today = new Date();
        const thirtyDaysFromNow = new Date();
        thirtyDaysFromNow.setDate(today.getDate() + 30);
        
        const upcoming = patients.filter(p => {
          const due = new Date(p.estimatedDueDate);
          return due >= today && due <= thirtyDaysFromNow;
        }).length;

        setStats({
          total: patients.length,
          highRisk: highRiskCount,
          upcomingDue: upcoming,
          avgAge: patients.length ? Math.round(totalAge / patients.length) : 0
        });

        // Prepare chart data
        const risks = { [RiskLevel.LOW]: 0, [RiskLevel.MEDIUM]: 0, [RiskLevel.HIGH]: 0, [RiskLevel.CRITICAL]: 0 };
        patients.forEach(p => {
          if (risks[p.riskLevel] !== undefined) risks[p.riskLevel]++;
        });

        setChartData([
          { name: 'Bajo', value: risks[RiskLevel.LOW], color: '#14b8a6' },
          { name: 'Medio', value: risks[RiskLevel.MEDIUM], color: '#f59e0b' },
          { name: 'Alto', value: risks[RiskLevel.HIGH], color: '#f43f5e' },
          { name: 'Crítico', value: risks[RiskLevel.CRITICAL], color: '#881337' },
        ]);

      } catch (error) {
        console.error("Error loading dashboard", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex h-full items-center justify-center p-12 text-gray-400">Cargando métricas...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <header>
        <h2 className="text-2xl font-bold text-gray-800">Panel General</h2>
        <p className="text-gray-500">Resumen del censo actual y alertas prioritarias.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 rounded-full bg-blue-50 text-blue-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Total Pacientes</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 rounded-full bg-rose-50 text-rose-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Alto Riesgo</p>
            <p className="text-2xl font-bold text-gray-900">{stats.highRisk}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 rounded-full bg-purple-50 text-purple-600">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Partos este mes</p>
            <p className="text-2xl font-bold text-gray-900">{stats.upcomingDue}</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
          <div className="p-3 rounded-full bg-amber-50 text-amber-600">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500">Edad Promedio</p>
            <p className="text-2xl font-bold text-gray-900">{stats.avgAge} años</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">Acciones Rápidas</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
             <div className="p-4 border border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-center hover:bg-gray-50 transition cursor-pointer">
                <span className="text-primary-600 font-medium">+ Nuevo Ingreso</span>
                <span className="text-xs text-gray-500 mt-1">Registrar nueva embarazada al censo</span>
             </div>
             <div className="p-4 border border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center text-center hover:bg-gray-50 transition cursor-pointer">
                <span className="text-gray-700 font-medium">Exportar Reporte</span>
                <span className="text-xs text-gray-500 mt-1">Descargar CSV mensual</span>
             </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="font-semibold text-gray-800 mb-4">Distribución de Riesgo</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
