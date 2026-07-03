const mongoose = require('mongoose');

const ExerciseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  sets: { type: Number, required: true },
  reps: { type: Number, required: true },
  weight: { type: Number, required: true }, // In kg/lbs
  notes: { type: String }
});

const WorkoutRoutineSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  routineName: { type: String, required: true }, // e.g., "Push Day", "Morning Cardio"
  category: { type: String, enum: ['Strength', 'Cardio', 'Flexibility', 'HIIT'], required: true },
  tags: [{ type: String }], // e.g., ["Chest", "Triceps"]
  exercises: [ExerciseSchema], // Array of exercises inside this routine
  date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('WorkoutRoutine', WorkoutRoutineSchema);