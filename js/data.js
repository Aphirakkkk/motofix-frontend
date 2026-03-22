// ─── MOCK DATA (replace with API calls later) ───

const JOBS = [
  { id: 'J-0041', customer: 'สมชาย ใจดี', phone: '081-234-5678', plate: 'กทบ 1234', model: 'Honda Wave 125i', detail: 'เปลี่ยนโซ่ + น้ำมันเครื่อง', status: 'progress', price: 850, date: '2025-03-22' },
  { id: 'J-0040', customer: 'มานี รักดี', phone: '089-876-5432', plate: 'นศ 5678', model: 'Yamaha NMAX', detail: 'ตรวจเช็กเครื่องยนต์ ระบบไฟ', status: 'waiting', price: 500, date: '2025-03-22' },
  { id: 'J-0039', customer: 'วิชัย แข็งแรง', phone: '087-111-2222', plate: 'สข 9012', model: 'Honda PCX', detail: 'เปลี่ยนยางหน้า-หลัง Michelin', status: 'done', price: 1200, date: '2025-03-21' },
  { id: 'J-0038', customer: 'นิดา สดใส', phone: '086-333-4444', plate: 'ชม 3456', model: 'Suzuki Smash', detail: 'ซ่อมไฟหน้า + เปลี่ยนแบต', status: 'done', price: 680, date: '2025-03-21' },
  { id: 'J-0037', customer: 'ประยุทธ มั่นคง', phone: '085-555-6666', plate: 'ภก 7890', model: 'Kawasaki Z250', detail: 'เซอร์วิสใหญ่ + เปลี่ยนหัวเทียน', status: 'waiting', price: 1500, date: '2025-03-20' },
  { id: 'J-0036', customer: 'สุรีย์ ฝันหวาน', phone: '084-777-8888', plate: 'พท 1122', model: 'Honda Click 125i', detail: 'เปลี่ยนผ้าเบรคหน้า-หลัง', status: 'done', price: 450, date: '2025-03-20' },
];

const PARTS = [
  { name: 'น้ำมันเครื่อง 10W-40', qty: 2, min: 10, unit: 'ลิตร', status: 'critical' },
  { name: 'ผ้าเบรคหน้า Honda', qty: 1, min: 5, unit: 'ชิ้น', status: 'critical' },
  { name: 'หัวเทียน NGK', qty: 8, min: 10, unit: 'อัน', status: 'warning' },
  { name: 'โซ่ 428H', qty: 15, min: 5, unit: 'เส้น', status: 'ok' },
  { name: 'ยาง Michelin 100/80', qty: 4, min: 2, unit: 'เส้น', status: 'ok' },
];

const REVENUE_WEEK = [
  { day: 'จันทร์', amount: 3200 },
  { day: 'อังคาร', amount: 2100 },
  { day: 'พุธ', amount: 4300 },
  { day: 'พฤหัส', amount: 2950 },
  { day: 'ศุกร์', amount: 3800 },
  { day: 'เสาร์', amount: 5400 },
];

// Status labels
const STATUS_LABEL = {
  waiting: 'รอดำเนินการ',
  progress: 'กำลังซ่อม',
  done: 'เสร็จแล้ว',
};