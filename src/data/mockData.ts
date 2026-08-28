import type { Truck, Driver, Trip, Expense } from '../types';

// ─── Trucks ────────────────────────────────────────────────────────────────────
export const mockTrucks: Truck[] = [
  { id: 't1', truckNumber: 'KA-01-AB-1234', model: 'Tata Signa 4825.S',   type: '12 Wheeler', fuelType: 'Diesel', driverId: 'd1', currentOdometer: 126260, status: 'Active',      notes: 'Primary long-haul truck' },
  { id: 't2', truckNumber: 'KA-02-CD-5678', model: 'Ashok Leyland 3518',  type: '10 Wheeler', fuelType: 'Diesel', driverId: 'd2', currentOdometer: 98540,  status: 'Active',      notes: '' },
  { id: 't3', truckNumber: 'MH-12-EF-9012', model: 'Eicher Pro 6025',     type: '6 Wheeler',  fuelType: 'Diesel', driverId: 'd3', currentOdometer: 54300,  status: 'Active',      notes: '' },
  { id: 't4', truckNumber: 'MH-14-GH-3456', model: 'Tata Prima 4938.S',   type: '14 Wheeler', fuelType: 'Diesel', driverId: 'd4', currentOdometer: 213100, status: 'Active',      notes: 'Heavy payload specialist' },
  { id: 't5', truckNumber: 'KA-04-IJ-7890', model: 'BharatBenz 3523R',    type: '10 Wheeler', fuelType: 'Diesel', driverId: 'd5', currentOdometer: 87650,  status: 'Active',      notes: '' },
  { id: 't6', truckNumber: 'TN-07-KL-2345', model: 'Mahindra Blazo X 35', type: '10 Wheeler', fuelType: 'Diesel', driverId: 'd6', currentOdometer: 64200,  status: 'Active',      notes: '' },
  { id: 't7', truckNumber: 'AP-09-MN-6789', model: 'Tata Signa 3518.TK',  type: '10 Wheeler', fuelType: 'Diesel', driverId: 'd7', currentOdometer: 112400, status: 'Active',      notes: '' },
  { id: 't8', truckNumber: 'KA-05-OP-1122', model: 'Ashok Leyland AVTR',  type: '12 Wheeler', fuelType: 'Diesel', driverId: 'd8', currentOdometer: 75800,  status: 'Maintenance', notes: 'Scheduled engine service' },
  { id: 't9', truckNumber: 'MH-04-QR-3344', model: 'Eicher Pro 8049',     type: '14 Wheeler', fuelType: 'Diesel', driverId: 'd9', currentOdometer: 190500, status: 'Active',      notes: '' },
  { id: 't10',truckNumber: 'GJ-01-ST-5566', model: 'BharatBenz 4028T',    type: '12 Wheeler', fuelType: 'Diesel', driverId: 'd10',currentOdometer: 148200, status: 'Active',      notes: '' },
  { id: 't11',truckNumber: 'KA-03-UV-7788', model: 'Tata Signa 5530.S',   type: '16 Wheeler', fuelType: 'Diesel', driverId: 'd1', currentOdometer: 232000, status: 'Active',      notes: '' },
  { id: 't12',truckNumber: 'RJ-14-WX-9900', model: 'Volvo FH 460',        type: '18 Wheeler', fuelType: 'Diesel', driverId: 'd2', currentOdometer: 89000,  status: 'Active',      notes: 'Premium heavy haul' },
];

// ─── Drivers ──────────────────────────────────────────────────────────────────
export const mockDrivers: Driver[] = [
  { id: 'd1',  name: 'Ravi Kumar',     phone: '9876543210', truckId: 't1',  salary: 28000, allowance: 600, status: 'Active' },
  { id: 'd2',  name: 'Imran Khan',     phone: '8765432109', truckId: 't2',  salary: 26000, allowance: 550, status: 'Active' },
  { id: 'd3',  name: 'Suresh Patil',   phone: '7654321098', truckId: 't3',  salary: 22000, allowance: 450, status: 'Active' },
  { id: 'd4',  name: 'Amit Singh',     phone: '6543210987', truckId: 't4',  salary: 30000, allowance: 700, status: 'Active' },
  { id: 'd5',  name: 'Manish Reddy',   phone: '9988776655', truckId: 't5',  salary: 25000, allowance: 500, status: 'Active' },
  { id: 'd6',  name: 'Vijay Sharma',   phone: '9871234560', truckId: 't6',  salary: 24000, allowance: 500, status: 'Active' },
  { id: 'd7',  name: 'Deepak Nair',    phone: '8712345609', truckId: 't7',  salary: 27000, allowance: 600, status: 'Active' },
  { id: 'd8',  name: 'Rajesh Yadav',   phone: '7123456098', truckId: 't8',  salary: 23000, allowance: 450, status: 'Active' },
  { id: 'd9',  name: 'Sanjay Mehta',   phone: '9012345678', truckId: 't9',  salary: 29000, allowance: 650, status: 'Active' },
  { id: 'd10', name: 'Pradeep Rao',    phone: '8901234567', truckId: 't10', salary: 26000, allowance: 550, status: 'Active' },
];

