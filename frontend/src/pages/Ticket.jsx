import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast from 'react-hot-toast';
import { Download, CheckCircle, Calendar, MapPin, Mail, Phone } from 'lucide-react';
import { API_ENDPOINTS } from '../config';
import Card from '../components/Card';
import Button from '../components/Button';
import Loader from '../components/Loader';

const Ticket = () => {
  const { ticketID } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const ticketRef = useRef();

  useEffect(() => {
    fetchTicket();
  }, [ticketID]);

  const fetchTicket = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.TICKET(ticketID));
      setTicket(response.data.data);
      toast.success('Ticket loaded successfully!', { icon: '🎫' });
    } catch (error) {
      toast.error('Ticket not found');
      console.error('Error fetching ticket:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadTicket = async () => {
    try {
      const loadingToast = toast.loading('Preparing ticket for download...');
      
      const element = ticketRef.current;
      
      // Wait for all images to load completely
      const images = element.getElementsByTagName('img');
      console.log(`📸 Found ${images.length} images to load`);
      
      await Promise.all(
        Array.from(images).map((img, index) => {
          return new Promise((resolve, reject) => {
            if (img.complete && img.naturalHeight !== 0) {
              console.log(`✅ Image ${index + 1} already loaded`);
              resolve();
            } else {
              console.log(`⏳ Waiting for image ${index + 1} to load...`);
              img.onload = () => {
                console.log(`✅ Image ${index + 1} loaded successfully`);
                resolve();
              };
              img.onerror = (err) => {
                console.error(`❌ Image ${index + 1} failed to load:`, err);
                resolve(); // Continue even if image fails
              };
              // Force reload if not loaded
              if (!img.src) {
                reject(new Error('Image source is empty'));
              }
            }
          });
        })
      );

      // Additional delay to ensure rendering is complete
      toast.loading('Generating PDF...', { id: loadingToast });
      await new Promise(resolve => setTimeout(resolve, 500));

      console.log('📄 Starting PDF generation...');
      
      const canvas = await html2canvas(element, {
        scale: 3,
        backgroundColor: '#1e1b4b',
        useCORS: true,
        allowTaint: true,
        logging: true,
        width: element.scrollWidth,
        height: element.scrollHeight,
        onclone: (clonedDoc) => {
          // Ensure QR code is visible in cloned document
          const clonedImages = clonedDoc.getElementsByTagName('img');
          Array.from(clonedImages).forEach(img => {
            img.style.display = 'block';
            img.style.visibility = 'visible';
          });
        }
      });

      console.log(`✅ Canvas created: ${canvas.width}x${canvas.height}`);

      const imgData = canvas.toDataURL('image/png', 1.0);
      
      // A4 size in mm
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 10;

      pdf.addImage(
        imgData, 
        'PNG', 
        imgX, 
        imgY, 
        imgWidth * ratio, 
        imgHeight * ratio
      );
      
      pdf.save(`E-Ticket-${ticket.ticketID}.pdf`);
      
      console.log('✅ PDF saved successfully!');
      
      toast.dismiss(loadingToast);
      toast.success('Ticket downloaded successfully! 📥', { duration: 3000 });
    } catch (error) {
      console.error('❌ PDF generation error:', error);
      toast.dismiss();
      toast.error('Failed to download ticket. Please try again.');
    }
  };

  if (loading) {
    return <Loader fullScreen text="Loading ticket..." />;
  }

  if (!ticket) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-3xl font-bold text-red-400 mb-4">Ticket Not Found</h1>
        <p className="text-gray-400">The ticket ID you're looking for doesn't exist.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 sm:py-12">
      <motion.div
        className="max-w-3xl mx-auto"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="text-center mb-6 sm:mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
          >
            <CheckCircle className="w-16 h-16 sm:w-20 sm:h-20 text-green-400 mx-auto mb-3 sm:mb-4" />
          </motion.div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 gradient-text px-4">
            Registration Successful!
          </h1>
          <p className="text-sm sm:text-base text-gray-400 px-4">Your e-ticket has been generated</p>
        </div>

        <div ref={ticketRef}>
          <Card className="bg-gradient-to-br from-blue-900/40 to-purple-900/40 p-4 sm:p-6 md:p-8">
            {/* Ticket Header */}
            <div className="text-center mb-4 sm:mb-6 pb-4 sm:pb-6 border-b border-white/20">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-2 px-2">{ticket.event.name}</h2>
              <div className="flex flex-col sm:flex-row items-center justify-center sm:space-x-4 space-y-2 sm:space-y-0 text-gray-300 text-sm sm:text-base">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-4 h-4" />
                  <span>
                    {new Date(ticket.event.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4" />
                  <span>{ticket.event.location}</span>
                </div>
              </div>
            </div>

            {/* QR Code Section */}
            <div className="text-center mb-4 sm:mb-6">
              <motion.div
                className="inline-block p-3 sm:p-4 bg-white rounded-xl"
                whileHover={{ scale: 1.05 }}
              >
                <img 
                  src={ticket.qrCodeURL} 
                  alt="QR Code" 
                  className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 mx-auto"
                  crossOrigin="anonymous"
                />
              </motion.div>
              <p className="mt-3 sm:mt-4 text-lg sm:text-xl md:text-2xl font-bold gradient-text break-all px-2">
                {ticket.ticketID}
              </p>
              <p className="text-xs sm:text-sm text-gray-400 mt-1 px-2">Scan this QR code at the venue</p>
            </div>

            {/* Attendee Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 p-4 sm:p-6 glass-effect-dark rounded-lg">
              <div>
                <p className="text-xs sm:text-sm text-gray-400 mb-1">Attendee Name</p>
                <p className="text-sm sm:text-base md:text-lg font-semibold break-words">{ticket.name}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-400 mb-1">Ticket Status</p>
                <p className="text-sm sm:text-base md:text-lg font-semibold flex items-center">
                  {ticket.isVerified ? (
                    <span className="text-green-400">✓ Verified</span>
                  ) : (
                    <span className="text-yellow-400">⏳ Pending</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-400 mb-1 flex items-center space-x-1">
                  <Mail className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Email</span>
                </p>
                <p className="text-sm sm:text-base md:text-lg font-semibold break-all">{ticket.email}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm text-gray-400 mb-1 flex items-center space-x-1">
                  <Phone className="w-3 h-3 sm:w-4 sm:h-4" />
                  <span>Phone</span>
                </p>
                <p className="text-sm sm:text-base md:text-lg font-semibold">{ticket.phone}</p>
              </div>
            </div>

            {/* Event Description */}
            {ticket.event.description && (
              <div className="mt-4 sm:mt-6 p-3 sm:p-4 glass-effect-dark rounded-lg">
                <p className="text-xs sm:text-sm text-gray-400 mb-2">Event Description</p>
                <p className="text-sm sm:text-base text-gray-300">{ticket.event.description}</p>
              </div>
            )}
          </Card>
        </div>

        {/* Download Button */}
        <div className="mt-6 sm:mt-8 text-center px-4">
          <Button 
            onClick={downloadTicket}
            variant="primary"
            className="text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto"
          >
            <Download className="w-4 h-4 sm:w-5 sm:h-5 inline mr-2" />
            Download Ticket as PDF
          </Button>
          <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-400">
            Save this ticket or take a screenshot for entry
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Ticket;
