import React, { useState, useEffect } from 'react';
import axios from 'axios';

function Reports({ userId, userData }) {
  const [workouts, setWorkouts] = useState([]);
  const [meals, setMeals] = useState([]);
  const [progressData, setProgressData] = useState([]);
  const [reportType, setReportType] = useState('fitness');
  const [dateRange, setDateRange] = useState('all');
  const [generating, setGenerating] = useState(false);

  useEffect(() => { fetchAllData(); }, [userId]);

  const fetchAllData = async () => {
    try {
      const [w, m, p] = await Promise.all([
        axios.get(`http://localhost:3000/api/workout/routine/${userId}`),
        axios.get(`http://localhost:3000/api/nutrition/${userId}`),
        axios.get(`http://localhost:3000/api/progress/${userId}`)
      ]);
      setWorkouts(w.data);
      setMeals(m.data);
      setProgressData(p.data);
    } catch (err) { console.error("Error:", err); }
  };

  const filterByDate = (data) => {
    if (dateRange === 'all') return data;
    const now = new Date();
    let cutoff;
    if (dateRange === '7days') cutoff = new Date(now - 7 * 24 * 60 * 60 * 1000);
    else if (dateRange === '30days') cutoff = new Date(now - 30 * 24 * 60 * 60 * 1000);
    else if (dateRange === '90days') cutoff = new Date(now - 90 * 24 * 60 * 60 * 1000);
    return data.filter(d => new Date(d.date) >= cutoff);
  };

  const exportCSV = (type) => {
    setGenerating(true);
    let csvContent = '';
    let filename = '';

    if (type === 'workouts') {
      csvContent = 'Date,Routine Name,Category,Exercise,Sets,Reps,Weight(kg),Notes\n';
      filterByDate(workouts).forEach(w => {
        w.exercises.forEach(ex => {
          csvContent += `"${new Date(w.date).toLocaleDateString()}","${w.routineName}","${w.category}","${ex.name}",${ex.sets},${ex.reps},${ex.weight},"${ex.notes || ''}"\n`;
        });
      });
      filename = `workout_report_${new Date().toISOString().slice(0,10)}.csv`;
    } else if (type === 'nutrition') {
      csvContent = 'Date,Meal Type,Food Item,Quantity,Calories,Protein(g),Carbs(g),Fat(g)\n';
      filterByDate(meals).forEach(m => {
        m.items.forEach(item => {
          csvContent += `"${new Date(m.date).toLocaleDateString()}","${m.mealType}","${item.name}","${item.quantity}",${item.calories},${item.protein || 0},${item.carbs || 0},${item.fat || 0}\n`;
        });
      });
      filename = `nutrition_report_${new Date().toISOString().slice(0,10)}.csv`;
    } else if (type === 'progress') {
      csvContent = 'Date,Weight(kg),Chest(in),Waist(in),Arms(in),5K Run Time,Max Bench Press(kg)\n';
      filterByDate(progressData).forEach(p => {
        csvContent += `"${new Date(p.date).toLocaleDateString()}",${p.weight},${p.bodyMeasurements?.chest || ''},${p.bodyMeasurements?.waist || ''},${p.bodyMeasurements?.arms || ''},"${p.performanceMetrics?.runTime5k || ''}",${p.performanceMetrics?.maxBenchPress || ''}\n`;
      });
      filename = `progress_report_${new Date().toISOString().slice(0,10)}.csv`;
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
    
    setTimeout(() => setGenerating(false), 1000);
  };

  const exportPDF = () => {
    setGenerating(true);
    const filteredWorkouts = filterByDate(workouts);
    const filteredMeals = filterByDate(meals);
    const filteredProgress = filterByDate(progressData);

    const totalCalories = filteredMeals.reduce((sum, m) => sum + m.totalCalories, 0);
    const totalExercises = filteredWorkouts.reduce((sum, w) => sum + w.exercises.length, 0);

    const printContent = `
      <html>
      <head>
        <title>Fitness Report - ${userData.name}</title>
        <style>
          body { font-family: 'Segoe UI', sans-serif; padding: 40px; color: #1e293b; }
          h1 { color: #0f172a; border-bottom: 3px solid #38bdf8; padding-bottom: 10px; }
          h2 { color: #334155; margin-top: 30px; border-bottom: 1px solid #e2e8f0; padding-bottom: 8px; }
          table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
          th { background: #f1f5f9; padding: 10px; text-align: left; border: 1px solid #e2e8f0; }
          td { padding: 8px 10px; border: 1px solid #e2e8f0; }
          .stat-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin: 20px 0; }
          .stat-card { background: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px; text-align: center; }
          .stat-value { font-size: 28px; font-weight: 700; color: #0f172a; }
          .stat-label { font-size: 12px; color: #64748b; text-transform: uppercase; }
          .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 12px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <h1>🏋️ Fitness Progress Report</h1>
        <p><strong>Athlete:</strong> ${userData.name} | <strong>Email:</strong> ${userData.email} | <strong>Goal:</strong> ${userData.fitnessGoal || 'N/A'}</p>
        <p><strong>Report Date:</strong> ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>

        <div class="stat-grid">
          <div class="stat-card"><div class="stat-value">${filteredWorkouts.length}</div><div class="stat-label">Workouts</div></div>
          <div class="stat-card"><div class="stat-value">${totalExercises}</div><div class="stat-label">Exercises</div></div>
          <div class="stat-card"><div class="stat-value">${filteredMeals.length}</div><div class="stat-label">Meals Logged</div></div>
          <div class="stat-card"><div class="stat-value">${totalCalories}</div><div class="stat-label">Total Calories</div></div>
        </div>

        ${filteredWorkouts.length > 0 ? `
        <h2>Workout Summary</h2>
        <table>
          <thead><tr><th>Date</th><th>Routine</th><th>Category</th><th>Exercises</th></tr></thead>
          <tbody>
            ${filteredWorkouts.map(w => `<tr>
              <td>${new Date(w.date).toLocaleDateString()}</td>
              <td><strong>${w.routineName}</strong></td>
              <td>${w.category}</td>
              <td>${w.exercises.map(e => `${e.name} (${e.sets}×${e.reps})`).join(', ')}</td>
            </tr>`).join('')}
          </tbody>
        </table>` : ''}

        ${filteredMeals.length > 0 ? `
        <h2>Nutrition Summary</h2>
        <table>
          <thead><tr><th>Date</th><th>Meal</th><th>Items</th><th>Calories</th></tr></thead>
          <tbody>
            ${filteredMeals.map(m => `<tr>
              <td>${new Date(m.date).toLocaleDateString()}</td>
              <td>${m.mealType}</td>
              <td>${m.items.map(i => i.name).join(', ')}</td>
              <td><strong>${m.totalCalories} kcal</strong></td>
            </tr>`).join('')}
          </tbody>
        </table>` : ''}

        ${filteredProgress.length > 0 ? `
        <h2>Progress History</h2>
        <table>
          <thead><tr><th>Date</th><th>Weight</th><th>Chest</th><th>Waist</th><th>Arms</th><th>Bench PR</th><th>5K Time</th></tr></thead>
          <tbody>
            ${filteredProgress.map(p => `<tr>
              <td>${new Date(p.date).toLocaleDateString()}</td>
              <td><strong>${p.weight} kg</strong></td>
              <td>${p.bodyMeasurements?.chest || '-'}"</td>
              <td>${p.bodyMeasurements?.waist || '-'}"</td>
              <td>${p.bodyMeasurements?.arms || '-'}"</td>
              <td>${p.performanceMetrics?.maxBenchPress || '-'} kg</td>
              <td>${p.performanceMetrics?.runTime5k || '-'}</td>
            </tr>`).join('')}
          </tbody>
        </table>` : ''}

        <div class="footer">
          <p>Generated by Fitness Pro Analytics — ${new Date().toLocaleString()}</p>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); setGenerating(false); }, 500);
  };

  const sectionStyle = { backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' };
  const filteredWorkoutCount = filterByDate(workouts).length;
  const filteredMealCount = filterByDate(meals).length;
  const filteredProgressCount = filterByDate(progressData).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', maxWidth: '800px' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ margin: '0 0 6px', color: '#f8fafc', fontSize: '22px' }}> Reports & Export</h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Generate and download your fitness data reports</p>
      </div>

      {/* Date Range Filter */}
      <div style={sectionStyle}>
        <h4 style={{ margin: '0 0 14px', color: '#38bdf8', fontSize: '16px' }}> Select Date Range</h4>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {[
            { key: 'all', label: 'All Time' },
            { key: '7days', label: 'Last 7 Days' },
            { key: '30days', label: 'Last 30 Days' },
            { key: '90days', label: 'Last 90 Days' }
          ].map(range => (
            <button key={range.key} onClick={() => setDateRange(range.key)} style={{
              padding: '8px 20px', borderRadius: '20px', border: 'none', cursor: 'pointer',
              fontSize: '13px', fontWeight: '600', transition: 'all 0.2s ease',
              backgroundColor: dateRange === range.key ? '#38bdf8' : '#0f172a',
              color: dateRange === range.key ? '#0f172a' : '#94a3b8'
            }}>
              {range.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginTop: '16px' }}>
          <div style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '10px', textAlign: 'center' }}>
            <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Workouts</span>
            <span style={{ color: '#38bdf8', fontSize: '22px', fontWeight: '700' }}>{filteredWorkoutCount}</span>
          </div>
          <div style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '10px', textAlign: 'center' }}>
            <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Meals</span>
            <span style={{ color: '#4ade80', fontSize: '22px', fontWeight: '700' }}>{filteredMealCount}</span>
          </div>
          <div style={{ backgroundColor: '#0f172a', padding: '14px', borderRadius: '10px', textAlign: 'center' }}>
            <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Progress</span>
            <span style={{ color: '#f59e0b', fontSize: '22px', fontWeight: '700' }}>{filteredProgressCount}</span>
          </div>
        </div>
      </div>

      {/* CSV Export Options */}
      <div style={sectionStyle}>
        <h4 style={{ margin: '0 0 16px', color: '#38bdf8', fontSize: '16px' }}> Export as CSV</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
          {[
            { type: 'workouts', label: 'Workout Data', icon: '', color: '#38bdf8', count: filteredWorkoutCount },
            { type: 'nutrition', label: 'Nutrition Data', icon: '', color: '#4ade80', count: filteredMealCount },
            { type: 'progress', label: 'Progress Data', icon: '', color: '#f59e0b', count: filteredProgressCount }
          ].map(item => (
            <div key={item.type} style={{
              backgroundColor: '#0f172a', padding: '20px', borderRadius: '12px',
              border: '1px solid #334155', textAlign: 'center'
            }}>
              <span style={{ fontSize: '32px', display: 'block', marginBottom: '10px' }}>{item.icon}</span>
              <p style={{ margin: '0 0 4px', color: '#f8fafc', fontWeight: '600', fontSize: '14px' }}>{item.label}</p>
              <p style={{ margin: '0 0 14px', color: '#94a3b8', fontSize: '12px' }}>{item.count} entries</p>
              <button onClick={() => exportCSV(item.type)} disabled={item.count === 0 || generating} style={{
                backgroundColor: item.count > 0 ? item.color : '#475569',
                color: '#0f172a', padding: '8px 16px', border: 'none', borderRadius: '8px',
                fontWeight: '600', cursor: item.count > 0 ? 'pointer' : 'not-allowed', fontSize: '13px',
                width: '100%'
              }}>
                {generating ? '⏳ ...' : '⬇️ Download CSV'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* PDF Export */}
      <div style={sectionStyle}>
        <h4 style={{ margin: '0 0 12px', color: '#38bdf8', fontSize: '16px' }}>📄 Export as PDF</h4>
        <p style={{ color: '#94a3b8', fontSize: '13px', margin: '0 0 16px' }}>
          Generate a comprehensive fitness report with all your data in a printable PDF format.
        </p>
        <button onClick={exportPDF} disabled={generating} style={{
          backgroundColor: '#8b5cf6', color: '#fff', padding: '14px 28px', border: 'none',
          borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '15px',
          boxShadow: '0 4px 14px rgba(139, 92, 246, 0.3)', transition: 'all 0.2s ease'
        }}>
          {generating ? '⏳ Generating...' : '📄 Generate Full PDF Report'}
        </button>
      </div>
    </div>
  );
}

export default Reports;
