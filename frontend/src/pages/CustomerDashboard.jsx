import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { getMedicines, orderMedicine, getMyOrders, cancelOrder, sendComplaint, getMyComplaints } from '../services/api';

const fmtDate = (d) => new Date(d).toLocaleDateString();
const errMsg = (err) => err.response?.data?.message || 'Something went wrong';

function SearchTab() {
  const [search, setSearch] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [qty, setQty] = useState({});
  const [msg, setMsg] = useState(null);

  const load = async (term = '') => {
    try {
      const { data } = await getMedicines(term);
      setMedicines(data);
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load(search);
  };

  const handleOrder = async (m) => {
    const quantity = Number(qty[m._id] || 1);
    try {
      await orderMedicine({ medicineId: m._id, quantity });
      setMsg({ type: 'success', text: `Ordered ${quantity} x ${m.name}` });
      load(search);
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    }
  };

  return (
    <div>
      <form className="search-bar" onSubmit={handleSearch}>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search medicine by name..." />
        <button className="btn btn-primary" type="submit">
          Search
        </button>
      </form>

      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {medicines.length === 0 ? (
        <p className="empty">No medicines found.</p>
      ) : (
        <div className="grid">
          {medicines.map((m) => (
            <div className="card" key={m._id}>
              <h3>{m.name}</h3>
              <p className="price">Rs. {m.price}</p>
              <p className="muted">Stock: {m.stock}</p>
              <p className="muted">Expiry: {fmtDate(m.expiryDate)}</p>
              <div className="order-row">
                <input
                  type="number"
                  min="1"
                  max={m.stock}
                  value={qty[m._id] || 1}
                  onChange={(e) => setQty({ ...qty, [m._id]: e.target.value })}
                />
                <button className="btn btn-primary" onClick={() => handleOrder(m)}>
                  Order
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [msg, setMsg] = useState(null);

  const load = () => getMyOrders().then(({ data }) => setOrders(data));

  useEffect(() => {
    load();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await cancelOrder(id);
      setMsg({ type: 'success', text: 'Order cancelled' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    }
  };

  return (
    <div>
      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {orders.length === 0 ? (
        <p className="empty">You have not ordered anything yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Qty</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td>{o.medicine?.name || 'Removed medicine'}</td>
                  <td>{o.quantity}</td>
                  <td>Rs. {o.totalPrice}</td>
                  <td>
                    <span className={`status status-${o.status}`}>{o.status}</span>
                  </td>
                  <td>{fmtDate(o.createdAt)}</td>
                  <td>
                    {o.status === 'pending' && (
                      <button
                        className="btn"
                        style={{ background: '#dc2626', color: '#fff' }}
                        onClick={() => handleCancel(o._id)}
                      >
                        Cancel Order
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ComplainTab() {
  const [form, setForm] = useState({ subject: '', message: '' });
  const [complaints, setComplaints] = useState([]);
  const [msg, setMsg] = useState(null);

  const load = () => getMyComplaints().then(({ data }) => setComplaints(data));

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await sendComplaint(form);
      setForm({ subject: '', message: '' });
      setMsg({ type: 'success', text: 'Complaint sent to the retailer' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: errMsg(err) });
    }
  };

  return (
    <div className="two-col">
      <form className="panel" onSubmit={handleSubmit}>
        <h3>New complaint</h3>
        <label>Subject</label>
        <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Wrong medicine delivered" />
        <label>Message</label>
        <textarea rows="5" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Describe the problem..." />
        {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
        <button className="btn btn-primary" type="submit">
          Send complaint
        </button>
      </form>

      <div>
        <h3>My complaints</h3>
        {complaints.length === 0 ? (
          <p className="empty">No complaints yet.</p>
        ) : (
          complaints.map((c) => (
            <div className="panel" key={c._id}>
              <div className="row-between">
                <strong>{c.subject}</strong>
                <span className={`status status-${c.status}`}>{c.status}</span>
              </div>
              <p>{c.message}</p>
              {c.answer && (
                <div className="answer">
                  <strong>Retailer reply:</strong> {c.answer}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default function CustomerDashboard() {
  const [tab, setTab] = useState('search');
  const tabs = [
    ['search', 'Search & Order Medicine'],
    ['orders', 'My Orders'],
    ['complain', 'Complain'],
  ];

  return (
    <>
      <Navbar />
      <main className="container">
        <h1>Customer Dashboard</h1>
        <div className="tabs tabs-left">
          {tabs.map(([key, label]) => (
            <button key={key} className={tab === key ? 'tab active' : 'tab'} onClick={() => setTab(key)}>
              {label}
            </button>
          ))}
        </div>
        {tab === 'search' && <SearchTab />}
        {tab === 'orders' && <OrdersTab />}
        {tab === 'complain' && <ComplainTab />}
      </main>
    </>
  );
}