import React, { useState, useEffect } from 'react';
import axios from 'axios';

function WorkoutTracker({ userId, setMessage }) {
  const [routines, setRoutines] = useState([]);
  const [editingId, setEditingId] = useState(null);

  // Main Routine Form States
  const [routineName, setRoutineName] = useState('');
  const [category, setCategory] = useState('Strength');
  const [tagInput, setTagInput] = useState('');

  // Exercises Array State inside the ongoing creation/edit
  const [exercises, setExercises] = useState([]);
  const [currentExercise, setCurrentExercise] = useState({ name: '', sets: '', reps: '', weight: '', notes: '' });

  useEffect(() => {
    fetchRoutines();
  }, [userId]);

  const fetchRoutines = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/api/workout/routine/${userId}`);
      setRoutines(res.data);
    } catch (err) {
      console.error("Error fetching routines:", err);
    }
  };

  // Add temporary exercise into current routine bundle
  const addExerciseToRoutine = () => {
    if (!currentExercise.name || !currentExercise.sets || !currentExercise.reps) {
      return alert("Exercise Name, Sets aur Reps lazmi bharein!");
    }
    setExercises([...exercises, currentExercise]);
    setCurrentExercise({ name: '', sets: '', reps: '', weight: '', notes: '' }); // reset exercise sub-form
  };

  // Submit standard or updated routine
  const handleSaveRoutine = async (e) => {
    e.preventDefault();
    if (exercises.length === 0) return alert("Kam az kam ek exercise toh add karein routine mein!");

    const tagsArray = tagInput.split(',').map(t => t.trim()).filter(t => t !== '');
    const routineData = { userId, routineName, category, tags: tagsArray, exercises };

    try {
      if (editingId) {
        const res = await axios.put(`http://localhost:3000/api/workout/routine/${editingId}`, routineData);
        setMessage(res.data.message);
        setEditingId(null);
      } else {
        const res = await axios.post('http://localhost:3000/api/workout/routine', routineData);
        setMessage(res.data.message);
      }
      // Reset forms
      setRoutineName('');
      setCategory('Strength');
      setTagInput('');
      setExercises([]);
      fetchRoutines();
    } catch (err) {
      setMessage("Failed to save routine");
    }
  };

  // Edit Button Action
  const startEdit = (routine) => {
    setEditingId(routine._id);
    setRoutineName(routine.routineName);
    setCategory(routine.category);
    setTagInput(routine.tags.join(', '));
    setExercises(routine.exercises);
  };

  // Delete Routine Action
  const deleteRoutine = async (id) => {
    if (!window.confirm("Kya aap waqai is routine ko delete karna chahte hain?")) return;
    try {
      const res = await axios.delete(`http://localhost:3000/api/workout/routine/${id}`);
      setMessage(res.data.message);
      fetchRoutines();
    } catch (err) {
      setMessage("Delete operation failed");
    }
  };

  const inputStyle = { padding: '10px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#fff', fontSize: '14px', width: '100%', boxSizing: 'border-box' };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '30px', width: '100%' }}>
      
      {/* LEFT SIDE: CREATE OR EDIT ROUTINE FORM */}
      <div style={{ backgroundColor: '#1e293b', padding: '25px', borderRadius: '16px', border: '1px solid #334155', height: 'fit-content' }}>
        <h3 style={{ margin: '0 0 20px 0', color: '#38bdf8' }}>
          {editingId ? '🔄 Edit Workout Routine' : ' Create New Routine'}
        </h3>
        
        <form onSubmit={handleSaveRoutine} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input type="text" placeholder="Routine Name (e.g., Push Day v1)" value={routineName} onChange={(e) => setRoutineName(e.target.value)} style={inputStyle} required />
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
              <option value="Strength">Strength </option>
              <option value="Cardio">Cardio </option>
              <option value="Flexibility">Flexibility </option>
              <option value="HIIT">HIIT </option>
            </select>
            <input type="text" placeholder="Tags (e.g. Chest, Triceps)" value={tagInput} onChange={(e) => setTagInput(e.target.value)} style={inputStyle} />
          </div>

          {/* INNER SUB-FORM FOR ADDING INDIVIDUAL EXERCISES */}
          <div style={{ border: '1px dashed #475569', padding: '15px', borderRadius: '10px', backgroundColor: '#0f172a' }}>
            <h5 style={{ margin: '0 0 10px 0', color: '#94a3b8' }}>Add Exercise to Routine Bundle</h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input type="text" placeholder="Exercise Name (e.g. Bench Press)" value={currentExercise.name} onChange={(e) => setCurrentExercise({...currentExercise, name: e.target.value})} style={inputStyle} />
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <input type="number" placeholder="Sets" value={currentExercise.sets} onChange={(e) => setCurrentExercise({...currentExercise, sets: e.target.value})} style={inputStyle} />
                <input type="number" placeholder="Reps" value={currentExercise.reps} onChange={(e) => setCurrentExercise({...currentExercise, reps: e.target.value})} style={inputStyle} />
                <input type="number" placeholder="Weight (kg)" value={currentExercise.weight} onChange={(e) => setCurrentExercise({...currentExercise, weight: e.target.value})} style={inputStyle} />
              </div>
              <input type="text" placeholder="Notes (e.g. Focus on form)" value={currentExercise.notes} onChange={(e) => setCurrentExercise({...currentExercise, notes: e.target.value})} style={inputStyle} />
              
              <button type="button" onClick={addExerciseToRoutine} style={{ backgroundColor: '#38bdf8', color: '#0f172a', border: 'none', padding: '8px', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
                + Add Exercise to List
              </button>
            </div>
          </div>

          {/* DISPLAY TEMPORARY ADDED EXERCISES BEFORE SAVING ROUTINE */}
          {exercises.length > 0 && (
            <div style={{ backgroundColor: '#0f172a', padding: '10px', borderRadius: '8px' }}>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Exercises in this routine:</span>
              <ul style={{ margin: '5px 0 0 0', paddingLeft: '20px', fontSize: '13px', color: '#4ade80' }}>
                {exercises.map((ex, index) => (
                  <li key={index}>{ex.name} - {ex.sets}x{ex.reps} ({ex.weight}kg)</li>
                ))}
              </ul>
            </div>
          )}

          <button type="submit" style={{ backgroundColor: '#4ade80', color: '#0f172a', padding: '12px', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px' }}>
            {editingId ? 'Update Routine Master' : 'Save Entire Routine'}
          </button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setExercises([]); setRoutineName(''); }} style={{ backgroundColor: '#ef4444', color: '#fff', border: 'none', padding: '8px', borderRadius: '8px', cursor: 'pointer' }}>Cancel Edit</button>}
        </form>
      </div>

      {/* RIGHT SIDE: VIEW AND MANAGE GENERATED ROUTINES */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <h3 style={{ margin: '0', color: '#4ade80' }}> Your Active Routines</h3>
        {routines.length === 0 ? (
          <p style={{ color: '#94a3b8' }}>Abhi tak koi routine nahi bani. Left side se shuru karein!</p>
        ) : (
          routines.map((routine) => (
            <div key={routine._id} style={{ backgroundColor: '#1e293b', padding: '20px', borderRadius: '16px', border: '1px solid #334155', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '18px', color: '#fff' }}>{routine.routineName}</h4>
                  <span style={{ backgroundColor: '#334155', color: '#38bdf8', fontSize: '11px', padding: '3px 8px', borderRadius: '20px', display: 'inline-block', marginTop: '5px' }}>
                    {routine.category}
                  </span>
                  {routine.tags.map((tag, i) => (
                    <span key={i} style={{ backgroundColor: '#0f172a', color: '#94a3b8', fontSize: '11px', padding: '3px 8px', borderRadius: '20px', marginLeft: '5px' }}>
                      #{tag}
                    </span>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => startEdit(routine)} style={{ backgroundColor: 'transparent', color: '#38bdf8', border: '1px solid #38bdf8', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>Edit</button>
                  <button onClick={() => deleteRoutine(routine._id)} style={{ backgroundColor: 'transparent', color: '#ef4444', border: '1px solid #ef4444', padding: '5px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>Delete</button>
                </div>
              </div>

              {/* EXERCISES TABLE FORMAT INSIDE ROUTINE CARD */}
              <div style={{ backgroundColor: '#0f172a', borderRadius: '8px', padding: '10px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid #334155', color: '#94a3b8' }}>
                      <th style={{ padding: '5px' }}>Exercise</th>
                      <th>Sets</th>
                      <th>Reps</th>
                      <th>Weight</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {routine.exercises.map((ex, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #1e293b', color: '#f8fafc' }}>
                        <td style={{ padding: '8px 5px', fontWeight: 'bold' }}>{ex.name}</td>
                        <td>{ex.sets}</td>
                        <td>{ex.reps}</td>
                        <td style={{ color: '#ffb703' }}>{ex.weight} kg</td>
                        <td style={{ fontStyle: 'italic', color: '#94a3b8', fontSize: '12px' }}>{ex.notes || '-'}</td>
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

export default WorkoutTracker;