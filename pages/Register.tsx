import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, X, Activity, TestTube2, Baby, BookOpen, Syringe, Calendar } from 'lucide-react';
import { PatientService, calculateWeeks } from '../services/patientService';
import { RiskLevel, Patient } from '../types';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Initial state covers all fields required by the census
  const [formData, setFormData] = useState<Partial<Patient>>({
    ficha: '',
    firstName: '',
    lastName: '',
    age: undefined,
    phone: '',
    address: '',
    municipality: '',
    occupation: '',
    maritalStatus: '',
    
    lastPeriodDate: '',
    estimatedDueDate: '',
    weeksPregnant: 0,
    riskLevel: RiskLevel.LOW,
    medicalHistory: '',
    
    // GPCA
    gestas: 0,
    partos: 0,
    cesareas: 0,
    abortos: 0,

    // Labs
    bloodType: '',
    labsGlucose: '',
    labsVDRL: '',
    labsHIV: '',
    labsEGO: '',

    // Vaccines
    vaccineTdpa: false,
    vaccineInfluenza: false,
    vaccineCovid: false,

    // Talks
    talkLactation: false,
    talkAlarmSigns: false,
    talkFamilyPlanning: false,

    // Delivery (Initially empty/false)
    isDelivered: false,
    deliveryType: 'Ninguno',
    deliveryDate: '',
    newbornWeight: '',
    newbornGender: undefined
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
        const checked = (e.target as HTMLInputElement).checked;
        setFormData(prev => ({ ...prev, [name]: checked }));
        return;
    }
    // Handle numeric fields
    if (['age', 'gestas', 'partos', 'cesareas', 'abortos'].includes(name)) {
         setFormData(prev => ({ ...prev, [name]: value ? parseInt(value) : 0 }));
         return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Auto calculate due date if FUR changes
    if (name === 'lastPeriodDate' && value) {
        const fur = new Date(value);
        const fpp = new Date(fur);
        fpp.setDate(fur.getDate() + 280); // approx 40 weeks
        setFormData(prev => ({
            ...prev,
            lastPeriodDate: value,
            estimatedDueDate: fpp.toISOString().split('T')[0]
        }));
    } else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await PatientService.create({
        ...(formData as Patient), // Force cast as we initialize with Partial but validate via required inputs
        weeksPregnant: calculateWeeks(formData.lastPeriodDate || '')
      });
      navigate('/list');
    } catch (error) {
      console.error(error);
      alert('Error al guardar el registro');
    } finally {
      setLoading(false);
    }
  };

  // Styles for dark mode form elements
  const inputClassName = "w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition text-sm";
  const labelClassName = "block text-xs font-semibold text-gray-400 mb-1 uppercase tracking-wide";
  const sectionHeaderClass = "text-primary-400 font-bold text-sm uppercase tracking-wider flex items-center gap-2 mb-4 border-b border-gray-800 pb-2 mt-2";
  const checkboxContainerClass = "flex items-center gap-3 p-3 bg-gray-800 rounded-lg border border-gray-700 hover:bg-gray-750 transition cursor-pointer";

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <header className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Cédula de Registro del Censo</h2>
        <p className="text-gray-500">Formulario integral de control prenatal. Llene los campos disponibles; podrá actualizar el seguimiento posteriormente.</p>
      </header>

      <form onSubmit={handleSubmit} className="bg-gray-900 rounded-xl shadow-xl border border-gray-800 overflow-hidden text-gray-200">
        <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* COLUMNA IZQUIERDA */}
          <div className="space-y-6">
              
              {/* DATOS GENERALES */}
              <div>
                <h3 className={sectionHeaderClass}><Activity className="w-4 h-4" /> Datos de Identificación</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelClassName}>No. Ficha / Expediente *</label>
                        <input required name="ficha" value={formData.ficha} onChange={handleChange} placeholder="EJ: EMB-2024-XXX" className={inputClassName} />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelClassName}>Edad *</label>
                        <input required type="number" name="age" value={formData.age || ''} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelClassName}>Nombre(s) *</label>
                        <input required name="firstName" value={formData.firstName} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                        <label className={labelClassName}>Apellidos *</label>
                        <input required name="lastName" value={formData.lastName} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                         <label className={labelClassName}>Teléfono</label>
                         <input name="phone" value={formData.phone} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div className="col-span-2 md:col-span-1">
                         <label className={labelClassName}>Ocupación</label>
                         <input name="occupation" value={formData.occupation} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div className="col-span-2">
                         <label className={labelClassName}>Dirección Completa</label>
                         <input name="address" value={formData.address} onChange={handleChange} className={inputClassName} />
                    </div>
                </div>
              </div>

              {/* ANTECEDENTES OBSTETRICOS */}
              <div>
                <h3 className={sectionHeaderClass}><Baby className="w-4 h-4" /> Historia Obstétrica (G P C A)</h3>
                <div className="grid grid-cols-4 gap-3 bg-gray-800/50 p-4 rounded-lg border border-gray-800">
                    <div>
                        <label className={labelClassName}>Gestas</label>
                        <input type="number" name="gestas" value={formData.gestas} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div>
                        <label className={labelClassName}>Partos</label>
                        <input type="number" name="partos" value={formData.partos} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div>
                        <label className={labelClassName}>Cesáreas</label>
                        <input type="number" name="cesareas" value={formData.cesareas} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div>
                        <label className={labelClassName}>Abortos</label>
                        <input type="number" name="abortos" value={formData.abortos} onChange={handleChange} className={inputClassName} />
                    </div>
                </div>
              </div>

              {/* EMBARAZO ACTUAL */}
              <div>
                <h3 className={sectionHeaderClass}><Calendar className="w-4 h-4" /> Embarazo Actual</h3>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className={labelClassName}>F.U.R (Última Regla) *</label>
                        <input required type="date" name="lastPeriodDate" value={formData.lastPeriodDate} onChange={handleDateChange} className={`${inputClassName} [color-scheme:dark]`} />
                    </div>
                    <div>
                        <label className={labelClassName}>F.P.P (Probable Parto) *</label>
                        <input required type="date" name="estimatedDueDate" value={formData.estimatedDueDate} onChange={handleDateChange} className={`${inputClassName} [color-scheme:dark]`} />
                    </div>
                    <div className="col-span-2">
                        <label className={labelClassName}>Clasificación de Riesgo *</label>
                        <select name="riskLevel" value={formData.riskLevel} onChange={handleChange} className={inputClassName}>
                        {Object.values(RiskLevel).map(level => (
                            <option key={level} value={level} className="bg-gray-800 text-white">{level}</option>
                        ))}
                        </select>
                    </div>
                    <div className="col-span-2">
                        <label className={labelClassName}>Notas / Factores de Riesgo</label>
                        <textarea name="medicalHistory" value={formData.medicalHistory} onChange={handleChange} rows={3} className={inputClassName} placeholder="Detalles médicos..." />
                    </div>
                </div>
              </div>

          </div>

          {/* COLUMNA DERECHA - SEGUIMIENTO */}
          <div className="space-y-6">

             {/* LABORATORIOS */}
             <div>
                <h3 className={sectionHeaderClass}><TestTube2 className="w-4 h-4" /> Control de Laboratorio</h3>
                <div className="grid grid-cols-2 gap-4 bg-gray-800/30 p-4 rounded-lg">
                    <div>
                        <label className={labelClassName}>Grupo y RH</label>
                        <input name="bloodType" value={formData.bloodType} onChange={handleChange} placeholder="Ej. O+" className={inputClassName} />
                    </div>
                    <div>
                        <label className={labelClassName}>Glucosa (Fecha/Res)</label>
                        <input name="labsGlucose" value={formData.labsGlucose} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div>
                        <label className={labelClassName}>VDRL (Fecha/Res)</label>
                        <input name="labsVDRL" value={formData.labsVDRL} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div>
                        <label className={labelClassName}>VIH (Fecha/Res)</label>
                        <input name="labsHIV" value={formData.labsHIV} onChange={handleChange} className={inputClassName} />
                    </div>
                    <div className="col-span-2">
                        <label className={labelClassName}>Examen Gral. Orina (EGO)</label>
                        <input name="labsEGO" value={formData.labsEGO} onChange={handleChange} className={inputClassName} placeholder="Estado de último EGO" />
                    </div>
                </div>
             </div>

             {/* VACUNACION Y PLATICAS */}
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                 <div>
                    <h3 className={sectionHeaderClass}><Syringe className="w-4 h-4" /> Vacunación</h3>
                    <div className="space-y-2">
                        <label className={checkboxContainerClass}>
                            <input type="checkbox" name="vaccineTdpa" checked={formData.vaccineTdpa} onChange={handleChange} className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-600 focus:ring-primary-500" />
                            <span className="text-sm text-gray-300">Tdpa (Tétanos)</span>
                        </label>
                        <label className={checkboxContainerClass}>
                            <input type="checkbox" name="vaccineInfluenza" checked={formData.vaccineInfluenza} onChange={handleChange} className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-600 focus:ring-primary-500" />
                            <span className="text-sm text-gray-300">Influenza</span>
                        </label>
                        <label className={checkboxContainerClass}>
                            <input type="checkbox" name="vaccineCovid" checked={formData.vaccineCovid} onChange={handleChange} className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-600 focus:ring-primary-500" />
                            <span className="text-sm text-gray-300">COVID-19</span>
                        </label>
                    </div>
                 </div>

                 <div>
                    <h3 className={sectionHeaderClass}><BookOpen className="w-4 h-4" /> Pláticas / Edu.</h3>
                    <div className="space-y-2">
                        <label className={checkboxContainerClass}>
                            <input type="checkbox" name="talkLactation" checked={formData.talkLactation} onChange={handleChange} className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-600 focus:ring-primary-500" />
                            <span className="text-sm text-gray-300">Lactancia</span>
                        </label>
                        <label className={checkboxContainerClass}>
                            <input type="checkbox" name="talkAlarmSigns" checked={formData.talkAlarmSigns} onChange={handleChange} className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-600 focus:ring-primary-500" />
                            <span className="text-sm text-gray-300">Signos Alarma</span>
                        </label>
                         <label className={checkboxContainerClass}>
                            <input type="checkbox" name="talkFamilyPlanning" checked={formData.talkFamilyPlanning} onChange={handleChange} className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-600 focus:ring-primary-500" />
                            <span className="text-sm text-gray-300">Planificación</span>
                        </label>
                    </div>
                 </div>
             </div>

             {/* RESOLUCION */}
             <div className="opacity-80 hover:opacity-100 transition-opacity">
                 <h3 className={sectionHeaderClass}>Resolución del Embarazo (Llenar al final)</h3>
                 <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 grid grid-cols-2 gap-4">
                     <div>
                        <label className={labelClassName}>Fecha Parto</label>
                        <input type="date" name="deliveryDate" value={formData.deliveryDate} onChange={handleChange} className={`${inputClassName} [color-scheme:dark]`} />
                     </div>
                     <div>
                        <label className={labelClassName}>Tipo</label>
                        <select name="deliveryType" value={formData.deliveryType} onChange={handleChange} className={inputClassName}>
                            <option value="Ninguno" className="bg-gray-800">Pendiente</option>
                            <option value="Normal" className="bg-gray-800">Parto Normal</option>
                            <option value="Cesarea" className="bg-gray-800">Cesárea</option>
                        </select>
                     </div>
                     <div>
                         <label className={checkboxContainerClass}>
                            <input type="checkbox" name="isDelivered" checked={formData.isDelivered} onChange={handleChange} className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-primary-600 focus:ring-primary-500" />
                            <span className="text-sm text-gray-300">Ya nació</span>
                        </label>
                     </div>
                 </div>
             </div>

          </div>
        </div>

        <div className="bg-gray-900 p-6 flex justify-end gap-3 border-t border-gray-800">
          <button type="button" onClick={() => navigate('/list')} className="px-6 py-2 border border-gray-600 rounded-lg text-gray-300 font-medium hover:bg-gray-800 transition flex items-center gap-2">
            <X className="w-4 h-4" /> Cancelar
          </button>
          <button type="submit" disabled={loading} className="px-6 py-2 bg-primary-600 rounded-lg text-white font-medium hover:bg-primary-700 transition flex items-center gap-2 shadow-sm disabled:opacity-50 border border-transparent">
            {loading ? 'Guardando...' : <><Save className="w-4 h-4" /> Guardar Registro</>}
          </button>
        </div>
      </form>
    </div>
  );
};