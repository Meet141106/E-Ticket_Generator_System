import Admin from '../models/Admin.js';
import User from '../models/User.js';
import Event from '../models/Event.js';
import generateToken from '../utils/generateToken.js';

// @desc    Admin login
// @route   POST /api/admin/login
// @access  Public
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Check if admin exists
    const admin = await Admin.findOne({ email });

    if (admin && (await admin.matchPassword(password))) {
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          id: admin._id,
          email: admin.email,
          token: generateToken(admin._id)
        }
      });
    } else {
      res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
};

// @desc    Get all registered users
// @route   GET /api/admin/users
// @access  Private (Admin)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().populate('event').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Verify ticket
// @route   GET /api/admin/verify/:ticketID
// @access  Private (Admin)
export const verifyTicket = async (req, res) => {
  try {
    const { ticketID } = req.params;

    const user = await User.findOne({ ticketID }).populate('event');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
        isValid: false
      });
    }

    // Mark as verified if not already
    if (!user.isVerified) {
      user.isVerified = true;
      user.verifiedAt = new Date();
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'Ticket is valid',
      isValid: true,
      data: {
        ticketID: user.ticketID,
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
    console.error('Verify ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Add new event
// @route   POST /api/admin/add-event
// @access  Private (Admin)
export const addEvent = async (req, res) => {
  try {
    const { name, date, location, description } = req.body;

    // Validate input
    if (!name || !date || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, date, and location'
      });
    }

    const event = await Event.create({
      name,
      date,
      location,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  } catch (error) {
    console.error('Add event error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all events
// @route   GET /api/admin/events
// @access  Private (Admin)
export const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1 });

    res.status(200).json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/stats
// @access  Private (Admin)
export const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalEvents = await Event.countDocuments();
    const verifiedTickets = await User.countDocuments({ isVerified: true });

    // Get registrations per event
    const eventStats = await User.aggregate([
      {
        $group: {
          _id: '$event',
          count: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'events',
          localField: '_id',
          foreignField: '_id',
          as: 'eventDetails'
        }
      },
      {
        $unwind: '$eventDetails'
      },
      {
        $project: {
          eventName: '$eventDetails.name',
          count: 1
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalEvents,
        verifiedTickets,
        eventStats
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
