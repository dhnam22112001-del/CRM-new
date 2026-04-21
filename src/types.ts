export interface Customer {
  id: string;
  full_name: string;
  phone: string;
  email?: string;
  age?: number;
  gender?: string;
  status: 'new' | 'contacted' | 'converted' | 'lost';
  note?: string;
  interactions?: Interaction[];
  createdAt: string;
  updatedAt: string;
}

export interface Interaction {
  id: string;
  type: string;
  content: string;
  customerId: string;
  createdAt: string;
}

export interface DashboardStats {
  total: number;
  new: number;
  contacted: number;
  converted: number;
  lost: number;
}
