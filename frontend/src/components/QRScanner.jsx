import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const QRScanner = ({ onScan, onClose }) => {
  const [hasPermission, setHasPermission] = useState(null);
  const [error, setError] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const scanIntervalRef = useRef(null);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setError(null);
      setHasPermission(null);
      
      console.log('🎥 Requesting camera access...');
      
      // Check if mediaDevices is supported
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API not supported in this browser');
      }
      
      // Try with back camera first (for mobile)
      let stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { 
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
        console.log('✅ Got back camera stream');
      } catch (backCameraError) {
        console.log('⚠️ Back camera failed, trying any camera...');
        // Fallback to any available camera
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        });
        console.log('✅ Got camera stream');
      }

      if (!stream) {
        throw new Error('Failed to get camera stream');
      }

      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', true);
        videoRef.current.setAttribute('autoplay', true);
        videoRef.current.setAttribute('muted', true);
        
        // Wait for video to be ready
        await new Promise((resolve, reject) => {
          videoRef.current.onloadedmetadata = () => {
            console.log('✅ Video metadata loaded');
            resolve();
          };
          videoRef.current.onerror = (err) => {
            console.error('❌ Video error:', err);
            reject(new Error('Video failed to load'));
          };
          
          // Timeout after 10 seconds
          setTimeout(() => reject(new Error('Camera timeout')), 10000);
        });
        
        await videoRef.current.play();
        console.log('✅ Video playing');
        
        setHasPermission(true);
        setIsScanning(true);
        toast.success('Camera started successfully!', { icon: '📸' });
        
        // Start scanning after a short delay
        setTimeout(() => {
          scanIntervalRef.current = setInterval(scanQRCode, 500);
          console.log('✅ QR scanning started');
        }, 500);
      }
    } catch (err) {
      console.error('❌ Camera error:', err);
      setHasPermission(false);
      
      let errorMessage = 'Unable to access camera';
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage = 'Camera permission denied. Please allow camera access in your browser settings.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage = 'No camera found on this device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage = 'Camera is already in use by another application.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast.error(errorMessage, { duration: 5000 });
    }
  };

  const stopCamera = () => {
    setIsScanning(false);
    
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
    }
    
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const scanQRCode = async () => {
    if (!videoRef.current || !canvasRef.current || !isScanning) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    if (canvas.width === 0 || canvas.height === 0) return;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    try {
      // Get image data
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      
      // Use jsQR library to decode QR code
      const code = window.jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'dontInvert',
      });

      if (code && code.data) {
        // QR code detected!
        console.log('QR Code detected:', code.data);
        
        // Stop scanning
        stopCamera();
        
        // Vibrate if supported
        if (navigator.vibrate) {
          navigator.vibrate(200);
        }
        
        // Call the onScan callback with the ticket ID
        toast.success('QR Code scanned successfully!', { icon: '📸' });
        onScan(code.data);
      }
    } catch (err) {
      console.error('QR scan error:', err);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="relative w-full max-w-lg mx-4"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
        >
          {/* Close Button */}
          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="absolute top-4 right-4 z-10 p-2 bg-red-500/80 hover:bg-red-600 rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-white" />
          </button>

          {/* Scanner Card */}
          <div className="glass-effect rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-center">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <Camera className="w-6 h-6 text-white" />
                <h2 className="text-xl font-bold text-white">Scan QR Code</h2>
              </div>
              <p className="text-sm text-white/80">
                Position the QR code within the frame
              </p>
            </div>

            {/* Camera View */}
            <div className="relative bg-black aspect-square">
              {hasPermission === null && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                    <p>Requesting camera access...</p>
                  </div>
                </div>
              )}

              {hasPermission === false && (
                <div className="absolute inset-0 flex items-center justify-center p-6">
                  <div className="text-center text-white">
                    <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Camera Access Denied</h3>
                    <p className="text-sm text-gray-300 mb-4">{error}</p>
                    <button
                      onClick={startCamera}
                      className="btn-primary"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              )}

              {hasPermission && (
                <>
                  <video
                    ref={videoRef}
                    className="w-full h-full object-cover"
                    playsInline
                    muted
                  />
                  
                  {/* Scanning Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    {/* Corner Markers */}
                    <div className="relative w-64 h-64">
                      {/* Top Left */}
                      <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-neon-blue"></div>
                      {/* Top Right */}
                      <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-neon-blue"></div>
                      {/* Bottom Left */}
                      <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-neon-blue"></div>
                      {/* Bottom Right */}
                      <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-neon-blue"></div>
                      
                      {/* Scanning Line */}
                      <motion.div
                        className="absolute left-0 right-0 h-0.5 bg-neon-blue shadow-lg shadow-neon-blue"
                        animate={{ top: ['0%', '100%'] }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'linear'
                        }}
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Hidden canvas for QR processing */}
              <canvas ref={canvasRef} className="hidden" />
            </div>

            {/* Footer */}
            <div className="p-4 text-center">
              <p className="text-sm text-gray-400">
                {isScanning ? (
                  <span className="flex items-center justify-center space-x-2">
                    <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                    <span>Scanning for QR code...</span>
                  </span>
                ) : (
                  'Camera initializing...'
                )}
              </p>
            </div>
          </div>

          {/* Instructions */}
          <div className="mt-4 text-center text-sm text-gray-400">
            <p>• Hold your device steady</p>
            <p>• Ensure good lighting</p>
            <p>• Keep QR code within the frame</p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default QRScanner;
