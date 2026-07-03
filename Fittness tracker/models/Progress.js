const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  weight: { type: Number, required: true }, // In kg
  bodyMeasurements: {
    chest: { type: Number }, // In inches/cm
    waist: { type: Number },
    arms: { type: Number }
  },
  performanceMetrics: {
    runTime5k: { type: String }, // e.g., "25:40"
    maxBenchPress: { type: Number } // In kg
  },
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Progress', ProgressSchema);