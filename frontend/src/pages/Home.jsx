import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Ticket, Shield, Zap, Calendar } from 'lucide-react';
import Card from '../components/Card';
import Button from '../components/Button';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { API_ENDPOINTS } from '../config';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.EVENTS);
      setEvents(response.data.data.slice(0, 3)); // Show only 3 events
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      icon: <Ticket className="w-12 h-12 text-neon-blue" />,
      title: 'Instant Tickets',
      description: 'Generate QR-coded tickets instantly upon registration'
    },
    {
      icon: <Shield className="w-12 h-12 text-neon-purple" />,
      title: 'Secure Verification',
      description: 'Admin-verified tickets with unique QR codes'
    },
    {
      icon: <Zap className="w-12 h-12 text-neon-green" />,
      title: 'Fast & Easy',
      description: 'Simple registration process in just a few clicks'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-12 sm:py-16 md:py-20">
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-block mb-4 sm:mb-6"
            animate={{ 
              y: [0, -20, 0],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ 
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            <Ticket className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 mx-auto text-neon-blue" />
          </motion.div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold mb-4 sm:mb-6 px-4">
            <span className="gradient-text">E-Ticket Generator</span>
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-300 mb-6 sm:mb-8 max-w-3xl mx-auto px-4">
            Your gateway to seamless event management. Register, generate, and verify tickets with cutting-edge technology.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 justify-center px-4">
            <Link to="/register">
              <Button variant="primary" className="text-lg px-8 py-4">
                Register Now
              </Button>
            </Link>
            <Link to="/admin/login">
              <Button variant="secondary" className="text-lg px-8 py-4">
                Admin Login
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-4 py-12 sm:py-16 md:py-20">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 sm:mb-12 gradient-text px-4">Why Choose Us?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
            >
              <Card key={index} className="text-center p-6 sm:p-8">
                <div className="mb-4 flex justify-center">{feature.icon}</div>
                <h3 className="text-xl sm:text-2xl font-bold mb-3">{feature.title}</h3>
                <p className="text-sm sm:text-base text-gray-400">{feature.description}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="container mx-auto px-4 py-12 sm:py-16 md:py-20">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center mb-8 sm:mb-12 gradient-text px-4">Upcoming Events</h2>
        {loading ? (
          <div className="text-center text-gray-400 py-8">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="text-center text-gray-400 py-8">No events available</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {events.map((event, index) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
              >
                <Card key={event._id} className="hover:scale-105 transition-transform p-5 sm:p-6">
                  <div className="flex items-center mb-3 sm:mb-4">
                    <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-neon-blue mr-2" />
                    <span className="text-xs sm:text-sm text-gray-400">
                      {new Date(event.date).toLocaleDateString('en-US', {
                        month: 'long',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3">{event.name}</h3>
                  <p className="text-sm sm:text-base text-gray-400 mb-2">📍 {event.location}</p>
                  <p className="text-xs sm:text-sm text-gray-400 mb-4 line-clamp-2">{event.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-12 sm:py-16 md:py-20">
        <Card className="text-center p-6 sm:p-8 md:p-12">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 sm:mb-6 gradient-text px-4">Ready to Get Started?</h2>
          <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
            Join thousands of satisfied users and experience the future of event ticketing.
          </p>
          <Link to="/register">
            <Button variant="primary" className="text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto">
              Register Now
            </Button>
          </Link>
        </Card>
      </section>
    </div>
  );
};

export default Home;
