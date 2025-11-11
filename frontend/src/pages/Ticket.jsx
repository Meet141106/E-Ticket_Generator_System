import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import html2pdf from 'html2pdf.js';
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

  const downloadTicket = () => {
    try {
      toast.loading('Opening print dialog...');
      
      // Add print-specific styles
      const style = document.createElement('style');
      style.id = 'print-styles';
      style.innerHTML = `
        @media print {
          body * {
            visibility: hidden;
          }
          #ticket-container, #ticket-container * {
            visibility: visible;
          }
          #ticket-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
          img {
            display: block !important;
            visibility: visible !important;
            opacity: 1 !important;
          }
        }
        @page {
          size: A4;
          margin: 20mm;
        }
      `;
      document.head.appendChild(style);
      
      // Set the ID on the ticket container
      const element = ticketRef.current;
      element.id = 'ticket-container';
      
      // Trigger print
      setTimeout(() => {
        window.print();
        
        // Remove print styles after printing
        setTimeout(() => {
          const printStyle = document.getElementById('print-styles');
          if (printStyle) {
            printStyle.remove();
          }
          toast.dismiss();
          toast.success('Print dialog opened! Save as PDF or print.', { duration: 4000 });
        }, 500);
      }, 100);
      
    } catch (error) {
      console.error('❌ Print error:', error);
      toast.dismiss();
      toast.error('Failed to open print dialog.');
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
              <div className="inline-block p-3 sm:p-4 bg-white rounded-xl">
                <img 
                  src={ticket.qrCodeURL} 
                  alt="QR Code" 
                  className="w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 mx-auto"
                  style={{ display: 'block', maxWidth: '100%', height: 'auto' }}
                />
              </div>
              <p className="mt-3 sm:mt-4 text-lg sm:text-xl md:text-2xl font-bold text-blue-400 break-all px-2" style={{ color: '#60a5fa' }}>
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
        <div className="mt-6 sm:mt-8 text-center px-4 no-print">
          <Button 
            onClick={downloadTicket}
            variant="primary"
            className="text-base sm:text-lg px-6 sm:px-8 py-3 sm:py-4 w-full sm:w-auto"
          >
            <Download className="w-4 h-4 sm:w-5 sm:h-5 inline mr-2" />
            Download / Print Ticket
          </Button>
          <p className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-400">
            Click to save as PDF or print your ticket
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default Ticket;
