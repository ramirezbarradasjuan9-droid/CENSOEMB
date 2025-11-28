import { Patient, RiskLevel } from '../types';

const STORAGE_KEY = 'censo_embarazadas_db_v3';

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to calculate weeks based on date
export const calculateWeeks = (dateString: string): number => {
  if (!dateString) return 0;
  const lastPeriod = new Date(dateString);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - lastPeriod.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  return Math.floor(diffDays / 7);
};

// Seed data with varied info for reports
const seedData = (): Patient[] => [
  {
    id: '1',
    ficha: 'EMB-2024-001',
    firstName: 'Maria',
    lastName: 'Gonzalez Perez',
    age: 28,
    phone: '555-0123',
    address: 'Av. Reforma 123, Centro',
    municipality: 'Centro',
    occupation: 'Hogar',
    lastPeriodDate: '2023-11-15',
    estimatedDueDate: '2024-08-22',
    weeksPregnant: 24,
    riskLevel: RiskLevel.LOW,
    medicalHistory: 'Sin antecedentes relevantes.',
    gestas: 2,
    partos: 1,
    cesareas: 0,
    abortos: 0,
    bloodType: 'O+',
    vaccineTdpa: true,
    vaccineInfluenza: true,
    vaccineCovid: false,
    talkLactation: true,
    talkAlarmSigns: true,
    talkFamilyPlanning: false,
    createdAt: new Date().toISOString(),
    isDelivered: false,
    deliveryType: 'Ninguno'
  },
  {
    id: '2',
    ficha: 'EMB-2024-045',
    firstName: 'Lucia',
    lastName: 'Mendez Ramos',
    age: 35,
    phone: '555-9876',
    address: 'Calle 5 de Mayo #45',
    municipality: 'Norte',
    lastPeriodDate: '2024-01-10',
    estimatedDueDate: '2024-10-17',
    weeksPregnant: 16,
    riskLevel: RiskLevel.HIGH,
    medicalHistory: 'Hipertensión gestacional previa.',
    gestas: 3,
    partos: 1,
    cesareas: 1,
    abortos: 0,
    vaccineTdpa: false,
    vaccineInfluenza: true,
    vaccineCovid: true,
    talkLactation: false,
    talkAlarmSigns: true,
    talkFamilyPlanning: false,
    createdAt: new Date().toISOString(),
    isDelivered: false,
    deliveryType: 'Ninguno'
  },
  // Datos históricos de partos para las gráficas
  {
    id: '4',
    ficha: 'EMB-2024-010',
    firstName: 'Ana',
    lastName: 'Ruiz',
    age: 24,
    phone: '555-1111',
    address: 'Centro',
    lastPeriodDate: '2023-04-01',
    estimatedDueDate: '2024-01-15',
    weeksPregnant: 40,
    riskLevel: RiskLevel.LOW,
    medicalHistory: '',
    gestas: 1,
    partos: 0,
    cesareas: 0,
    abortos: 0,
    vaccineTdpa: true,
    vaccineInfluenza: true,
    vaccineCovid: true,
    talkLactation: true,
    talkAlarmSigns: true,
    talkFamilyPlanning: true,
    createdAt: '2023-05-01',
    isDelivered: true,
    deliveryDate: '2024-01-14',
    deliveryType: 'Normal',
    newbornWeight: '3200g',
    newbornGender: 'F'
  },
  {
    id: '5',
    ficha: 'EMB-2024-012',
    firstName: 'Sofia',
    lastName: 'Vergara',
    age: 30,
    phone: '555-2222',
    address: 'Norte',
    lastPeriodDate: '2023-04-10',
    estimatedDueDate: '2024-01-20',
    weeksPregnant: 40,
    riskLevel: RiskLevel.HIGH,
    medicalHistory: '',
    gestas: 2,
    partos: 1,
    cesareas: 0,
    abortos: 0,
    vaccineTdpa: true,
    vaccineInfluenza: true,
    vaccineCovid: true,
    talkLactation: true,
    talkAlarmSigns: true,
    talkFamilyPlanning: true,
    createdAt: '2023-05-10',
    isDelivered: true,
    deliveryDate: '2024-01-18',
    deliveryType: 'Cesarea',
    newbornWeight: '3500g',
    newbornGender: 'M'
  },
  // Próxima a dar a luz
  {
    id: '8',
    ficha: 'EMB-2024-099',
    firstName: 'Elena',
    lastName: 'Gomez',
    age: 26,
    phone: '555-5555',
    address: 'Oeste',
    lastPeriodDate: '2023-08-15',
    estimatedDueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], // En 2 días
    weeksPregnant: 39,
    riskLevel: RiskLevel.HIGH,
    medicalHistory: 'Preeclampsia leve',
    gestas: 1,
    partos: 0,
    cesareas: 0,
    abortos: 0,
    vaccineTdpa: true,
    vaccineInfluenza: false,
    vaccineCovid: false,
    talkLactation: true,
    talkAlarmSigns: true,
    talkFamilyPlanning: false,
    createdAt: '2023-09-01',
    isDelivered: false,
    deliveryType: 'Ninguno'
  }
];

export const PatientService = {
  getAll: async (): Promise<Patient[]> => {
    await delay(300); // Simulate network
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      const initial = seedData();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(data);
  },

  getById: async (id: string): Promise<Patient | undefined> => {
    await delay(200);
    const patients = await PatientService.getAll();
    return patients.find(p => p.id === id);
  },

  create: async (patient: Omit<Patient, 'id' | 'createdAt'>): Promise<Patient> => {
    await delay(500);
    const patients = await PatientService.getAll();
    const newPatient: Patient = {
      ...patient,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    patients.push(newPatient);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    return newPatient;
  },

  update: async (id: string, updates: Partial<Patient>): Promise<Patient> => {
    await delay(400);
    const patients = await PatientService.getAll();
    const index = patients.findIndex(p => p.id === id);
    if (index === -1) throw new Error('Paciente no encontrado');
    
    const updatedPatient = { ...patients[index], ...updates };
    patients[index] = updatedPatient;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    return updatedPatient;
  },

  delete: async (id: string): Promise<void> => {
    await delay(300);
    let patients = await PatientService.getAll();
    patients = patients.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
  }
};