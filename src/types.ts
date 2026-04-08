export type Language = 'ar' | 'fr';

export interface User {
  username: string;
  role: 'admin' | 'user';
  name: string;
}

export interface FileData {
  name: string;
  type: string;
  data: string; // base64
}

export interface TrainingRecord {
  id: string;
  wilaya: string;
  moughataa: string;
  fullName: string;
  phone: string;
  educationLevel: string;
  certificate: string;
  field: string;
  yearsOfService: number;
  lat: number;
  lng: number;
  files: FileData[];
  q1: string;
  q2_1: string;
  q2_2: string;
  q3_1: string;
  q3_2: string;
  q4_1: string;
  q4_2: string;
  q4_3: string;
  q5_1: string;
  q5_2: string;
  q6_1: string;
  q6_2: string;
  q6_3: string;
  q7_1: string;
  q7_2: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  grades?: {
    q1: number;
    q2: number;
    q3: number;
    q4: number;
    q5: number;
    q6: number;
    q7: number;
    total: number;
    gradedAt: string;
    gradedBy: string;
  };
}

export interface CertificateConfig {
  signatoryName: string;
  signatoryTitle: string;
}

export type TabType = 'form' | 'list' | 'reports' | 'stats' | 'certificates' | 'settings';
