import { motion } from 'framer-motion';
import { Github, Twitter, Linkedin, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <motion.footer
      className="glass-effect-dark mt-12 sm:mt-16 md:mt-20 border-t border-white/10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
    >
      <div className="container mx-auto px-4 py-6 sm:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="text-center sm:text-left">
            <h3 className="text-lg sm:text-xl font-bold gradient-text mb-3 sm:mb-4">E-Ticket System</h3>
            <p className="text-sm sm:text-base text-gray-400">
              Modern event ticketing solution with QR code generation and verification.
            </p>
          </div>

          <div className="text-center sm:text-left">
            <h4 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm sm:text-base text-gray-400">
              <li><a href="/" className="hover:text-neon-blue transition-colors">Home</a></li>
              <li><a href="/register" className="hover:text-neon-blue transition-colors">Register</a></li>
              <li><a href="/verify" className="hover:text-neon-blue transition-colors">Verify Ticket</a></li>
              <li><a href="/admin/login" className="hover:text-neon-blue transition-colors">Admin</a></li>
            </ul>
          </div>

          <div className="text-center sm:text-left sm:col-span-2 md:col-span-1">
            <h4 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Connect</h4>
            <div className="flex space-x-4 justify-center sm:justify-start">
              <motion.a
                href="#"
                className="text-gray-400 hover:text-neon-blue transition-colors"
                whileHover={{ scale: 1.2 }}
              >
                <Github className="w-5 h-5 sm:w-6 sm:h-6" />
              </motion.a>
              <motion.a
                href="#"
                className="text-gray-400 hover:text-neon-blue transition-colors"
                whileHover={{ scale: 1.2 }}
              >
                <Twitter className="w-5 h-5 sm:w-6 sm:h-6" />
              </motion.a>
              <motion.a
                href="#"
                className="text-gray-400 hover:text-neon-blue transition-colors"
                whileHover={{ scale: 1.2 }}
              >
                <Linkedin className="w-5 h-5 sm:w-6 sm:h-6" />
              </motion.a>
              <motion.a
                href="#"
                className="text-gray-400 hover:text-neon-blue transition-colors"
                whileHover={{ scale: 1.2 }}
              >
                <Mail className="w-5 h-5 sm:w-6 sm:h-6" />
              </motion.a>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-6 sm:mt-8 pt-6 sm:pt-8 text-center text-xs sm:text-sm text-gray-400">
          <p>&copy; {new Date().getFullYear()} E-Ticket System. All rights reserved.</p>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
