import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';

function ProgressTracker({ userId, setMessage }) {
  const [progressList, setProgressList] = useState([]);
  const [weight, setWeight] = useState('');
  const [chest, setChest] = useState('');
  const [waist, setWaist] = useState('');
  const [arms, setArms] = useState('');
  const [runTime5k, setRunTime5k] = useState('');
  const [maxBenchPress, setMaxBenchPress] = useState('');
  const [chartView, setChartView] = useState('weight');

  useEffect(() => { fetchProgress(); }, [userId]);

  const fetchProgress = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/api/progress/${userId}`);
      setProgressList(res.data);
    } catch (err) { console.error("Error fetching progress:", err); }
  };

  const handleSaveProgress = async (e) => {
    e.preventDefault();
    if (!weight) return alert("Weight is required!");

    const progressData = {
      userId, weight: Number(weight),
      bodyMeasurements: { chest: Number(chest) || 0, waist: Number(waist) || 0, arms: Number(arms) || 0 },
      performanceMetrics: { runTime5k: runTime5k || '', maxBenchPress: Number(maxBenchPress) || 0 }
    };

    try {
      const res = await axios.post('http://localhost:3000/api/progress', progressData);
      setMessage(res.data.message);
      setWeight(''); setChest(''); setWaist(''); setArms(''); setRunTime5k(''); setMaxBenchPress('');
      fetchProgress();
    } catch (err) { setMessage("Failed to save progress"); }
  };

  const deleteProgress = async (id) => {
    if (!window.confirm("Delete this progress entry?")) return;
    try {
      const res = await axios.delete(`http://localhost:3000/api/progress/${id}`);
      setMessage(res.data.message);
      fetchProgress();
    } catch (err) { setMessage("Delete failed"); }
  };

  // Prepare chart data (reverse for chronological order)
  const chartData = [...progressList].reverse().map(p => ({
    date: new Date(p.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    weight: p.weight,
    chest: p.bodyMeasurements?.chest || 0,
    waist: p.bodyMeasurements?.waist || 0,
    arms: p.bodyMeasurements?.arms || 0,
    benchPress: p.performanceMetrics?.maxBenchPress || 0
  }));

  const latestProgress = progressList[0];
  const previousProgress = progressList[1];
  const weightChange = latestProgress && previousProgress 
    ? (latestProgress.weight - previousProgress.weight).toFixed(1) 
    : null;

  const inputStyle = { padding: '10px 14px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc', fontSize: '14px', width: '100%', boxSizing: 'border-box', outline: 'none' };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div style={{ backgroundColor: '#1e293b', border: '1px solid #334155', padding: '12px 16px', borderRadius: '10px', boxShadow: '0 8px 20px rgba(0,0,0,0.3)' }}>
          <p style={{ color: '#94a3b8', margin: '0 0 4px 0', fontSize: '12px' }}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} style={{ color: p.color, margin: '2px 0', fontSize: '14px', fontWeight: '600' }}>
              {p.name}: {p.value} {p.name === 'weight' ? 'kg' : p.name === 'benchPress' ? 'kg' : 'in'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      
      {/* TOP: STATS OVERVIEW CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
        <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-10px', right: '-5px', fontSize: '50px', opacity: 0.08 }}>⚖️</div>
          <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Current Weight</span>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '28px', color: '#38bdf8' }}>
            {latestProgress?.weight || '--'} <span style={{ fontSize: '14px', color: '#94a3b8' }}>kg</span>
          </h3>
          {weightChange && (
            <span style={{ fontSize: '12px', color: Number(weightChange) > 0 ? '#f43f5e' : '#4ade80', fontWeight: '600' }}>
              {Number(weightChange) > 0 ? '↑' : '↓'} {Math.abs(weightChange)} kg
            </span>
          )}
        </div>
        <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155' }}>
          <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Chest</span>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '28px', color: '#f59e0b' }}>
            {latestProgress?.bodyMeasurements?.chest || '--'} <span style={{ fontSize: '14px', color: '#94a3b8' }}>in</span>
          </h3>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155' }}>
          <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Waist</span>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '28px', color: '#4ade80' }}>
            {latestProgress?.bodyMeasurements?.waist || '--'} <span style={{ fontSize: '14px', color: '#94a3b8' }}>in</span>
          </h3>
        </div>
        <div style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)', padding: '20px', borderRadius: '16px', border: '1px solid #334155' }}>
          <span style={{ color: '#94a3b8', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Bench Press PR</span>
          <h3 style={{ margin: '6px 0 0 0', fontSize: '28px', color: '#8b5cf6' }}>
            {latestProgress?.performanceMetrics?.maxBenchPress || '--'} <span style={{ fontSize: '14px', color: '#94a3b8' }}>kg</span>
          </h3>
        </div>
      </div>

      {/* CHARTS SECTION */}
      <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '17px' }}>📈 Progress Charts</h3>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[
              { key: 'weight', label: 'Weight', color: '#38bdf8' },
              { key: 'measurements', label: 'Body', color: '#f59e0b' },
              { key: 'performance', label: 'Performance', color: '#8b5cf6' }
            ].map(tab => (
              <button key={tab.key} onClick={() => setChartView(tab.key)} style={{ 
                padding: '6px 14px', borderRadius: '20px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '600',
                backgroundColor: chartView === tab.key ? tab.color : '#0f172a', 
                color: chartView === tab.key ? '#0f172a' : '#94a3b8'
              }}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {chartData.length < 2 ? (
          <div style={{ textAlign: 'center', padding: '50px 20px', color: '#94a3b8' }}>
            <p style={{ fontSize: '40px', marginBottom: '8px' }}>📊</p>
            <p>Log at least 2 progress entries to see charts</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            {chartView === 'weight' ? (
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="weight" stroke="#38bdf8" fill="url(#weightGradient)" strokeWidth={2} name="weight" />
              </AreaChart>
            ) : chartView === 'measurements' ? (
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="chest" stroke="#f59e0b" strokeWidth={2} dot={{ fill: '#f59e0b', r: 4 }} name="chest" />
                <Line type="monotone" dataKey="waist" stroke="#4ade80" strokeWidth={2} dot={{ fill: '#4ade80', r: 4 }} name="waist" />
                <Line type="monotone" dataKey="arms" stroke="#f43f5e" strokeWidth={2} dot={{ fill: '#f43f5e', r: 4 }} name="arms" />
              </LineChart>
            ) : (
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="benchGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="benchPress" stroke="#8b5cf6" fill="url(#benchGradient)" strokeWidth={2} name="benchPress" />
              </AreaChart>
            )}
          </ResponsiveContainer>
        )}
      </div>

      {/* BOTTOM: FORM + HISTORY SIDE BY SIDE */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px' }}>
        {/* Log Progress Form */}
        <div style={{ backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155', height: 'fit-content' }}>
          <h3 style={{ margin: '0 0 18px 0', color: '#38bdf8', fontSize: '17px' }}> Log New Progress</h3>
          <form onSubmit={handleSaveProgress} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Body Weight (kg) *</label>
              <input type="number" step="0.1" placeholder="e.g. 75.5" value={weight} onChange={(e) => setWeight(e.target.value)} style={inputStyle} required />
            </div>
            
            <div style={{ border: '1px dashed #475569', padding: '14px', borderRadius: '10px', backgroundColor: '#0f172a' }}>
              <h5 style={{ margin: '0 0 10px 0', color: '#94a3b8', fontSize: '12px' }}>Body Measurements (inches)</h5>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: '#64748b' }}>Chest</label>
                  <input type="number" step="0.1" placeholder="--" value={chest} onChange={(e) => setChest(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: '#64748b' }}>Waist</label>
                  <input type="number" step="0.1" placeholder="--" value={waist} onChange={(e) => setWaist(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: '#64748b' }}>Arms</label>
                  <input type="number" step="0.1" placeholder="--" value={arms} onChange={(e) => setArms(e.target.value)} style={inputStyle} />
                </div>
              </div>
            </div>

            <div style={{ border: '1px dashed #475569', padding: '14px', borderRadius: '10px', backgroundColor: '#0f172a' }}>
              <h5 style={{ margin: '0 0 10px 0', color: '#94a3b8', fontSize: '12px' }}>Performance Metrics</h5>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: '#64748b' }}>5K Run Time</label>
                  <input type="text" placeholder="e.g. 25:40" value={runTime5k} onChange={(e) => setRunTime5k(e.target.value)} style={inputStyle} />
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: '#64748b' }}>Max Bench (kg)</label>
                  <input type="number" step="0.5" placeholder="--" value={maxBenchPress} onChange={(e) => setMaxBenchPress(e.target.value)} style={inputStyle} />
                </div>
              </div>
            </div>

            <button type="submit" style={{ backgroundColor: '#4ade80', color: '#0f172a', padding: '12px', border: 'none', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '15px' }}>
               Save Progress Entry
            </button>
          </form>
        </div>

        {/* Progress History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <h3 style={{ margin: 0, color: '#4ade80', fontSize: '17px' }}> Progress History</h3>
          {progressList.length === 0 ? (
            <div style={{ backgroundColor: '#1e293b', padding: '40px', borderRadius: '16px', border: '1px solid #334155', textAlign: 'center' }}>
              <p style={{ color: '#94a3b8' }}>No progress entries yet. Start tracking!</p>
            </div>
          ) : (
            progressList.map((entry) => (
              <div key={entry._id} style={{ backgroundColor: '#1e293b', padding: '16px 20px', borderRadius: '14px', border: '1px solid #334155' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                    {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <button onClick={() => deleteProgress(entry._id)} style={{ background: 'none', border: '1px solid #ef4444', color: '#ef4444', padding: '3px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '11px' }}>Delete</button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  <div style={{ backgroundColor: '#0f172a', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                    <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Weight</span>
                    <span style={{ color: '#38bdf8', fontWeight: '700', fontSize: '16px' }}>{entry.weight} kg</span>
                  </div>
                  <div style={{ backgroundColor: '#0f172a', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                    <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Chest / Waist / Arms</span>
                    <span style={{ color: '#f59e0b', fontWeight: '600', fontSize: '14px' }}>
                      {entry.bodyMeasurements?.chest || '--'} / {entry.bodyMeasurements?.waist || '--'} / {entry.bodyMeasurements?.arms || '--'}
                    </span>
                  </div>
                  <div style={{ backgroundColor: '#0f172a', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
                    <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Bench / 5K</span>
                    <span style={{ color: '#8b5cf6', fontWeight: '600', fontSize: '14px' }}>
                      {entry.performanceMetrics?.maxBenchPress || '--'}kg / {entry.performanceMetrics?.runTime5k || '--'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default ProgressTracker;
