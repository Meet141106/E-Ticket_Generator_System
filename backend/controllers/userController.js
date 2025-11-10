import User from '../models/User.js';
import Event from '../models/Event.js';
import QRCode from 'qrcode';
import generateTicketID from '../utils/generateTicketID.js';

// @desc    Register user and generate ticket
// @route   POST /api/register
// @access  Public
export const registerUser = async (req, res) => {
  try {
    const { name, email, phone, event } = req.body;

    // Validate input
    if (!name || !email || !phone || !event) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if event exists
    const eventExists = await Event.findById(event);
    if (!eventExists) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Check if user already registered for this event
    const existingUser = await User.findOne({ email, event });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this event',
        ticketID: existingUser.ticketID
      });
    }

    // Generate unique ticket ID
    let ticketID;
    let isUnique = false;
    while (!isUnique) {
      ticketID = generateTicketID();
      const existingTicket = await User.findOne({ ticketID });
      if (!existingTicket) {
        isUnique = true;
      }
    }

    // Generate QR code
    const qrCodeURL = await QRCode.toDataURL(ticketID);

    // Create user
    const user = await User.create({
      name,
      email,
      phone,
      event,
      ticketID,
      qrCodeURL
    });

    // Populate event details
    await user.populate('event');

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        ticketID: user.ticketID,
        qrCodeURL: user.qrCodeURL,
        name: user.name,
        email: user.email,
        phone: user.phone,
        event: user.event,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
};

// @desc    Get ticket details
// @route   GET /api/ticket/:ticketID
// @access  Public
export const getTicket = async (req, res) => {
  try {
    const { ticketID } = req.params;

    const user = await User.findOne({ ticketID }).populate('event');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        ticketID: user.ticketID,
        qrCodeURL: user.qrCodeURL,
        name: user.name,
        email: user.email,
        phone: user.phone,
        event: user.event,
        isVerified: user.isVerified,
        verifiedAt: user.verifiedAt,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
