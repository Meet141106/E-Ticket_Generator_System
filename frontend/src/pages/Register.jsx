import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import confetti from 'canvas-confetti';
import { API_ENDPOINTS } from '../config';
import Card from '../components/Card';
import InputField from '../components/InputField';
import Button from '../components/Button';
import Loader from '../components/Loader';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    event: ''
  });

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setEventsLoading(true);
    try {
      const response = await axios.get(API_ENDPOINTS.EVENTS);
      if (response.data && response.data.data) {
        setEvents(response.data.data);
        toast.success(`${response.data.data.length} events loaded!`, { icon: '📅', duration: 2000 });
      }
    } catch (error) {
      toast.error('Failed to load events. Please refresh the page.');
      console.error('Error fetching events:', error);
    } finally {
      setEventsLoading(false);
    }
  };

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
      const response = await axios.post(API_ENDPOINTS.REGISTER, formData);
      
      if (response.data.success) {
        // Trigger confetti
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 }
        });

        toast.success('Registration successful! 🎉', {
          duration: 4000,
          icon: '🎫'
        });
        
        // Redirect to ticket page
        setTimeout(() => {
          navigate(`/ticket/${response.data.data.ticketID}`);
        }, 1000);
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      toast.error(message);
      console.error('Registration error:', error);
      
      // If already registered, redirect to ticket
      if (error.response?.data?.ticketID) {
        toast.success('Redirecting to your existing ticket...');
        setTimeout(() => {
          navigate(`/ticket/${error.response.data.ticketID}`);
        }, 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader fullScreen text="Processing registration..." />;
  }

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <motion.div
        className="max-w-2xl mx-auto"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4 gradient-text px-4">
            Event Registration
          </h1>
          <p className="text-sm sm:text-base text-gray-400 px-4">
            Fill in your details to generate your e-ticket
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <InputField
              label="Full Name"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />

            <InputField
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your.email@example.com"
              required
            />

            <InputField
              label="Phone Number"
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 1234567890"
              required
            />

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2 text-gray-200">
                Select Event <span className="text-red-400">*</span>
              </label>
              {eventsLoading ? (
                <div className="input-field text-gray-400 flex items-center justify-center">
                  <span className="animate-pulse">Loading events...</span>
                </div>
              ) : events.length === 0 ? (
                <div className="input-field text-red-400">
                  No events available. Please try again later.
                </div>
              ) : (
                <select
                  name="event"
                  value={formData.event}
                  onChange={handleChange}
                  required
                  className="input-field w-full"
                >
                  <option value="">Choose an event</option>
                  {events.map((event) => (
                    <option key={event._id} value={event._id}>
                      {event.name} - {new Date(event.date).toLocaleDateString()}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <Button 
              type="submit" 
              variant="primary" 
              className="w-full mt-6 py-3 sm:py-4 text-base sm:text-lg"
              disabled={eventsLoading || events.length === 0}
            >
              {eventsLoading ? 'Loading...' : 'Generate Ticket'}
            </Button>
          </form>

          <div className="mt-6 text-center text-xs sm:text-sm text-gray-400">
            <p>Already registered? Check your email for the ticket link.</p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default Register;
