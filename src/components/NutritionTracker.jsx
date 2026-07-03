import React, { useState, useEffect } from 'react';
import axios from 'axios';

function NutritionTracker({ userId, setMessage }) {
  const [meals, setMeals] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [mealType, setMealType] = useState('Breakfast');
  const [items, setItems] = useState([]);
  const [currentItem, setCurrentItem] = useState({ name: '', quantity: '', calories: '', protein: '', carbs: '', fat: '' });
  const [filterType, setFilterType] = useState('All');

  useEffect(() => { fetchMeals(); }, [userId]);

  const fetchMeals = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/api/nutrition/${userId}`);
      setMeals(res.data);
    } catch (err) { console.error("Error fetching meals:", err); }
  };

  const addItemToMeal = () => {
    if (!currentItem.name || !currentItem.calories) return alert("Food name and calories are required!");
    setItems([...items, currentItem]);
    setCurrentItem({ name: '', quantity: '', calories: '', protein: '', carbs: '', fat: '' });
  };

  const removeItemFromMeal = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSaveMeal = async (e) => {
    e.preventDefault();
    if (items.length === 0) return alert("Add at least one food item!");

    const mealData = { userId, mealType, items };
    try {
      if (editingId) {
        const res = await axios.put(`http://localhost:3000/api/nutrition/${editingId}`, mealData);
        setMessage(res.data.message);
        setEditingId(null);
      } else {
        const res = await axios.post('http://localhost:3000/api/nutrition', mealData);
        setMessage(res.data.message);
      }
      setMealType('Breakfast');
      setItems([]);
      fetchMeals();
    } catch (err) { setMessage("Failed to save meal"); }
  };

  const startEdit = (meal) => {
    setEditingId(meal._id);
    setMealType(meal.mealType);
    setItems(meal.items);
  };

  const deleteMeal = async (id) => {
    if (!window.confirm("Delete this meal entry?")) return;
    try {
      const res = await axios.delete(`http://localhost:3000/api/nutrition/${id}`);
      setMessage(res.data.message);
      fetchMeals();
    } catch (err) { setMessage("Delete failed"); }
  };

  const inputStyle = { padding: '10px 14px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc', fontSize: '14px', width: '100%', boxSizing: 'border-box', outline: 'none', transition: 'border-color 0.2s ease' };

  const getMealIcon = (type) => {
    const icons = { Breakfast: '', Lunch: '', Dinner: '', Snack: '' };
    return icons[type] || '';
  };

  const getMealColor = (type) => {
    const colors = { Breakfast: '#f59e0b', Lunch: '#10b981', Dinner: '#8b5cf6', Snack: '#f43f5e' };
    return colors[type] || '#38bdf8';
  };

  const filteredMeals = filterType === 'All' ? meals : meals.filter(m => m.mealType === filterType);

  const totalCaloriesToday = meals
    .filter(m => new Date(m.date).toDateString() === new Date().toDateString())
    .reduce((sum, m) => sum + m.totalCalories, 0);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px', width: '100%' }}>
      
      {/* LEFT: MEAL LOG FORM */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Today's Summary Card */}
        <div style={{ 
          background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', 
          padding: '24px', borderRadius: '16px', border: '1px solid #334155',
          position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '-20px', right: '-20px', fontSize: '80px', opacity: 0.08 }}></div>
          <span style={{ color: '#94a3b8', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>Today's Intake</span>
          <h2 style={{ margin: '8px 0 0 0', fontSize: '36px', color: '#f59e0b', fontWeight: '700' }}>
            {totalCaloriesToday} <span style={{ fontSize: '16px', color: '#94a3b8', fontWeight: '400' }}>kcal</span>
          </h2>
        </div>

        {/* Meal Form */}
        <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
          <h3 style={{ margin: '0 0 20px 0', color: '#38bdf8', fontSize: '17px' }}>
            {editingId ? '🔄 Edit Meal Entry' : ' Log New Meal'}
          </h3>

          <form onSubmit={handleSaveMeal} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <select value={mealType} onChange={(e) => setMealType(e.target.value)} style={inputStyle}>
              <option value="Breakfast"> Breakfast</option>
              <option value="Lunch"> Lunch</option>
              <option value="Dinner"> Dinner</option>
              <option value="Snack"> Snack</option>
            </select>

            {/* Add Food Item Sub-Form */}
            <div style={{ border: '1px dashed #475569', padding: '16px', borderRadius: '10px', backgroundColor: '#0f172a' }}>
              <h5 style={{ margin: '0 0 12px 0', color: '#94a3b8', fontSize: '13px' }}>Add Food Item</h5>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <input type="text" placeholder="Food Name" value={currentItem.name} onChange={(e) => setCurrentItem({...currentItem, name: e.target.value})} style={inputStyle} />
                  <input type="text" placeholder="Quantity (e.g. 100g)" value={currentItem.quantity} onChange={(e) => setCurrentItem({...currentItem, quantity: e.target.value})} style={inputStyle} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px' }}>
                  <input type="number" placeholder="Calories" value={currentItem.calories} onChange={(e) => setCurrentItem({...currentItem, calories: e.target.value})} style={{...inputStyle, fontSize: '13px'}} />
                  <input type="number" placeholder="Protein(g)" value={currentItem.protein} onChange={(e) => setCurrentItem({...currentItem, protein: e.target.value})} style={{...inputStyle, fontSize: '13px'}} />
                  <input type="number" placeholder="Carbs(g)" value={currentItem.carbs} onChange={(e) => setCurrentItem({...currentItem, carbs: e.target.value})} style={{...inputStyle, fontSize: '13px'}} />
                  <input type="number" placeholder="Fat(g)" value={currentItem.fat} onChange={(e) => setCurrentItem({...currentItem, fat: e.target.value})} style={{...inputStyle, fontSize: '13px'}} />
                </div>
                <button type="button" onClick={addItemToMeal} style={{ backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', padding: '9px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>
                  + Add Food Item
                </button>
              </div>
            </div>

            {/* Preview of added items */}
            {items.length > 0 && (
              <div style={{ backgroundColor: '#0f172a', padding: '12px', borderRadius: '8px' }}>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Items in this meal:</span>
                {items.map((item, index) => (
                  <div key={index} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #1e293b' }}>
                    <div>
                      <span style={{ color: '#f8fafc', fontSize: '13px', fontWeight: '500' }}>{item.name}</span>
                      <span style={{ color: '#94a3b8', fontSize: '12px', marginLeft: '8px' }}>{item.quantity}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ color: '#f59e0b', fontSize: '13px', fontWeight: '600' }}>{item.calories} cal</span>
                      <button type="button" onClick={() => removeItemFromMeal(index)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '16px', padding: '2px' }}>×</button>
                    </div>
                  </div>
                ))}
                <div style={{ marginTop: '8px', textAlign: 'right', color: '#4ade80', fontWeight: '600', fontSize: '14px' }}>
                  Total: {items.reduce((sum, i) => sum + Number(i.calories), 0)} cal
                </div>
              </div>
            )}

            <button type="submit" style={{ backgroundColor: '#4ade80', color: '#0f172a', padding: '12px', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '15px', boxShadow: '0 4px 12px rgba(74, 222, 128, 0.15)' }}>
              {editingId ? ' Update Meal' : ' Save Meal Entry'}
            </button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setItems([]); setMealType('Breakfast'); }} style={{ backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
                Cancel Edit
              </button>
            )}
          </form>
        </div>
      </div>

      {/* RIGHT: MEAL HISTORY */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, color: '#4ade80', fontSize: '17px' }}> Meal History</h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['All', 'Breakfast', 'Lunch', 'Dinner', 'Snack'].map(type => (
              <button key={type} onClick={() => setFilterType(type)} style={{ 
                padding: '5px 12px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                backgroundColor: filterType === type ? '#38bdf8' : '#1e293b', 
                color: filterType === type ? '#0f172a' : '#94a3b8',
                transition: 'all 0.2s ease'
              }}>
                {type}
              </button>
            ))}
          </div>
        </div>

        {filteredMeals.length === 0 ? (
          <div style={{ backgroundColor: '#1e293b', padding: '40px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
            <p style={{ color: '#94a3b8', fontSize: '15px' }}>No meals logged yet. Start tracking your nutrition!</p>
          </div>
        ) : (
          filteredMeals.map((meal) => (
            <div key={meal._id} style={{ 
              backgroundColor: '#1e293b', padding: '20px', borderRadius: '16px', 
              border: '1px solid #334155', borderLeft: `4px solid ${getMealColor(meal.mealType)}`,
              transition: 'transform 0.2s ease'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '22px' }}>{getMealIcon(meal.mealType)}</span>
                  <div>
                    <h4 style={{ margin: 0, color: '#f8fafc', fontSize: '16px' }}>{meal.mealType}</h4>
                    <span style={{ color: '#94a3b8', fontSize: '12px' }}>{new Date(meal.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ backgroundColor: '#0f172a', color: '#f59e0b', padding: '4px 12px', borderRadius: '20px', fontSize: '14px', fontWeight: '700' }}>
                    {meal.totalCalories} kcal
                  </span>
                  <button onClick={() => startEdit(meal)} style={{ backgroundColor: 'transparent', color: '#38bdf8', border: '1px solid #38bdf8', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>Edit</button>
                  <button onClick={() => deleteMeal(meal._id)} style={{ backgroundColor: 'transparent', color: '#ef4444', border: '1px solid #ef4444', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>Del</button>
                </div>
              </div>

              <div style={{ backgroundColor: '#0f172a', borderRadius: '8px', padding: '10px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8' }}>
                      <th style={{ padding: '5px', textAlign: 'left' }}>Food</th>
                      <th style={{ textAlign: 'center' }}>Qty</th>
                      <th style={{ textAlign: 'center' }}>Cal</th>
                      <th style={{ textAlign: 'center' }}>P</th>
                      <th style={{ textAlign: 'center' }}>C</th>
                      <th style={{ textAlign: 'center' }}>F</th>
                    </tr>
                  </thead>
                  <tbody>
                    {meal.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #1e293b', color: '#f8fafc' }}>
                        <td style={{ padding: '6px 5px', fontWeight: '500' }}>{item.name}</td>
                        <td style={{ textAlign: 'center', color: '#94a3b8' }}>{item.quantity}</td>
                        <td style={{ textAlign: 'center', color: '#f59e0b', fontWeight: '600' }}>{item.calories}</td>
                        <td style={{ textAlign: 'center', color: '#38bdf8' }}>{item.protein || 0}g</td>
                        <td style={{ textAlign: 'center', color: '#4ade80' }}>{item.carbs || 0}g</td>
                        <td style={{ textAlign: 'center', color: '#f43f5e' }}>{item.fat || 0}g</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default NutritionTracker;
