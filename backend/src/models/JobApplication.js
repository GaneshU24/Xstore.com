const mongoose = require('mongoose');
const jobApplicationSchema = new mongoose.Schema({ name: { type: String, required: true, trim: true }, email: { type: String, required: true, trim: true }, phone: { type: String, required: true, trim: true }, position: { type: String, required: true, trim: true }, message: { type: String, required: true, trim: true, maxlength: 4000 }, status: { type: String, enum: ['received', 'reviewing', 'rejected', 'accepted'], default: 'received' } }, { timestamps: true });
module.exports = mongoose.model('JobApplication', jobApplicationSchema);
