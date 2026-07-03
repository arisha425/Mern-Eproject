import React, { useState } from 'react';
import axios from 'axios';

function SearchFilter({ userId }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ workouts: [], meals: [] });
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const res = await axios.get(`http://localhost:3000/api/search/${userId}?q=${encodeURIComponent(query)}`);
      setResults(res.data);
    } catch (err) { console.error("Search error:", err); }
    finally { setLoading(false); }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const getMealIcon = (type) => {
    const icons = { Breakfast: '', Lunch: '', Dinner: '', Snack: '' };
    return icons[type] || '';
  };

  const showWorkouts = activeFilter === 'all' || activeFilter === 'workouts';
  const showMeals = activeFilter === 'all' || activeFilter === 'meals';
  const totalResults = results.workouts.length + results.meals.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      
      {/* SEARCH BAR */}
      <div style={{ 
        backgroundColor: '#1e293b', padding: '28px', borderRadius: '20px', 
        border: '1px solid #334155', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-30px', right: '-30px', fontSize: '120px', opacity: 0.04 }}>🔍</div>
        <h3 style={{ margin: '0 0 16px', color: '#f8fafc', fontSize: '20px' }}>Search Everything</h3>
        <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 20px' }}>Search through your workouts, exercises, meals and nutrition entries</p>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ flex: 1, position: 'relative' }}>
            <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', color: '#94a3b8' }}>🔍</span>
            <input 
              type="text" 
              placeholder="Search workouts, exercises, meals, food items..." 
              value={query} 
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              style={{ 
                width: '100%', padding: '14px 16px 14px 42px', backgroundColor: '#0f172a', 
                border: '1px solid #334155', borderRadius: '12px', color: '#f8fafc', 
                fontSize: '15px', outline: 'none', boxSizing: 'border-box',
                transition: 'border-color 0.2s ease'
              }} 
            />
          </div>
          <button onClick={handleSearch} disabled={loading} style={{ 
            backgroundColor: '#38bdf8', color: '#0f172a', padding: '14px 28px', 
            border: 'none', borderRadius: '12px', fontWeight: '700', cursor: 'pointer', 
            fontSize: '15px', whiteSpace: 'nowrap', transition: 'all 0.2s ease'
          }}>
            {loading ? '⏳ Searching...' : 'Search'}
          </button>
        </div>

        {/* FILTER TABS */}
        {searched && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '16px' }}>
            {[
              { key: 'all', label: `All (${totalResults})` },
              { key: 'workouts', label: `Workouts (${results.workouts.length})` },
              { key: 'meals', label: `Meals (${results.meals.length})` }
            ].map(filter => (
              <button key={filter.key} onClick={() => setActiveFilter(filter.key)} style={{
                padding: '6px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer',
                fontSize: '13px', fontWeight: '600',
                backgroundColor: activeFilter === filter.key ? '#38bdf8' : '#0f172a',
                color: activeFilter === filter.key ? '#0f172a' : '#94a3b8'
              }}>
                {filter.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* RESULTS */}
      {searched && totalResults === 0 && (
        <div style={{ backgroundColor: '#1e293b', padding: '50px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>🔎</p>
          <p style={{ color: '#94a3b8', fontSize: '16px' }}>No results found for "{query}"</p>
          <p style={{ color: '#64748b', fontSize: '13px' }}>Try searching with different keywords</p>
        </div>
      )}

      {/* WORKOUT RESULTS */}
      {showWorkouts && results.workouts.length > 0 && (
        <div>
          <h4 style={{ color: '#38bdf8', margin: '0 0 12px', fontSize: '16px' }}> Workout Results ({results.workouts.length})</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {results.workouts.map(routine => (
              <div key={routine._id} style={{ 
                backgroundColor: '#1e293b', padding: '18px 20px', borderRadius: '14px', 
                border: '1px solid #334155', borderLeft: '4px solid #38bdf8'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div>
                    <h4 style={{ margin: 0, color: '#f8fafc', fontSize: '16px' }}>{routine.routineName}</h4>
                    <div style={{ marginTop: '6px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <span style={{ backgroundColor: '#334155', color: '#38bdf8', fontSize: '11px', padding: '3px 10px', borderRadius: '20px' }}>
                        {routine.category}
                      </span>
                      {routine.tags.map((tag, i) => (
                        <span key={i} style={{ backgroundColor: '#0f172a', color: '#94a3b8', fontSize: '11px', padding: '3px 10px', borderRadius: '20px' }}>
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                    {new Date(routine.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {routine.exercises.map((ex, idx) => (
                    <span key={idx} style={{ 
                      backgroundColor: '#0f172a', color: '#f8fafc', fontSize: '12px', 
                      padding: '4px 10px', borderRadius: '6px'
                    }}>
                      {ex.name} ({ex.sets}×{ex.reps} @ {ex.weight}kg)
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MEAL RESULTS */}
      {showMeals && results.meals.length > 0 && (
        <div>
          <h4 style={{ color: '#4ade80', margin: '0 0 12px', fontSize: '16px' }}> Meal Results ({results.meals.length})</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {results.meals.map(meal => (
              <div key={meal._id} style={{ 
                backgroundColor: '#1e293b', padding: '18px 20px', borderRadius: '14px', 
                border: '1px solid #334155', borderLeft: '4px solid #4ade80'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>{getMealIcon(meal.mealType)}</span>
                    <h4 style={{ margin: 0, color: '#f8fafc', fontSize: '16px' }}>{meal.mealType}</h4>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ backgroundColor: '#0f172a', color: '#f59e0b', padding: '4px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '700' }}>
                      {meal.totalCalories} kcal
                    </span>
                    <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                      {new Date(meal.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {meal.items.map((item, idx) => (
                    <span key={idx} style={{ backgroundColor: '#0f172a', color: '#f8fafc', fontSize: '12px', padding: '4px 10px', borderRadius: '6px' }}>
                      {item.name} ({item.calories} cal)
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default SearchFilter;
