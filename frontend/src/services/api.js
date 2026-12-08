import axios from 'axios';

// On your computer this uses localhost. When deployed, set VITE_API_URL
// (e.g. https://your-backend.onrender.com/api) in Netlify's environment variables.
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Attach the JWT token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ---------- Auth ----------
export const registerUser = (formData) => API.post('/auth/register', formData);
export const loginUser = (formData) => API.post('/auth/login', formData);

// ---------- Medicines (search) ----------
export const getMedicines = (search = '') => API.get('/medicines', { params: { search } });

// ---------- Customer ----------
export const orderMedicine = (data) => API.post('/customer/orders', data);
export const getMyOrders = () => API.get('/customer/orders');
export const cancelOrder = (id) => API.put(`/customer/orders/${id}/cancel`);
export const sendComplaint = (data) => API.post('/customer/complaints', data);
export const getMyComplaints = () => API.get('/customer/complaints');

// ---------- Retailer ----------
export const addMedicine = (medicineData) => API.post('/retailer/add-medicine', medicineData);
export const getRetailerMedicines = () => API.get('/retailer/medicines');
export const deleteMedicine = (id) => API.delete(`/retailer/medicines/${id}`);
export const viewOrders = () => API.get('/retailer/orders');
export const updateOrderStatus = (id, status) => API.put(`/retailer/orders/${id}/status`, { status });
export const getExpiry = () => API.get('/retailer/expiry');
export const getAllComplaints = () => API.get('/retailer/complaints');
export const answerComplaint = (id, answer) => API.put(`/retailer/complaints/${id}/answer`, { answer });

export default API;
