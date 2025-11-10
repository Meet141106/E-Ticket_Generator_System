import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { 
  Users, Calendar, CheckCircle, TrendingUp, 
  Plus, X, Search, Camera, Keyboard 
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { API_ENDPOINTS } from '../config';
import Card from '../components/Card';
import Button from '../components/Button';
import InputField from '../components/InputField';
import Loader from '../components/Loader';
import QRScanner from '../components/QRScanner';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [verifyTicketID, setVerifyTicketID] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [verificationMode, setVerificationMode] = useState('manual'); // 'manual' or 'scan'
  const [newEvent, setNewEvent] = useState({
    name: '',
    date: '',
    location: '',
    description: ''
  });

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
      return;
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      const [usersRes, eventsRes, statsRes] = await Promise.all([
        axios.get(API_ENDPOINTS.ADMIN_USERS, config),
        axios.get(API_ENDPOINTS.ADMIN_EVENTS, config),
        axios.get(API_ENDPOINTS.ADMIN_STATS, config)
      ]);

      setUsers(usersRes.data.data);
      setEvents(eventsRes.data.data);
      setStats(statsRes.data.data);
      toast.success('Dashboard data loaded!', { icon: '📊', duration: 2000 });
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('adminToken');
        toast.error('Session expired. Please login again.');
        navigate('/admin/login');
      } else {
        toast.error('Failed to load dashboard data');
        console.error('Dashboard error:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.post(API_ENDPOINTS.ADMIN_ADD_EVENT, newEvent, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success('Event added successfully! 🎉', { icon: '📅' });
        setShowAddEvent(false);
        setNewEvent({ name: '', date: '', location: '', description: '' });
        fetchDashboardData();
      }
    } catch (error) {
      toast.error('Failed to add event');
      console.error('Add event error:', error);
    }
  };

  const verifyTicket = async (ticketId) => {
    if (!ticketId || !ticketId.trim()) {
      toast.error('Please enter a ticket ID');
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await axios.get(API_ENDPOINTS.ADMIN_VERIFY(ticketId.trim()), {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.isValid) {
        toast.success(`✓ Valid Ticket - ${response.data.data.name}`, {
          icon: '✅',
          duration: 4000
        });
        fetchDashboardData(); // Refresh data
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Invalid ticket', { icon: '❌' });
      console.error('Verify ticket error:', error);
    }
    setVerifyTicketID('');
  };

  const handleVerifyTicket = () => {
    verifyTicket(verifyTicketID);
  };

  const handleQRScan = (scannedData) => {
    console.log('Scanned QR data:', scannedData);
    setShowScanner(false);
    setVerifyTicketID(scannedData);
    verifyTicket(scannedData);
  };

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.ticketID.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return <Loader fullScreen text="Loading dashboard..." />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold mb-8 gradient-text">Admin Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card hover={false}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Users</p>
                <p className="text-3xl font-bold mt-2">{stats?.totalUsers || 0}</p>
              </div>
              <Users className="w-12 h-12 text-neon-blue" />
            </div>
          </Card>

          <Card hover={false}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Total Events</p>
                <p className="text-3xl font-bold mt-2">{stats?.totalEvents || 0}</p>
              </div>
              <Calendar className="w-12 h-12 text-neon-purple" />
            </div>
          </Card>

          <Card hover={false}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Verified Tickets</p>
                <p className="text-3xl font-bold mt-2">{stats?.verifiedTickets || 0}</p>
              </div>
              <CheckCircle className="w-12 h-12 text-neon-green" />
            </div>
          </Card>

          <Card hover={false}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">Growth</p>
                <p className="text-3xl font-bold mt-2">+{stats?.totalUsers || 0}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-neon-pink" />
            </div>
          </Card>
        </div>

        {/* Ticket Verification */}
        <Card className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Verify Ticket</h2>
          
          {/* Verification Mode Selector */}
          <div className="mb-6">
            <div className="grid grid-cols-2 gap-4">
              <motion.button
                onClick={() => setVerificationMode('manual')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  verificationMode === 'manual'
                    ? 'border-neon-blue bg-blue-500/20'
                    : 'border-white/10 hover:border-white/30'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Keyboard className={`w-8 h-8 mx-auto mb-2 ${
                  verificationMode === 'manual' ? 'text-neon-blue' : 'text-gray-400'
                }`} />
                <p className={`font-semibold ${
                  verificationMode === 'manual' ? 'text-neon-blue' : 'text-gray-400'
                }`}>
                  Manual Entry
                </p>
                <p className="text-xs text-gray-500 mt-1">Type ticket ID</p>
              </motion.button>

              <motion.button
                onClick={() => setVerificationMode('scan')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  verificationMode === 'scan'
                    ? 'border-neon-purple bg-purple-500/20'
                    : 'border-white/10 hover:border-white/30'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Camera className={`w-8 h-8 mx-auto mb-2 ${
                  verificationMode === 'scan' ? 'text-neon-purple' : 'text-gray-400'
                }`} />
                <p className={`font-semibold ${
                  verificationMode === 'scan' ? 'text-neon-purple' : 'text-gray-400'
                }`}>
                  Scan QR Code
                </p>
                <p className="text-xs text-gray-500 mt-1">Use camera</p>
              </motion.button>
            </div>
          </div>

          {/* Verification Input */}
          {verificationMode === 'manual' ? (
            <div className="flex gap-4">
              <input
                type="text"
                value={verifyTicketID}
                onChange={(e) => setVerifyTicketID(e.target.value.toUpperCase())}
                placeholder="Enter Ticket ID (e.g., EVT-2025-ABC123)"
                className="input-field flex-1"
                onKeyPress={(e) => e.key === 'Enter' && handleVerifyTicket()}
              />
              <Button onClick={handleVerifyTicket} variant="primary">
                Verify
              </Button>
            </div>
          ) : (
            <div className="text-center py-6">
              <Camera className="w-16 h-16 text-neon-purple mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">QR Code Scanner</h3>
              <p className="text-gray-400 mb-6">
                Click the button below to open your camera and scan the ticket QR code
              </p>
              <Button
                onClick={() => setShowScanner(true)}
                variant="primary"
              >
                <Camera className="w-5 h-5 inline mr-2" />
                Open Camera Scanner
              </Button>
              <p className="text-xs text-gray-500 mt-4">
                Make sure to allow camera permissions when prompted
              </p>
            </div>
          )}
        </Card>

        {/* Analytics Chart */}
        {stats?.eventStats && stats.eventStats.length > 0 && (
          <Card className="mb-8">
            <h2 className="text-2xl font-bold mb-6">Registrations by Event</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.eventStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                <XAxis dataKey="eventName" stroke="#fff" />
                <YAxis stroke="#fff" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e1b4b', 
                    border: '1px solid #00f0ff',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="count" fill="#00f0ff" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {/* Events Management */}
        <Card className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Events</h2>
            <Button onClick={() => setShowAddEvent(true)} variant="primary">
              <Plus className="w-5 h-5 inline mr-2" />
              Add Event
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((event) => (
              <motion.div
                key={event._id}
                className="glass-effect-dark p-4 rounded-lg"
                whileHover={{ scale: 1.02 }}
              >
                <h3 className="font-bold text-lg mb-2">{event.name}</h3>
                <p className="text-sm text-gray-400 mb-1">
                  📅 {new Date(event.date).toLocaleDateString()}
                </p>
                <p className="text-sm text-gray-400 mb-2">📍 {event.location}</p>
                <p className="text-sm text-gray-300">{event.description}</p>
              </motion.div>
            ))}
          </div>
        </Card>

        {/* Users Table */}
        <Card>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">Registered Users</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search users..."
                className="input-field pl-10 w-64"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/20">
                  <th className="text-left py-3 px-4">Ticket ID</th>
                  <th className="text-left py-3 px-4">Name</th>
                  <th className="text-left py-3 px-4">Email</th>
                  <th className="text-left py-3 px-4">Event</th>
                  <th className="text-left py-3 px-4">Status</th>
                  <th className="text-left py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <motion.tr
                    key={user._id}
                    className="border-b border-white/10 hover:bg-white/5"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <td className="py-3 px-4 font-mono text-sm text-neon-blue">
                      {user.ticketID}
                    </td>
                    <td className="py-3 px-4">{user.name}</td>
                    <td className="py-3 px-4 text-sm text-gray-400">{user.email}</td>
                    <td className="py-3 px-4 text-sm">{user.event?.name}</td>
                    <td className="py-3 px-4">
                      {user.isVerified ? (
                        <span className="text-green-400 text-sm">✓ Verified</span>
                      ) : (
                        <span className="text-yellow-400 text-sm">⏳ Pending</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              No users found
            </div>
          )}
        </Card>
      </motion.div>

      {/* Add Event Modal */}
      <AnimatePresence>
        {showAddEvent && (
          <motion.div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddEvent(false)}
          >
            <motion.div
              className="glass-effect p-8 rounded-xl max-w-md w-full"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold gradient-text">Add New Event</h2>
                <button
                  onClick={() => setShowAddEvent(false)}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleAddEvent}>
                <InputField
                  label="Event Name"
                  type="text"
                  name="name"
                  value={newEvent.name}
                  onChange={(e) => setNewEvent({ ...newEvent, name: e.target.value })}
                  placeholder="Tech Conference 2025"
                  required
                />

                <InputField
                  label="Date"
                  type="date"
                  name="date"
                  value={newEvent.date}
                  onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  required
                />

                <InputField
                  label="Location"
                  type="text"
                  name="location"
                  value={newEvent.location}
                  onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                  placeholder="Convention Center, Mumbai"
                  required
                />

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-2 text-gray-200">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={newEvent.description}
                    onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                    placeholder="Event description..."
                    rows="3"
                    className="input-field resize-none"
                  />
                </div>

                <Button type="submit" variant="primary" className="w-full">
                  Add Event
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScanner
          onScan={handleQRScan}
          onClose={() => setShowScanner(false)}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
