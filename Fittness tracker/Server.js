const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User'); 
const WorkoutRoutine = require('./models/Workout'); 
const Nutrition = require('./models/Diet');
const Progress = require('./models/Progress');
const multer = require('multer');
const path = require('path');
const cors = require('cors');




const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/fitnessTracker')
  .then(() => console.log("MongoDB Connected..."))
  .catch(err => console.log("DB Connection Error: ", err));


  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Images is folder mein save hongi
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname)); // Unique naam ke liye time lagaya hai
    }
});

const upload = multer({ storage: storage });

// DIRECT REGISTER ROUTE (No controller/route folder headache)
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, age, gender, weight, height, fitnessGoal } = req.body;

        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: "User pehle se registered hai!" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const heightInMeters = height / 100;
        const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);

        user = new User({
          name, email, password: hashedPassword, age, gender, weight, height, bmi, fitnessGoal
        });

        await user.save();
        res.status(201).json({ message: "User successfully register ho gaya!" });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid Email ya Password!" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid Email ya Password!" });
        }

        // CRITICAL: Yahan 'user' key ke andar poora data bhejna zaroori hai!
        res.json({ 
            message: "Login Successfully!", 
            user: user 
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
app.get('/api/auth/profile', async (req, res) => {
    try {
        const { email } = req.query; // Email query parameter se le rahe hain

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "User not found!" });

        res.json({ user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/auth/upload-profile-pic', upload.single('profilePic'), async (req, res) => {
    try {
        const { email } = req.body; 
        
        if (!req.file) {
            return res.status(400).json({ message: "Koi file upload nahi hui!" });
        }

        // Image ka URL path
        const imagePath = `http://localhost:3000/uploads/${req.file.filename}`;

        // Database mein user ka email dhoond kar photo ka link save karna
        const user = await User.findOneAndUpdate(
            { email: email },
            { profilePic: imagePath },
            { new: true }
        );

        if (!user) return res.status(404).json({ message: "User nahi mila!" });

        res.json({ 
            message: "Profile picture successfully upload ho gayi!", 
            profilePic: user.profilePic 
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// =============================================
// PROFILE UPDATE ROUTE
// =============================================
app.put('/api/auth/profile', async (req, res) => {
    try {
        const { email, name, age, gender, weight, height, fitnessGoal } = req.body;
        
        const updateData = {};
        if (name) updateData.name = name;
        if (age) updateData.age = age;
        if (gender) updateData.gender = gender;
        if (weight) updateData.weight = weight;
        if (height) updateData.height = height;
        if (fitnessGoal) updateData.fitnessGoal = fitnessGoal;

        // BMI recalculate if weight or height changed
        if (weight && height) {
            const heightInMeters = height / 100;
            updateData.bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
        }

        const user = await User.findOneAndUpdate({ email }, updateData, { new: true });
        if (!user) return res.status(404).json({ message: "User not found!" });

        res.json({ message: "Profile updated successfully!", user });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// =============================================
// WORKOUT ROUTINE ROUTES (EXISTING)
// =============================================

// 1. Create Workout Routine (With Multiple Exercises)
app.post('/api/workout/routine', async (req, res) => {
  try {
    const { userId, routineName, category, tags, exercises } = req.body;
    const newRoutine = new WorkoutRoutine({ userId, routineName, category, tags, exercises });
    await newRoutine.save();
    res.json({ message: "Workout routine saved successfully! ", routine: newRoutine });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Read / Fetch All Routines of a User
app.get('/api/workout/routine/:userId', async (req, res) => {
  try {
    const routines = await WorkoutRoutine.find({ userId: req.params.userId }).sort({ date: -1 });
    res.json(routines);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Update Routine
app.put('/api/workout/routine/:id', async (req, res) => {
  try {
    const updatedRoutine = await WorkoutRoutine.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Routine updated successfully! 🔄", routine: updatedRoutine });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Delete Routine
app.delete('/api/workout/routine/:id', async (req, res) => {
  try {
    await WorkoutRoutine.findByIdAndDelete(req.params.id);
    res.json({ message: "Routine deleted permanently! 🗑️" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// =============================================
// NUTRITION / DIET ROUTES (NEW)
// =============================================

// 1. Create Nutrition Entry (Log a Meal)
app.post('/api/nutrition', async (req, res) => {
  try {
    const { userId, mealType, items } = req.body;
    const totalCalories = items.reduce((sum, item) => sum + Number(item.calories), 0);
    const newMeal = new Nutrition({ userId, mealType, items, totalCalories });
    await newMeal.save();
    res.json({ message: "Meal logged successfully! 🍽️", meal: newMeal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Get All Nutrition Entries of a User
app.get('/api/nutrition/:userId', async (req, res) => {
  try {
    const meals = await Nutrition.find({ userId: req.params.userId }).sort({ date: -1 });
    res.json(meals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Update Nutrition Entry
app.put('/api/nutrition/:id', async (req, res) => {
  try {
    if (req.body.items) {
      req.body.totalCalories = req.body.items.reduce((sum, item) => sum + Number(item.calories), 0);
    }
    const updatedMeal = await Nutrition.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Meal updated successfully! 🔄", meal: updatedMeal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Delete Nutrition Entry
app.delete('/api/nutrition/:id', async (req, res) => {
  try {
    await Nutrition.findByIdAndDelete(req.params.id);
    res.json({ message: "Meal entry deleted! 🗑️" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// =============================================
// PROGRESS TRACKING ROUTES (NEW)
// =============================================

// 1. Create Progress Entry
app.post('/api/progress', async (req, res) => {
  try {
    const { userId, weight, bodyMeasurements, performanceMetrics } = req.body;
    const newProgress = new Progress({ userId, weight, bodyMeasurements, performanceMetrics });
    await newProgress.save();
    res.json({ message: "Progress recorded successfully! 📈", progress: newProgress });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. Get All Progress Entries of a User
app.get('/api/progress/:userId', async (req, res) => {
  try {
    const progress = await Progress.find({ userId: req.params.userId }).sort({ date: -1 });
    res.json(progress);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. Delete Progress Entry
app.delete('/api/progress/:id', async (req, res) => {
  try {
    await Progress.findByIdAndDelete(req.params.id);
    res.json({ message: "Progress entry deleted! 🗑️" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// =============================================
// DASHBOARD SUMMARY ROUTE (NEW)
// =============================================
app.get('/api/dashboard/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;

    // Recent 5 workouts
    const recentWorkouts = await WorkoutRoutine.find({ userId }).sort({ date: -1 }).limit(5);

    // Recent 5 meals
    const recentMeals = await Nutrition.find({ userId }).sort({ date: -1 }).limit(5);

    // Latest progress entry
    const latestProgress = await Progress.findOne({ userId }).sort({ date: -1 });

    // Total workout count
    const totalWorkouts = await WorkoutRoutine.countDocuments({ userId });

    // Today's calories
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayMeals = await Nutrition.find({ userId, date: { $gte: todayStart } });
    const todayCalories = todayMeals.reduce((sum, meal) => sum + meal.totalCalories, 0);

    // Progress history (last 30 entries for chart)
    const progressHistory = await Progress.find({ userId }).sort({ date: 1 }).limit(30);

    res.json({
      recentWorkouts,
      recentMeals,
      latestProgress,
      totalWorkouts,
      todayCalories,
      progressHistory
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// =============================================
// SEARCH ROUTE (NEW)
// =============================================
app.get('/api/search/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const query = req.query.q || '';

    if (!query.trim()) {
      return res.json({ workouts: [], meals: [] });
    }

    const regex = new RegExp(query, 'i');

    // Search workouts by routine name, category, tags, or exercise names
    const workouts = await WorkoutRoutine.find({
      userId,
      $or: [
        { routineName: regex },
        { category: regex },
        { tags: regex },
        { 'exercises.name': regex }
      ]
    }).sort({ date: -1 });

    // Search meals by meal type or food item names
    const meals = await Nutrition.find({
      userId,
      $or: [
        { mealType: regex },
        { 'items.name': regex }
      ]
    }).sort({ date: -1 });

    res.json({ workouts, meals });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// Port configuration
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});