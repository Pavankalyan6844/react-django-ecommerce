import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ShoppingBag,
  ShoppingCart,
  User,
  LogIn,
  UserPlus,
  LogOut,
  Package,
  Phone,
  MapPin,
  Lock,
  CheckCircle2,
  ArrowLeft,
  Plus,
  Minus,
  QrCode,
  Landmark,
  Banknote,
  AlertCircle,
  Eye,
} from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/api';

const MY_UPI_ID = 'pavankalyan6844@axl';         // Your PhonePe / GPay / Paytm UPI ID
const MY_NAME = 'My Store';        // Name shown inside the customer's UPI app

const MY_BANK_DETAILS = {
  accountName: 'Pavan Kalyan S', // Your bank account name
  accountNumber: '06842610002953', // Your bank account number
  ifsc: 'CNRB0010684', // Your bank's IFSC code
  bankName: 'Canara Bank', // Your bank's name
};


export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [page, setPage] = useState('shop'); // 'shop' | 'cart' | 'billing' | 'success' | 'orders' | 'login' | 'register'
  const [paymentMethod, setPaymentMethod] = useState('UPI_QR');
  const [latestOrder, setLatestOrder] = useState(null);
  const [authError, setAuthError] = useState('');
  const [utrConfirmed, setUtrConfirmed] = useState(false);
  const [utrError, setUtrError] = useState('');
  const [toast, setToast] = useState('');

  const [authForm, setAuthForm] = useState({
    username: '',
    password: '',
    full_name: '',
    phone: '',
    address: '',
  });

  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    address: '',
    utr_number: '',
  });

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2500);
  };

  useEffect(() => {
    axios.get(`${API_URL}/products/`).then((res) => setProducts(res.data));
  }, []);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customer_name: user.full_name || '',
        phone: user.phone || '',
        address: user.address || '',
      }));
    }
  }, [user, page]);

  useEffect(() => {
    if (page === 'success') {
      const timer = setTimeout(() => {
        fetchOrders();
        setPage('orders');
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [page]);

  const fetchOrders = async () => {
    const query = user ? `?user_id=${user.id}` : '';
    const res = await axios.get(`${API_URL}/orders/${query}`);
    setOrders(res.data);
  };

  const openOrdersPage = () => {
    setSelectedOrder(null);
    fetchOrders();
    setPage('orders');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const res = await axios.post(`${API_URL}/login/`, {
        username: authForm.username,
        password: authForm.password,
      });
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      showToast(`Welcome back, ${res.data.user.full_name}!`);
      setPage('shop');
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Login failed');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      await axios.post(`${API_URL}/register/`, authForm);
      setAuthForm({ username: '', password: '', full_name: '', phone: '', address: '' });
      showToast('Registration successful! Please login.');
      setPage('login');
    } catch (err) {
      setAuthError(err.response?.data?.error || 'Registration failed');
    }
  };

  const handleLogout = () => {
    if (!window.confirm('Do you want to exit and logout?')) return;
    setUser(null);
    localStorage.removeItem('user');
    setForm({ customer_name: '', phone: '', address: '', utr_number: '' });
    showToast('Logged out successfully.');
    setPage('shop');
  };

  const addToCart = (product, qtyToAdd = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + qtyToAdd } : item
        );
      }
      return [...prev, { ...product, qty: qtyToAdd }];
    });
    showToast(`${product.name} added to cart!`);
  };

  const updateQty = (id, change) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + change } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const totalAmount = cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const upiLink = `upi://pay?pa=${MY_UPI_ID}&pn=${encodeURIComponent(MY_NAME)}&am=${totalAmount.toFixed(2)}&cu=INR`;

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${API_URL}/place-order/`, {
        ...form,
        user_id: user ? user.id : null,
        total_amount: totalAmount,
        payment_method: paymentMethod,
        utr_number: paymentMethod === 'COD' ? 'CASH_ON_DELIVERY' : form.utr_number,
        items: cart,
      });
      setLatestOrder(response.data);
      setCart([]);
      setForm((prev) => ({ ...prev, utr_number: '' }));
      setUtrConfirmed(false);
      setUtrError('');
      showToast('Order placed successfully!');
      setPage('success');
    } catch (err) {
      alert('Failed to place order. Check Django server.');
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
          <button
            onClick={() => setPage('shop')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-slate-900">{MY_NAME}</h1>
              {user && (
                <p className="text-xs text-slate-500">
                  Welcome, <span className="font-semibold text-indigo-600">{user.full_name}</span>
                </p>
              )}
            </div>
          </button>

          <nav className="flex flex-wrap items-center gap-2">
            {user ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => { setAuthError(''); setPage('login'); }}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Login</span>
                </button>
                <button
                  onClick={() => { setAuthError(''); setPage('register'); }}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Register</span>
                </button>
              </>
            )}

            <button
              onClick={openOrdersPage}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              <Package className="h-4 w-4" />
              <span>My Orders</span>
            </button>

            <button
              onClick={() => setPage('cart')}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Cart ({totalItems})</span>
              <span className="rounded bg-indigo-500 px-1.5 py-0.5 text-xs">
                ₹{totalAmount.toFixed(2)}
              </span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* LOGIN PAGE */}
        {page === 'login' && (
          <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <LogIn className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
              <p className="mt-1 text-sm text-slate-500">Sign in to auto-fill checkout & track orders</p>
            </div>

            {authError && (
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700 border border-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Username</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    required
                    placeholder="Enter username"
                    value={authForm.username}
                    onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    required
                    type="password"
                    placeholder="Enter password"
                    value={authForm.password}
                    onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Login
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
              New here?{' '}
              <button
                type="button"
                onClick={() => { setAuthError(''); setPage('register'); }}
                className="font-semibold text-indigo-600 hover:underline"
              >
                Create an account
              </button>
            </p>
          </div>
        )}

        {/* REGISTER PAGE */}
        {page === 'register' && (
          <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <UserPlus className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Create Account</h2>
              <p className="mt-1 text-sm text-slate-500">Save your details for faster checkout</p>
            </div>

            {authError && (
              <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2.5 text-sm text-rose-700 border border-rose-200">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-3.5">
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  placeholder="Full Name"
                  value={authForm.full_name}
                  onChange={(e) => setAuthForm({ ...authForm, full_name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="relative">
                <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  placeholder="Mobile Number"
                  value={authForm.phone}
                  onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <textarea
                  required
                  rows={2}
                  placeholder="Delivery Address"
                  value={authForm.address}
                  onChange={(e) => setAuthForm({ ...authForm, address: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  placeholder="Username"
                  value={authForm.username}
                  onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  required
                  type="password"
                  placeholder="Password"
                  value={authForm.password}
                  onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                Register Account
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-600">
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => { setAuthError(''); setPage('login'); }}
                className="font-semibold text-indigo-600 hover:underline"
              >
                Login
              </button>
            </p>
          </div>
        )}

        {/* HOME / SHOP PAGE */}
        {page === 'shop' && (
          <div>
            <div className="mb-6 flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
                <p className="text-sm text-slate-500">Click any product card to add it to your cart</p>
              </div>
              <span className="text-xs font-medium text-slate-500">
                {products.length} items available
              </span>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  onClick={() => addToCart(product, 1)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex h-48 items-center justify-center bg-slate-100 p-4">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <ShoppingBag className="h-10 w-10 text-slate-300" />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-2 text-base font-semibold text-slate-900">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-lg font-bold text-emerald-600">₹{product.price}</p>
                    <button
                      type="button"
                      className="mt-auto flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 py-2 text-sm font-medium text-white transition group-hover:bg-indigo-600"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      <span>Add to Cart</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CART PAGE */}
        {page === 'cart' && (
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-4 text-2xl font-bold text-slate-900">Your Shopping Cart</h2>
            {cart.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <ShoppingCart className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                <p className="text-slate-600">Your cart is empty.</p>
                <button
                  onClick={() => setPage('shop')}
                  className="mt-4 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Browse Products
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="divide-y divide-slate-100">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-4 py-4">
                      <div className="flex items-center gap-4">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-14 w-14 rounded-lg border border-slate-200 object-contain p-1"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <p className="text-sm text-slate-500">
                            ₹{item.price} × {item.qty} ={' '}
                            <span className="font-semibold text-slate-800">
                              ₹{(item.price * item.qty).toFixed(2)}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-1">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded bg-white text-slate-700 shadow-sm hover:bg-slate-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded bg-white text-slate-700 shadow-sm hover:bg-slate-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
                  <div>
                    <p className="text-sm text-slate-500">Subtotal ({totalItems} items)</p>
                    <p className="text-2xl font-bold text-slate-900">₹{totalAmount.toFixed(2)}</p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setPage('shop')}
                      className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Continue Shopping
                    </button>
                    <button
                      onClick={() => setPage('billing')}
                      className="rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-amber-500"
                    >
                      Proceed to Buy
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BILLING & PAYMENT PAGE */}
        {page === 'billing' && (
          <form
            onSubmit={handleConfirmOrder}
            className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-2xl font-bold text-slate-900">Checkout & Payment</h2>
              <p className="text-sm text-slate-500">
                Total Payable: <strong className="text-emerald-600">₹{totalAmount.toFixed(2)}</strong>
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Full Name"
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
              <input
                required
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
              />
            </div>
            <textarea
              required
              rows={2}
              placeholder="Delivery Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />

            <div>
              <h3 className="mb-2.5 text-sm font-semibold text-slate-800">Select Payment Method</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { id: 'UPI_QR', label: 'Scan UPI QR', icon: QrCode },
                  { id: 'BANK_TRANSFER', label: 'Bank Transfer', icon: Landmark },
                  { id: 'COD', label: 'Cash on Delivery', icon: Banknote },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(id);
                      setUtrConfirmed(false);
                      setUtrError('');
                    }}
                    className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition ${
                      paymentMethod === id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {paymentMethod === 'UPI_QR' && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-center">
                <p className="mb-3 text-sm text-slate-700">
                  Scan to pay <strong>₹{totalAmount.toFixed(2)}</strong>
                </p>
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(upiLink)}`}
                  alt="UPI QR"
                  className="mx-auto h-44 w-44 rounded-lg border border-slate-200 bg-white p-2 shadow-sm"
                />
                <p className="mt-3 text-xs text-slate-500">
                  UPI ID: <strong className="text-slate-800">{MY_UPI_ID}</strong>
                </p>
                <p className="mt-1 text-xs font-semibold text-emerald-600">
                  PhonePe, GPay, Paytm, and other UPI apps are accepted
                </p>
              </div>
            )}

            {paymentMethod === 'BANK_TRANSFER' && (
              <div className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
                <p><strong>Account Name:</strong> {MY_BANK_DETAILS.accountName}</p>
                <p><strong>Account Number:</strong> {MY_BANK_DETAILS.accountNumber}</p>
                <p><strong>IFSC:</strong> {MY_BANK_DETAILS.ifsc}</p>
                <p><strong>Bank:</strong> {MY_BANK_DETAILS.bankName}</p>
              </div>
            )}

            {paymentMethod === 'COD' && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                Pay <strong>₹{totalAmount.toFixed(2)}</strong> in cash or UPI upon delivery.
              </div>
            )}

            {paymentMethod !== 'COD' && (
              <div className="space-y-2">
                <input
                  required
                  placeholder="Enter 12-digit UTR / Transaction ID"
                  value={form.utr_number}
                  onChange={(e) => {
                    setForm({ ...form, utr_number: e.target.value });
                    if (e.target.value.trim()) setUtrError('');
                  }}
                  className={`w-full rounded-lg border px-3 py-2 text-sm outline-none ${
                    utrError ? 'border-rose-500 ring-1 ring-rose-200' : 'border-slate-300 focus:border-indigo-500'
                  }`}
                />
                {utrError && <p className="text-xs font-medium text-rose-600">{utrError}</p>}
                <label className="flex cursor-pointer items-start gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={utrConfirmed}
                    onChange={(e) => {
                      if (e.target.checked && !form.utr_number.trim()) {
                        setUtrError('Please enter your UTR / Transaction ID first before confirming.');
                        setUtrConfirmed(false);
                        return;
                      }
                      setUtrError('');
                      setUtrConfirmed(e.target.checked);
                    }}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span>
                    I confirm that the provided UTR / Transaction ID is correct and my payment is completed.
                  </span>
                </label>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPage('cart')}
                className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Cart</span>
              </button>
              <button
                type="submit"
                disabled={paymentMethod !== 'COD' && !utrConfirmed}
                className={`rounded-lg px-6 py-2.5 text-sm font-semibold text-white transition ${
                  paymentMethod !== 'COD' && !utrConfirmed
                    ? 'cursor-not-allowed bg-slate-300'
                    : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {paymentMethod === 'COD' ? 'Place Order (COD)' : 'I Have Paid — Complete Order'}
              </button>
            </div>
          </form>
        )}

        {/* ORDER COMPLETED PAGE */}
        {page === 'success' && latestOrder && (
          <div className="mx-auto max-w-md rounded-2xl border border-emerald-200 bg-emerald-50 p-8 text-center">
            <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-emerald-600" />
            <h2 className="text-2xl font-bold text-emerald-900">Order Completed!</h2>
            <p className="mt-2 text-sm text-emerald-800">
              Order ID: <strong>{latestOrder.order_id}</strong>
            </p>
            <p className="mt-1 text-xs text-emerald-700">Redirecting to My Orders...</p>
          </div>
        )}

        {/* MY ORDERS PAGE */}
        {page === 'orders' && (
          <div className="mx-auto max-w-4xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-slate-900">My Orders</h2>
              <button
                onClick={() => setPage('shop')}
                className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Shop</span>
              </button>
            </div>

            {selectedOrder ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="mb-4 flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:underline"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Orders List</span>
                </button>

                <div className="mb-5 border-b border-slate-100 pb-4">
                  <h3 className="text-xl font-bold text-slate-900">
                    Order {selectedOrder.order_number}
                  </h3>
                  <div className="mt-2 grid gap-1 text-sm text-slate-600 sm:grid-cols-2">
                    <p><strong>Name:</strong> {selectedOrder.customer_name}</p>
                    <p><strong>Phone:</strong> {selectedOrder.phone}</p>
                    <p><strong>Address:</strong> {selectedOrder.address}</p>
                    <p>
                      <strong>Payment:</strong> {selectedOrder.payment_method}{' '}
                      <span className="ml-1 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                        {selectedOrder.status}
                      </span>
                    </p>
                  </div>
                </div>

                <h4 className="mb-3 font-semibold text-slate-900">Purchased Products</h4>
                {selectedOrder.items && selectedOrder.items.length > 0 ? (
                  <div className="space-y-3">
                    {selectedOrder.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-3"
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-16 w-16 rounded-lg border border-slate-200 bg-white object-contain p-1"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-slate-200 text-xs text-slate-500">
                            No Image
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">{item.name}</p>
                          <p className="text-sm text-slate-600">
                            Qty: {item.quantity} × ₹{Number(item.price).toFixed(2)} ={' '}
                            <strong>₹{(Number(item.price) * item.quantity).toFixed(2)}</strong>
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm italic text-slate-500">
                    No product details recorded for this order.
                  </p>
                )}
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
                <Package className="mx-auto mb-3 h-10 w-10 text-slate-300" />
                <p className="text-slate-600">No orders placed yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div>
                      <p className="font-bold text-slate-900">
                        {order.order_number}{' '}
                        <span className="ml-2 text-xs font-normal text-slate-500">
                          {order.created_at}
                        </span>
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        {order.customer_name} • Total:{' '}
                        <strong className="text-slate-900">₹{order.total_amount}</strong> •{' '}
                        <span className="font-semibold text-emerald-600">{order.status}</span>
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Details</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}