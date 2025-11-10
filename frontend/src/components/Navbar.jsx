import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Ticket, LogOut, Menu, X } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = location.pathname.startsWith('/admin');
  const token = localStorage.getItem('adminToken');

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
    setIsOpen(false);
  };

  const closeMenu = () => setIsOpen(false);

  return (
    <motion.nav
      className="glass-effect sticky top-0 z-50 border-b border-white/10 backdrop-blur-xl"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 z-50" onClick={closeMenu}>
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <Ticket className="w-7 h-7 sm:w-8 sm:h-8 text-neon-blue" />
            </motion.div>
            <span className="text-lg sm:text-xl font-bold gradient-text">E-Ticket System</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-6">
            {!isAdmin ? (
              <>
                <Link to="/" className="hover:text-neon-blue transition-colors font-medium">
                  Home
                </Link>
                <Link to="/register" className="hover:text-neon-blue transition-colors font-medium">
                  Register
                </Link>
                <Link to="/verify" className="hover:text-neon-blue transition-colors font-medium">
                  Verify
                </Link>
                <Link to="/admin/login" className="btn-secondary text-sm py-2 px-4">
                  Admin Login
                </Link>
              </>
            ) : (
              <>
                {token && (
                  <>
                    <Link to="/admin/dashboard" className="hover:text-neon-blue transition-colors font-medium">
                      Dashboard
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-2 hover:text-red-400 transition-colors font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Logout</span>
                    </button>
                  </>
                )}
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden z-50 p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            {isOpen ? (
              <X className="w-6 h-6 text-neon-blue" />
            ) : (
              <Menu className="w-6 h-6 text-neon-blue" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden overflow-hidden"
            >
              <div className="flex flex-col space-y-4 pt-6 pb-4">
                {!isAdmin ? (
                  <>
                    <Link
                      to="/"
                      onClick={closeMenu}
                      className="hover:text-neon-blue transition-colors font-medium py-2 px-4 hover:bg-white/5 rounded-lg"
                    >
                      Home
                    </Link>
                    <Link
                      to="/register"
                      onClick={closeMenu}
                      className="hover:text-neon-blue transition-colors font-medium py-2 px-4 hover:bg-white/5 rounded-lg"
                    >
                      Register
                    </Link>
                    <Link
                      to="/verify"
                      onClick={closeMenu}
                      className="hover:text-neon-blue transition-colors font-medium py-2 px-4 hover:bg-white/5 rounded-lg"
                    >
                      Verify
                    </Link>
                    <Link
                      to="/admin/login"
                      onClick={closeMenu}
                      className="btn-secondary text-sm py-3 text-center"
                    >
                      Admin Login
                    </Link>
                  </>
                ) : (
                  <>
                    {token && (
                      <>
                        <Link
                          to="/admin/dashboard"
                          onClick={closeMenu}
                          className="hover:text-neon-blue transition-colors font-medium py-2 px-4 hover:bg-white/5 rounded-lg"
                        >
                          Dashboard
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="flex items-center space-x-2 hover:text-red-400 transition-colors font-medium py-2 px-4 hover:bg-white/5 rounded-lg text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Logout</span>
                        </button>
                      </>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
};

export default Navbar;
