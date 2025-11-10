import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, Ticket } from 'lucide-react';
import Button from '../components/Button';

const NotFound = () => {
  return (
    <div className="container mx-auto px-4 py-20 text-center min-h-[70vh] flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div
          animate={{
            rotate: [0, -10, 10, -10, 0],
            y: [0, -10, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <Ticket className="w-32 h-32 text-neon-purple mx-auto mb-8" />
        </motion.div>

        <h1 className="text-8xl font-bold mb-4 gradient-text">404</h1>
        <h2 className="text-3xl font-bold mb-4">Lost Your Ticket?</h2>
        <p className="text-xl text-gray-400 mb-8 max-w-md mx-auto">
          Oops! The page you're looking for doesn't exist. 
          Maybe it wandered off to another event.
        </p>

        <Link to="/">
          <Button variant="primary" className="text-lg px-8 py-4">
            <Home className="w-5 h-5 inline mr-2" />
            Back to Home
          </Button>
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
