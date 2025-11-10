import { useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Search, CheckCircle, XCircle, Camera, Keyboard } from 'lucide-react';
import { API_ENDPOINTS } from '../config';
import Card from '../components/Card';
import Button from '../components/Button';
import QRScanner from '../components/QRScanner';

const Verify = () => {
  const [ticketID, setTicketID] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showScanner, setShowScanner] = useState(false);
  const [verificationMode, setVerificationMode] = useState('manual'); // 'manual' or 'scan'

  const verifyTicket = async (id) => {
    if (!id || !id.trim()) {
      toast.error('Invalid ticket ID');
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await axios.get(API_ENDPOINTS.TICKET(id.trim()));
      setResult({
        valid: true,
        data: response.data.data
      });
      toast.success('Ticket verified successfully!', { icon: '✅' });
    } catch (error) {
      setResult({
        valid: false,
        message: error.response?.data?.message || 'Ticket not found'
      });
      toast.error('Ticket verification failed', { icon: '❌' });
      console.error('Verify error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleManualVerify = async (e) => {
    e.preventDefault();
    await verifyTicket(ticketID);
  };

  const handleQRScan = (scannedData) => {
    console.log('Scanned QR data:', scannedData);
    setShowScanner(false);
    setTicketID(scannedData);
    verifyTicket(scannedData);
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div
        className="max-w-2xl mx-auto"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-8">
          <motion.div
            className="inline-block mb-4"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Search className="w-16 h-16 text-neon-blue mx-auto" />
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2 gradient-text px-4">
            Verify Ticket
          </h1>
          <p className="text-sm sm:text-base text-gray-400 px-4">
            Choose your preferred verification method
          </p>
        </div>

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

        <Card>
          {verificationMode === 'manual' ? (
            <form onSubmit={handleManualVerify}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-200">
                    Ticket ID
                  </label>
                  <input
                    type="text"
                    value={ticketID}
                    onChange={(e) => setTicketID(e.target.value.toUpperCase())}
                    placeholder="Enter Ticket ID (e.g., EVT-2025-ABC123)"
                    className="input-field w-full"
                    disabled={loading}
                  />
                </div>
                <Button type="submit" variant="primary" className="w-full" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify Ticket'}
                </Button>
              </div>
            </form>
          ) : (
            <div className="text-center py-8">
              <Camera className="w-16 h-16 text-neon-purple mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">QR Code Scanner</h3>
              <p className="text-gray-400 mb-6">
                Click the button below to open your camera and scan the QR code on the ticket
              </p>
              <Button
                onClick={() => setShowScanner(true)}
                variant="primary"
                className="w-full sm:w-auto"
              >
                <Camera className="w-5 h-5 inline mr-2" />
                Open Camera Scanner
              </Button>
              <p className="text-xs text-gray-500 mt-4">
                Make sure to allow camera permissions when prompted
              </p>
            </div>
          )}

          {result && (
            <motion.div
              className="mt-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {result.valid ? (
                <div className="glass-effect-dark p-6 rounded-lg border-2 border-green-500">
                  <div className="flex items-center space-x-3 mb-4">
                    <CheckCircle className="w-8 h-8 text-green-400" />
                    <h3 className="text-2xl font-bold text-green-400">Valid Ticket</h3>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-400">Ticket ID</p>
                      <p className="text-lg font-mono text-neon-blue">{result.data.ticketID}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Attendee Name</p>
                      <p className="text-lg font-semibold">{result.data.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Event</p>
                      <p className="text-lg">{result.data.event.name}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Event Date</p>
                      <p className="text-lg">
                        {new Date(result.data.event.date).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Location</p>
                      <p className="text-lg">{result.data.event.location}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">Status</p>
                      <p className="text-lg">
                        {result.data.isVerified ? (
                          <span className="text-green-400">✓ Verified</span>
                        ) : (
                          <span className="text-yellow-400">⏳ Pending Verification</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="glass-effect-dark p-6 rounded-lg border-2 border-red-500">
                  <div className="flex items-center space-x-3">
                    <XCircle className="w-8 h-8 text-red-400" />
                    <div>
                      <h3 className="text-2xl font-bold text-red-400">Invalid Ticket</h3>
                      <p className="text-gray-400 mt-2">{result.message}</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </Card>

        <div className="mt-8 text-center text-sm text-gray-400">
          <p>This verification is for informational purposes.</p>
          <p>Official verification is done by event staff at the venue.</p>
        </div>
      </motion.div>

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

export default Verify;
