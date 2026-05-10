const express = require('express');
const Book = require('../models/Book');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Get all books, optionally filtered by department and semester, sorted by newest
router.get('/', async (req, res) => {
  try {
    const { department, semester, search } = req.query;
    let query = {};

    if (department) query.department = new RegExp(department, 'i');
    if (semester) query.semester = Number(semester);
    if (search) {
      query.$or = [
        { title: new RegExp(search, 'i') },
        { author: new RegExp(search, 'i') }
      ];
    }

    const books = await Book.find(query).sort({ createdAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Get a single book by ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate('owner', 'name email');
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Add a new book (Protected)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, author, department, semester, description, coverImage, price } = req.body;
    
    const newBook = new Book({
      title,
      author,
      department,
      semester,
      description,
      coverImage: coverImage || undefined, // will use default if not provided
      price: price || 0,
      owner: req.user.userId,
      totalCopies: 1,
      availableCopies: 1
    });

    await newBook.save();
    res.status(201).json(newBook);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Update a book (Protected - only owner can edit)
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    // Check if the user is the owner
    if (book.owner.toString() !== req.user.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this book' });
    }

    const updatedBook = await Book.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );
    res.json(updatedBook);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Seed some initial books (for testing purposes)
router.post('/seed', async (req, res) => {
  try {
    const count = await Book.countDocuments();
    if (count > 0) return res.json({ message: 'Books already seeded' });

    const seedBooks = [
      {
        title: 'Introduction to Algorithms',
        author: 'Thomas H. Cormen',
        department: 'Computer Science',
        semester: 3,
        description: 'A comprehensive study of algorithms.',
        totalCopies: 5,
        availableCopies: 5,
        price: 45,
        coverImage: 'https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?auto=format&fit=crop&q=80&w=400'
      },
      {
        title: 'Database System Concepts',
        author: 'Abraham Silberschatz',
        department: 'Computer Science',
        semester: 4,
        description: 'Fundamentals of database management.',
        totalCopies: 3,
        availableCopies: 2,
        price: 55,
        coverImage: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&q=80&w=400'
      },
      {
        title: 'Engineering Mathematics',
        author: 'K.A. Stroud',
        department: 'General Engineering',
        semester: 1,
        description: 'Essential mathematics for engineering students.',
        totalCopies: 10,
        availableCopies: 8,
        price: 35,
        coverImage: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=400'
      }
    ];

    await Book.insertMany(seedBooks);
    res.json({ message: 'Seeded successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
