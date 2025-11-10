import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Lock } from 'lucide-react';
import { API_ENDPOINTS } from '../config';
import Card from '../components/Card';
import InputField from '../components/InputField';
import Button from '../components/Button';
import Loader from '../components/Loader';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post(API_ENDPOINTS.LOGIN, formData);
      
      if (response.data.success) {
        localStorage.setItem('adminToken', response.data.data.token);
        toast.success('Login successful! Welcome Admin 👋', {
          duration: 3000,
          icon: '🔐'
        });
        navigate('/admin/dashboard');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      toast.error(message, { icon: '❌' });
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader fullScreen text="Logging in..." />;
  }

  return (
    <div className="container mx-auto px-4 py-12 min-h-[80vh] flex items-center justify-center">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-8">
          <motion.div
            className="inline-block mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Lock className="w-16 h-16 text-neon-purple mx-auto" />
          </motion.div>
          <h1 className="text-4xl font-bold mb-2 gradient-text">
            Admin Login
          </h1>
          <p className="text-gray-400">
            Access the admin dashboard
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit}>
            <InputField
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="admin@eticket.com"
              required
            />

            <InputField
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />

            <Button type="submit" variant="primary" className="w-full mt-6">
              Login
            </Button>
          </form>

          <div className="mt-6 p-4 glass-effect-dark rounded-lg">
            <p className="text-sm text-gray-400 text-center">
              Default credentials for testing:
            </p>
            <p className="text-sm text-center mt-2">
              <span className="text-neon-blue">admin@eticket.com</span> / 
              <span className="text-neon-purple"> admin123</span>
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default AdminLogin;
