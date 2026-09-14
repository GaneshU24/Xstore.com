const SupportTicket = require('../models/SupportTicket');
function userId(req) { return req.user?.userId || req.user?.id || req.user?._id; }
async function createTicket(req, res) { try { const { issueType, orderId, description, priority } = req.body || {}; if (!issueType || !description?.trim()) return res.status(400).json({ success: false, message: 'issueType and description are required' }); const ticket = await SupportTicket.create({ customer: userId(req), order: orderId || undefined, issueType, description: description.trim(), priority: ['low', 'normal', 'high'].includes(priority) ? priority : 'normal' }); return res.status(201).json({ success: true, ticket }); } catch (error) { return res.status(400).json({ success: false, message: error.message }); } }
async function myTickets(req, res) { const tickets = await SupportTicket.find({ customer: userId(req) }).sort({ createdAt: -1 }); return res.json({ success: true, tickets }); }
module.exports = { createTicket, myTickets };
