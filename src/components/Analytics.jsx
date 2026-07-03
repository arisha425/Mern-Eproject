import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

function Analytics({ userId }) {
  const [workouts, setWorkouts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [progressData, setProgressData] = useState([]);
  const [activeTab, setActiveTab] = useState('workout');

  useEffect(() => {
    fetchAllData();
  }, [userId]);

  const fetchAllData = async () => {
    try {
      const [workoutRes, mealRes, progressRes] = await Promise.all([
        axios.get(`http://localhost:3000/api/workout/routine/${userId}`),
        axios.get(`http://localhost:3000/api/nutrition/${userId}`),
        axios.get(`http://localhost:3000/api/progress/${userId}`)
      ]);
      setWorkouts(workoutRes.data);
      setMeals(mealRes.data);
      setProgressData(progressRes.data);
    } catch (err) { console.error("Error fetching analytics data:", err); }
  };

  // -- WORKOUT ANALYTICS DATA --
  const categoryCount = workouts.reduce((acc, w) => {
    acc[w.category] = (acc[w.category] || 0) + 1;
    return acc;
  }, {});
  const categoryChartData = Object.entries(categoryCount).map(([name, count]) => ({ name, count }));

  const workoutsByMonth = workouts.reduce((acc, w) => {
    const month = new Date(w.date).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {});
  const monthlyWorkoutData = Object.entries(workoutsByMonth).map(([month, count]) => ({ month, count })).reverse();

  // Exercise weight progression (top exercises)
  const exerciseWeights = {};
  workouts.forEach(w => {
    w.exercises.forEach(ex => {
      if (!exerciseWeights[ex.name]) exerciseWeights[ex.name] = [];
      exerciseWeights[ex.name].push({ date: new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), weight: Number(ex.weight) });
    });
  });
  const topExercises = Object.entries(exerciseWeights)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 4);

  // -- NUTRITION ANALYTICS DATA --
  const totalMacros = meals.reduce((acc, meal) => {
    meal.items.forEach(item => {
      acc.protein += Number(item.protein) || 0;
      acc.carbs += Number(item.carbs) || 0;
      acc.fat += Number(item.fat) || 0;
    });
    return acc;
  }, { protein: 0, carbs: 0, fat: 0 });

  const macroChartData = [
    { name: 'Protein', value: totalMacros.protein, color: '#38bdf8' },
    { name: 'Carbs', value: totalMacros.carbs, color: '#4ade80' },
    { name: 'Fat', value: totalMacros.fat, color: '#f43f5e' }
  ].filter(m => m.value > 0);

  const caloriesByDay = meals.reduce((acc, meal) => {
    const day = new Date(meal.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    acc[day] = (acc[day] || 0) + meal.totalCalories;
    return acc;
  }, {});
  const dailyCalorieData = Object.entries(caloriesByDay).map(([day, calories]) => ({ day, calories })).reverse().slice(0, 14).reverse();

  const mealTypeDistribution = meals.reduce((acc, meal) => {
    acc[meal.mealType] = (acc[meal.mealType] || 0) + meal.totalCalories;
    return acc;
  }, {});
  const mealTypeData = Object.entries(mealTypeDistribution).map(([name, calories]) => ({ name, calories }));

  const COLORS = ['#38bdf8', '#4ade80', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899'];
  const CATEGORY_COLORS = { Strength: '#38bdf8', Cardio: '#f43f5e', Flexibility: '#4ade80', HIIT: '#f59e0b' };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '10px 14px', borderRadius: '10px', boxShadow: '0 8px 20px rgba(0,0,0,0.3)' }}>
          <p style={{ color: '#94a3b8', margin: '0 0 4px', fontSize: '12px' }}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color || p.fill, margin: '2px 0', fontSize: '13px', fontWeight: '600' }}>
              {p.name || p.dataKey}: {p.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const noDataMessage = (text) => (
    <div style={{ textAlign: 'center', padding: '50px 20px', color: '#94a3b8' }}>
      <p style={{ fontSize: '40px', marginBottom: '8px' }}>📊</p>
      <p>{text}</p>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      
      {/* TAB SWITCHER */}
      <div style={{ display: 'flex', gap: '8px', backgroundColor: '#1e293b', padding: '8px', borderRadius: '14px', border: '1px solid #334155', width: 'fit-content' }}>
        {[
          { key: 'workout', label: ' Workout Analytics', color: '#38bdf8' },
          { key: 'nutrition', label: ' Nutrition Analytics', color: '#4ade80' }
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
            padding: '10px 24px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            fontSize: '14px', fontWeight: '600', transition: 'all 0.2s ease',
            backgroundColor: activeTab === tab.key ? tab.color : 'transparent',
            color: activeTab === tab.key ? '#0f172a' : '#94a3b8'
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'workout' ? (
        <>
          {/* WORKOUT ANALYTICS */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            
            {/* Workout Frequency by Category */}
            <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
              <h4 style={{ margin: '0 0 16px 0', color: '#f8fafc', fontSize: '15px' }}>Workout Distribution by Category</h4>
              {categoryChartData.length === 0 ? noDataMessage("No workout data available") : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={categoryChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} name="Workouts">
                      {categoryChartData.map((entry, index) => (
                        <Cell key={index} fill={CATEGORY_COLORS[entry.name] || COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Monthly Workout Frequency */}
            <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
              <h4 style={{ margin: '0 0 16px 0', color: '#f8fafc', fontSize: '15px' }}>Monthly Workout Frequency</h4>
              {monthlyWorkoutData.length === 0 ? noDataMessage("No monthly data") : (
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={monthlyWorkoutData}>
                    <defs>
                      <linearGradient id="freqGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="count" stroke="#8b5cf6" fill="url(#freqGradient)" strokeWidth={2} name="Workouts" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Exercise Weight Progression */}
          {topExercises.length > 0 && (
            <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
              <h4 style={{ margin: '0 0 16px 0', color: '#f8fafc', fontSize: '15px' }}>💪 Weight Progression (Top Exercises)</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                {topExercises.map(([name, data], idx) => (
                  <div key={name} style={{ backgroundColor: '#0f172a', padding: '16px', borderRadius: '12px' }}>
                    <span style={{ color: COLORS[idx], fontWeight: '600', fontSize: '13px' }}>{name}</span>
                    <ResponsiveContainer width="100%" height={120}>
                      <LineChart data={data}>
                        <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tick={false} />
                        <YAxis stroke="#94a3b8" fontSize={10} width={30} />
                        <Tooltip content={<CustomTooltip />} />
                        <Line type="monotone" dataKey="weight" stroke={COLORS[idx]} strokeWidth={2} dot={{ fill: COLORS[idx], r: 3 }} name={`${name} (kg)`} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Summary Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Routines</span>
              <h3 style={{ margin: '6px 0 0', fontSize: '32px', color: '#38bdf8' }}>{workouts.length}</h3>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Exercises</span>
              <h3 style={{ margin: '6px 0 0', fontSize: '32px', color: '#4ade80' }}>{workouts.reduce((sum, w) => sum + w.exercises.length, 0)}</h3>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Categories Used</span>
              <h3 style={{ margin: '6px 0 0', fontSize: '32px', color: '#f59e0b' }}>{Object.keys(categoryCount).length}</h3>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Avg Exercises/Routine</span>
              <h3 style={{ margin: '6px 0 0', fontSize: '32px', color: '#8b5cf6' }}>{workouts.length > 0 ? (workouts.reduce((sum, w) => sum + w.exercises.length, 0) / workouts.length).toFixed(1) : 0}</h3>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* NUTRITION ANALYTICS */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            
            {/* Macro Distribution Pie */}
            <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
              <h4 style={{ margin: '0 0 16px 0', color: '#f8fafc', fontSize: '15px' }}>Macronutrient Distribution</h4>
              {macroChartData.length === 0 ? noDataMessage("No nutrition data") : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ResponsiveContainer width="60%" height={250}>
                    <PieChart>
                      <Pie data={macroChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value">
                        {macroChartData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {macroChartData.map(m => (
                      <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: m.color }}></div>
                        <div>
                          <span style={{ color: '#f8fafc', fontSize: '13px', fontWeight: '600' }}>{m.name}</span>
                          <span style={{ color: '#94a3b8', fontSize: '12px', marginLeft: '6px' }}>{m.value}g</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Calories by Meal Type */}
            <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
              <h4 style={{ margin: '0 0 16px 0', color: '#f8fafc', fontSize: '15px' }}>Calories by Meal Type</h4>
              {mealTypeData.length === 0 ? noDataMessage("No meal type data") : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={mealTypeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="calories" radius={[6, 6, 0, 0]} name="Calories">
                      {mealTypeData.map((entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Daily Calorie Trend */}
          <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
            <h4 style={{ margin: '0 0 16px 0', color: '#f8fafc', fontSize: '15px' }}>📈 Daily Calorie Intake Trend</h4>
            {dailyCalorieData.length === 0 ? noDataMessage("No daily calorie data") : (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={dailyCalorieData}>
                  <defs>
                    <linearGradient id="calGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="calories" stroke="#f59e0b" fill="url(#calGradient)" strokeWidth={2} name="Calories" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Nutrition Summary Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
            <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Meals Logged</span>
              <h3 style={{ margin: '6px 0 0', fontSize: '32px', color: '#38bdf8' }}>{meals.length}</h3>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Calories</span>
              <h3 style={{ margin: '6px 0 0', fontSize: '32px', color: '#f59e0b' }}>{meals.reduce((sum, m) => sum + m.totalCalories, 0)}</h3>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Avg Cal/Meal</span>
              <h3 style={{ margin: '6px 0 0', fontSize: '32px', color: '#4ade80' }}>{meals.length > 0 ? Math.round(meals.reduce((sum, m) => sum + m.totalCalories, 0) / meals.length) : 0}</h3>
            </div>
            <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
              <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Protein</span>
              <h3 style={{ margin: '6px 0 0', fontSize: '32px', color: '#8b5cf6' }}>{totalMacros.protein}g</h3>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Analytics;
