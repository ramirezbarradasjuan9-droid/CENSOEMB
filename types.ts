import React from 'react';

export enum RiskLevel {
  LOW = 'Bajo',
  MEDIUM = 'Medio',
  HIGH = 'Alto',
  CRITICAL = 'Crítico'
}

export type DeliveryType = 'Normal' | 'Cesarea' | 'Ninguno';

export interface Patient {
  id: string;
  ficha: string; // Unique Medical ID
  
  // Datos Personales
  firstName: string;
  lastName: string;
  age: number;
  phone: string;
  address: string;
  municipality?: string;
  occupation?: string;
  maritalStatus?: string;
  
  // Datos Obstétricos Actuales
  lastPeriodDate: string; // FUR
  estimatedDueDate: string; // FPP
  weeksPregnant: number;
  riskLevel: RiskLevel;
  medicalHistory: string; // Antecedentes Patológicos

  // Historia Obstétrica (GPCA)
  gestas: number;
  partos: number;
  cesareas: number;
  abortos: number;

  // Control de Laboratorios (Se llenan conforme avanza)
  bloodType?: string; // Grupo y Rh
  labsGlucose?: string; // Fecha o Resultado
  labsVDRL?: string;
  labsHIV?: string;
  labsEGO?: string; // Examen General Orina

  // Vacunación
  vaccineTdpa: boolean;
  vaccineInfluenza: boolean;
  vaccineCovid: boolean;

  // Pláticas / Educación
  talkLactation: boolean; // Lactancia Materna
  talkAlarmSigns: boolean; // Signos de Alarma
  talkFamilyPlanning: boolean; // Planificación Familiar

  // Resolución del Embarazo
  isDelivered: boolean; 
  deliveryDate?: string; 
  deliveryType: DeliveryType;
  newbornWeight?: string; // Peso RN
  newbornGender?: 'M' | 'F';

  createdAt: string;
}

export interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: string;
  color?: string;
}