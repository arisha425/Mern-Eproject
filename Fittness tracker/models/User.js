const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Encrypted with bcrypt
  age: { type: Number },
  gender: { type: String, enum: ['Male', 'Female', 'Other'] },
  weight: { type: Number }, // In kg
  height: { type: Number }, // In cm
  bmi: { type: Number },     // Automatic calculate hoga
  fitnessGoal: { type: String, enum: ['Weight Loss', 'Muscle Gain', 'Stay Fit'] },
  profilePic: { type: String, default: "" }
}, { timestamps: true });


module.exports = mongoose.model('User', UserSchema);