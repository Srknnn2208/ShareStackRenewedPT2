const express = require('express');
const Transaction = require('../models/Transaction');
const Book = require('../models/Book');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Create a new buy request (Transaction)
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { bookId } = req.body;
    const buyerId = req.user.userId;

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    if (book.owner.toString() === buyerId) {
      return res.status(400).json({ message: 'You cannot buy your own book' });
    }

    // Check if a transaction already exists between this buyer and book
    const existingTx = await Transaction.findOne({ book: bookId, buyer: buyerId, status: 'pending' });
    if (existingTx) {
      return res.status(400).json({ message: 'Buy request already sent' });
    }

    const newTransaction = new Transaction({
      book: bookId,
      buyer: buyerId,
      seller: book.owner
    });

    await newTransaction.save();
    res.status(201).json(newTransaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all transactions for a user (Incoming and Outgoing)
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const transactions = await Transaction.find({
      $or: [{ buyer: userId }, { seller: userId }]
    })
    .populate('book')
    .populate('buyer', 'name email')
    .populate('seller', 'name email')
    .sort('-createdAt');
    
    res.json(transactions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get specific transaction
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('book')
      .populate('buyer', 'name email')
      .populate('seller', 'name email')
      .populate('messages.sender', 'name');
      
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    
    // Ensure user is part of transaction
    if (transaction.buyer._id.toString() !== req.user.userId && transaction.seller._id.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    res.json(transaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add a message to chat
router.post('/:id/message', authMiddleware, async (req, res) => {
  try {
    const { text } = req.body;
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    
    if (transaction.buyer.toString() !== req.user.userId && transaction.seller.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const isSeller = transaction.seller.toString() === req.user.userId;
    if (isSeller) {
      transaction.buyerHasRead = false;
      transaction.sellerHasRead = true;
    } else {
      transaction.sellerHasRead = false;
      transaction.buyerHasRead = true;
    }

    transaction.messages.push({
      sender: req.user.userId,
      text
    });

    await transaction.save();
    res.json(transaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark transaction as read by the current user
router.post('/:id/read', authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    
    if (transaction.seller.toString() === req.user.userId) {
      transaction.sellerHasRead = true;
    } else if (transaction.buyer.toString() === req.user.userId) {
      transaction.buyerHasRead = true;
    } else {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await transaction.save();
    res.json({ message: 'Marked as read' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark as sold and delete book but keep transaction
router.post('/:id/complete', authMiddleware, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    
    // Only seller can mark as sold
    if (transaction.seller.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized. Only seller can mark as sold.' });
    }

    const bookId = transaction.book;

    // Delete the book
    if (bookId) {
      await Book.findByIdAndDelete(bookId);

      // Remove book from all users' wishlists
      await User.updateMany(
        { wishlist: bookId },
        { $pull: { wishlist: bookId } }
      );
      
      // Cancel all OTHER pending transactions for this book
      await Transaction.updateMany(
        { book: bookId, _id: { $ne: transaction._id } },
        { $set: { status: 'cancelled' } }
      );
    }

    // Mark THIS transaction as sold instead of deleting it
    transaction.status = 'sold';
    await transaction.save();

    res.json({ message: 'Book marked as sold.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
