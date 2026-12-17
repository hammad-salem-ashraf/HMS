const express = require('express');
const router = express.Router();
const {
  getInvoices,
  getInvoiceById,
  createInvoice,
  recordPayment,
  getFinancialStats,
} = require('../controllers/billingController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/stats', protect, authorize('Admin', 'Receptionist'), getFinancialStats);
router.get('/invoices', protect, getInvoices);
router.get('/invoices/:id', protect, getInvoiceById);
router.post('/invoices', protect, authorize('Admin', 'Receptionist'), createInvoice);
router.put('/invoices/:id/pay', protect, authorize('Admin', 'Receptionist'), recordPayment);
router.put('/invoices/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { Invoice } = require('../models');
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    await invoice.update(req.body);
    res.json({ success: true, data: invoice, message: 'Invoice updated successfully' });
  } catch (error) {
    next(error);
  }
});
router.delete('/invoices/:id', protect, authorize('Admin'), async (req, res, next) => {
  try {
    const { Invoice } = require('../models');
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    await invoice.destroy();
    res.json({ success: true, message: 'Invoice deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
