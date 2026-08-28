export interface Truck {
  id: string;
  truckNumber: string;
  model: string;
  type: string;
  fuelType: string;
  driverId: string;
  currentOdometer: number;
  status: 'Active' | 'Maintenance' | 'Inactive';
  totalTrips?: number;
  totalKm?: number;
  totalFuel?: number;
  totalExpenses?: number;
  notes?: string;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  truckId: string;
  salary: number;
  allowance: number;
  status: 'Active' | 'Inactive';
  totalTrips?: number;
  totalKm?: number;
  totalPayment?: number;
}

export interface Trip {
  id: string;
  date: string;
  truckId: string;
  driverId: string;
  fromLocation: string;
  destination: string;
  startingKm: number;
  endingKm: number;
  totalKm: number;
  fuelType: string;
  fuelLitres: number;
  fuelRate: number;
  fuelAmount: number;
  driverPayment: number;
  driverAdvance: number;
  driverAllowance: number;
  toll: number;
  food: number;
  parking: number;
  maintenance: number;
  otherExpense: number;
  totalExpense: number;
  notes?: string;
}

export interface Expense {
  id: string;
  date: string;
  truckId: string;
  category: string;
  description: string;
  amount: number;
  notes?: string;
}