const routes = [
  { from: 'Bangalore', to: 'Hyderabad' },
  { from: 'Mumbai',    to: 'Pune' },
  { from: 'Chennai',   to: 'Coimbatore' },
  { from: 'Hyderabad', to: 'Vijayawada' },
  { from: 'Bangalore', to: 'Chennai' },
  { from: 'Pune',      to: 'Nagpur' },
  { from: 'Mumbai',    to: 'Surat' },
  { from: 'Delhi',     to: 'Jaipur' },
  { from: 'Bangalore', to: 'Mangalore' },
  { from: 'Hyderabad', to: 'Bangalore' },
];

// Seed random for consistent data
const seededRand = (seed: number) => {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
};

function makeDate(daysAgo: number): string {
  const d = new Date('2026-08-27');
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

// Build 55 trips across all trucks, mostly within Aug 2026
export const mockTrips: Trip[] = Array.from({ length: 55 }, (_, i) => {
  const r = seededRand;
  const truckIdx = i % mockTrucks.length;
  const truck = mockTrucks[truckIdx];
  const driver = mockDrivers.find(d => d.truckId === truck.id) || mockDrivers[0];
  const route = routes[i % routes.length];

  // spread across last 27 days (Aug 2026) + a few older
  const daysAgo = i < 45 ? Math.floor(r(i * 7) * 27) : 30 + Math.floor(r(i) * 30);
  const date = makeDate(daysAgo);

  const totalKm = Math.floor(r(i * 3) * 550) + 220;
  const startingKm = truck.currentOdometer - (55 - i) * 400 + Math.floor(r(i) * 100);
  const endingKm = startingKm + totalKm;
  const fuelLitres = Math.floor(totalKm / (3.8 + r(i * 5)));
  const fuelRate = 91 + Math.floor(r(i * 2) * 5);
  const fuelAmount = fuelLitres * fuelRate;
  const driverPayment = 1500 + Math.floor(r(i * 11) * 1000);
  const driverAdvance = 500;
  const driverAllowance = 300 + Math.floor(r(i * 13) * 400);
  const toll = 600 + Math.floor(r(i * 17) * 1400);
  const food = 300 + Math.floor(r(i * 19) * 300);
  const parking = 50 + Math.floor(r(i * 23) * 150);
  const maintenance = i % 8 === 0 ? 3000 + Math.floor(r(i) * 5000) : 0;
  const otherExpense = 100 + Math.floor(r(i * 29) * 400);
  const totalExpense = fuelAmount + driverPayment + driverAllowance + toll + food + parking + maintenance + otherExpense;

  return {
    id: `trip-${i + 1}`,
    date,
    truckId: truck.id,
    driverId: driver.id,
    fromLocation: route.from,
    destination: route.to,
    startingKm,
    endingKm,
    totalKm,
    fuelType: 'Diesel',
    fuelLitres,
    fuelRate,
    fuelAmount,
    driverPayment,
    driverAdvance,
    driverAllowance,
    toll,
    food,
    parking,
    maintenance,
    otherExpense,
    totalExpense,
    notes: i % 5 === 0 ? 'Delivery completed successfully.' : '',
  };
});

// Build standalone expenses (maintenance, insurance, etc.)
export const mockExpenses: Expense[] = [
  { id: 'ex-1',  date: '2026-08-05', truckId: 't8', category: 'Maintenance', description: 'Engine oil change & filter replacement', amount: 8500,  notes: '' },
  { id: 'ex-2',  date: '2026-08-07', truckId: 't3', category: 'Repair',      description: 'Tyre replacement - rear axle (2 tyres)',  amount: 22000, notes: '' },
  { id: 'ex-3',  date: '2026-08-10', truckId: 't1', category: 'Toll',        description: 'Monthly toll recharge - FASTag',          amount: 12000, notes: '' },
  { id: 'ex-4',  date: '2026-08-12', truckId: 't6', category: 'Insurance',   description: 'Annual insurance premium installment',    amount: 15000, notes: '' },
  { id: 'ex-5',  date: '2026-08-14', truckId: 't4', category: 'Repair',      description: 'Brake pad replacement',                   amount: 6500,  notes: '' },
  { id: 'ex-6',  date: '2026-08-18', truckId: 't2', category: 'Maintenance', description: 'Wheel alignment & balancing',             amount: 3200,  notes: '' },
  { id: 'ex-7',  date: '2026-08-20', truckId: 't9', category: 'Fuel',        description: 'Extra diesel top-up at depot',            amount: 9200,  notes: '' },
  { id: 'ex-8',  date: '2026-08-22', truckId: 't5', category: 'Other',       description: 'Loading charges at Hubli depot',          amount: 1800,  notes: '' },
  { id: 'ex-9',  date: '2026-08-24', truckId: 't7', category: 'Repair',      description: 'Electrical wiring repair',                amount: 4500,  notes: '' },
  { id: 'ex-10', date: '2026-08-25', truckId: 't10',category: 'Maintenance', description: 'Air filter & fuel filter service',        amount: 2800,  notes: '' },
];
