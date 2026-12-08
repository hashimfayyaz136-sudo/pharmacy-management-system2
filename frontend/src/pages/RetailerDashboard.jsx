import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import {
  addMedicine,
  getRetailerMedicines,
  deleteMedicine,
  viewOrders,
  updateOrderStatus,
  getExpiry,
  getAllComplaints,
  answerComplaint,
} from '../services/api';

const fmtDate = (d) => new Date(d).toLocaleDateString();
const errMsg = (err) => err.response?.data?.message || 'Something went wrong';

function AddMedicineTab() {
  const empty = { name: '', price: '', stock: '', expiryDate: '' };
  const [form, setForm] = useState(empty);
  const [msg, setMsg] = useState(null);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.stock || !form.expiryDate) {
      return setMsg({ type: 'error', text: 'Please fill in all the fields' });
    }
    try {
      await addMedicine(form);
      setForm(empty);
      setMsg({ type: 'success', text: 'Medicine added successfully' });
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    }
  };

  return (
    <form className="panel narrow" onSubmit={handleSubmit}>
      <h3>Add a medicine</h3>
      <label>Medicine name</label>
      <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. Paracetamol 500mg" />
      <div className="two-inputs">
        <div>
          <label>Price (Rs.)</label>
          <input name="price" type="number" min="0" value={form.price} onChange={handleChange} />
        </div>
        <div>
          <label>Stock</label>
          <input name="stock" type="number" min="0" value={form.stock} onChange={handleChange} />
        </div>
      </div>
      <label>Expiry date</label>
      <input name="expiryDate" type="date" value={form.expiryDate} onChange={handleChange} />
      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <button className="btn btn-primary" type="submit">
        Add medicine
      </button>
    </form>
  );
}

function InventoryTab() {
  const [medicines, setMedicines] = useState([]);

  const load = () => getRetailerMedicines().then(({ data }) => setMedicines(data));

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this medicine?')) return;
    await deleteMedicine(id);
    load();
  };

  return medicines.length === 0 ? (
    <p className="empty">No medicines added yet.</p>
  ) : (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Expiry</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {medicines.map((m) => (
            <tr key={m._id}>
              <td>{m.name}</td>
              <td>Rs. {m.price}</td>
              <td>{m.stock}</td>
              <td>{fmtDate(m.expiryDate)}</td>
              <td>
                <button className="btn btn-danger btn-small" onClick={() => handleDelete(m._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState([]);

  const load = () => viewOrders().then(({ data }) => setOrders(data));

  useEffect(() => {
    load();
  }, []);

  const handleStatus = async (id, status) => {
    await updateOrderStatus(id, status);
    load();
  };

  return orders.length === 0 ? (
    <p className="empty">No orders yet.</p>
  ) : (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Medicine</th>
            <th>Qty</th>
            <th>Total</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>
                {o.customer?.name}
                <div className="muted small">{o.customer?.email}</div>
              </td>
              <td>{o.medicine?.name || 'Removed medicine'}</td>
              <td>{o.quantity}</td>
              <td>Rs. {o.totalPrice}</td>
              <td>{fmtDate(o.createdAt)}</td>
              <td>
                <select value={o.status} onChange={(e) => handleStatus(o._id, e.target.value)}>
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ExpiryTab() {
  const [data, setData] = useState({ expired: [], expiringSoon: [] });

  const load = () => getExpiry().then(({ data }) => setData(data));

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    await deleteMedicine(id);
    load();
  };

  const List = ({ title, items, tone }) => (
    <div className="panel">
      <h3>
        {title} <span className={`status status-${tone}`}>{items.length}</span>
      </h3>
      {items.length === 0 ? (
        <p className="empty">Nothing here.</p>
      ) : (
        items.map((m) => (
          <div className="row-between list-row" key={m._id}>
            <div>
              <strong>{m.name}</strong>
              <div className="muted small">
                Expiry {fmtDate(m.expiryDate)} - Stock {m.stock}
              </div>
            </div>
            <button className="btn btn-danger btn-small" onClick={() => handleDelete(m._id)}>
              Remove
            </button>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="two-col">
      <List title="Expired" items={data.expired} tone="cancelled" />
      <List title="Expiring in 30 days" items={data.expiringSoon} tone="pending" />
    </div>
  );
}

function ComplaintsTab() {
  const [complaints, setComplaints] = useState([]);
  const [answers, setAnswers] = useState({});

  const load = () => getAllComplaints().then(({ data }) => setComplaints(data));

  useEffect(() => {
    load();
  }, []);

  const handleAnswer = async (id) => {
    if (!answers[id]) return;
    await answerComplaint(id, answers[id]);
    setAnswers({ ...answers, [id]: '' });
    load();
  };

  return complaints.length === 0 ? (
    <p className="empty">No complaints received.</p>
  ) : (
    <div>
      {complaints.map((c) => (
        <div className="panel" key={c._id}>
          <div className="row-between">
            <strong>{c.subject}</strong>
            <span className={`status status-${c.status}`}>{c.status}</span>
          </div>
          <div className="muted small">
            From {c.customer?.name} ({c.customer?.email}) on {fmtDate(c.createdAt)}
          </div>
          <p>{c.message}</p>

          {c.answer ? (
            <div className="answer">
              <strong>Your answer:</strong> {c.answer}
            </div>
          ) : (
            <div className="order-row">
              <input
                value={answers[c._id] || ''}
                onChange={(e) => setAnswers({ ...answers, [c._id]: e.target.value })}
                placeholder="Write your answer..."
              />
              <button className="btn btn-primary" onClick={() => handleAnswer(c._id)}>
                Answer
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function RetailerDashboard() {
  const [tab, setTab] = useState('add');
  const tabs = [
    ['add', 'Medicine Add'],
    ['inventory', 'Inventory'],
    ['orders', 'Order See'],
    ['expiry', 'Expiry Handle'],
    ['complaints', 'Complain Answer'],
  ];

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>Retailer Dashboard</h1>
        <div className="tabs tabs-left">
          {tabs.map(([key, label]) => (
            <button key={key} className={tab === key ? 'tab active' : 'tab'} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>
        {tab === 'add' && <AddMedicineTab />}
        {tab === 'inventory' && <InventoryTab />}
        {tab === 'orders' && <OrdersTab />}
        {tab === 'expiry' && <ExpiryTab />}
        {tab === 'complaints' && <ComplaintsTab />}
      </main>
    </>
  );
}
