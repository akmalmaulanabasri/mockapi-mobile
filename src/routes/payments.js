const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { load, save, update } = require('../services/datastore');
const { successResponse, errorResponse } = require('../utils/response');

const router = express.Router();

router.post('/checkout', async (req, res) => {
  const { billIds, method, callbackUrl } = req.body;
  
  if (!billIds || !Array.isArray(billIds) || billIds.length === 0 || !method) {
      return errorResponse(res, 'VALIDATION_ERROR', 'billIds and method are required', 400);
  }

  // Calculate amount
  const bills = await load('bills.json');
  let totalAmount = 0;
  for (const id of billIds) {
      const bill = bills.find(b => b.id === id);
      if (!bill) {
          return errorResponse(res, 'VALIDATION_ERROR', `Bill ${id} not found`, 400);
      }
      totalAmount += bill.amount;
  }

  const paymentId = `pay_${uuidv4()}`;
  // Expires in 24 hours
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); 

  const payment = {
    paymentId,
    amount: totalAmount,
    method,
    virtualAccount: "1234567890123", // Mock VA
    expiresAt,
    status: 'pending',
    billIds,
    createdAt: new Date().toISOString()
  };

  const payments = await load('payments.json');
  payments.push(payment);
  await save('payments.json', payments);

  return res.status(201).json({
    data: {
        paymentId,
        amount: totalAmount,
        method,
        virtualAccount: payment.virtualAccount,
        expiresAt,
        qrisPayload: null
    }
  });
});

router.get('/:paymentId', async (req, res) => {
    const { paymentId } = req.params;
    const payments = await load('payments.json');
    let payment = payments.find(p => p.paymentId === paymentId);
    
    if (!payment) {
        return errorResponse(res, 'NOT_FOUND', 'Payment not found', 404);
    }
    
    // Check expiry
    if (payment.status === 'pending' && new Date() > new Date(payment.expiresAt)) {
        payment.status = 'expired';
        await update('payments.json', p => p.paymentId === paymentId, () => payment);
    }
    
    return successResponse(res, {
        paymentId: payment.paymentId,
        status: payment.status,
        paidAt: payment.paidAt || null
    });
});

router.post('/:paymentId/cancel', async (req, res) => {
    const { paymentId } = req.params;
    const payments = await load('payments.json');
    const index = payments.findIndex(p => p.paymentId === paymentId);
    
    if (index === -1) {
        return errorResponse(res, 'NOT_FOUND', 'Payment not found', 404);
    }
    
    const payment = payments[index];
    
    payment.status = 'failed'; 
    await update('payments.json', p => p.paymentId === paymentId, () => payment);
    
    return res.status(204).send();
});

module.exports = router;
