import React, { useState } from 'react';

function Support({ userData }) {
  const [activeSection, setActiveSection] = useState('contact');
  const [contactForm, setContactForm] = useState({ subject: '', category: 'general', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Save to localStorage as support ticket
    const tickets = JSON.parse(localStorage.getItem(`tickets_${userData._id}`) || '[]');
    tickets.push({
      id: Date.now(),
      ...contactForm,
      email: userData.email,
      name: userData.name,
      status: 'submitted',
      date: new Date().toISOString()
    });
    localStorage.setItem(`tickets_${userData._id}`, JSON.stringify(tickets));
    setSubmitted(true);
    setContactForm({ subject: '', category: 'general', message: '' });
    setTimeout(() => setSubmitted(false), 3000);
  };

  const faqs = [
    {
      q: "How do I track a workout?",
      a: "Navigate to the 'Workouts' section from the sidebar. Create a new routine by entering a name, selecting a category, and adding exercises with their sets, reps, and weights."
    },
    {
      q: "How do I log my meals?",
      a: "Go to the 'Nutrition' section. Select a meal type (Breakfast, Lunch, Dinner, or Snack), add food items with their nutritional details, and save the meal entry."
    },
    {
      q: "How can I track my body measurements?",
      a: "Visit the 'Progress' section. You can log your body weight, chest, waist, and arm measurements, as well as performance metrics like 5K run time and max bench press."
    },
    {
      q: "Can I export my data?",
      a: "Yes! Go to the 'Reports' section where you can export your workout, nutrition, and progress data as CSV files or generate a comprehensive PDF report."
    },
    {
      q: "How do I set workout reminders?",
      a: "Navigate to the 'Notifications' section. You can set custom reminders for workouts, meal times, goal checks, and progress logging with optional daily repeat."
    },
    {
      q: "How do I update my profile?",
      a: "Click the 'Edit Profile' button on the dashboard sidebar. You can update your name, age, weight, height, gender, and fitness goal."
    },
    {
      q: "What charts and analytics are available?",
      a: "The 'Analytics' section provides workout distribution charts, exercise weight progression, macronutrient distribution pie charts, daily calorie trends, and various summary statistics."
    },
    {
      q: "Can I change the units of measurement?",
      a: "Yes, go to 'Settings' where you can switch between kg/lbs for weight, cm/feet for height, and inches/cm for body measurements."
    }
  ];

  const [expandedFaq, setExpandedFaq] = useState(null);

  const inputStyle = { 
    width: '100%', padding: '12px 14px', backgroundColor: '#0f172a', 
    border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc', 
    fontSize: '14px', outline: 'none', boxSizing: 'border-box' 
  };

  const sectionStyle = { backgroundColor: '#1e293b', padding: '24px', borderRadius: '16px', border: '1px solid #334155' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%', maxWidth: '800px' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ margin: '0 0 6px', color: '#f8fafc', fontSize: '22px' }}>💬 Help & Support</h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Get help, report issues, or provide feedback</p>
      </div>

      {/* Tab Switcher */}
      <div style={{ display: 'flex', gap: '8px', backgroundColor: '#1e293b', padding: '8px', borderRadius: '14px', border: '1px solid #334155', width: 'fit-content' }}>
        {[
          { key: 'contact', label: '📩 Contact Us' },
          { key: 'faq', label: '❓ FAQ' },
          { key: 'report', label: '🐛 Report Issue' }
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveSection(tab.key)} style={{
            padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            fontSize: '14px', fontWeight: '600', transition: 'all 0.2s ease',
            backgroundColor: activeSection === tab.key ? '#38bdf8' : 'transparent',
            color: activeSection === tab.key ? '#0f172a' : '#94a3b8'
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* CONTACT FORM */}
      {activeSection === 'contact' && (
        <div style={sectionStyle}>
          <h3 style={{ margin: '0 0 20px', color: '#38bdf8', fontSize: '18px' }}>📩 Send us a Message</h3>
          
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <p style={{ fontSize: '48px', margin: '0 0 12px' }}>✅</p>
              <h3 style={{ color: '#4ade80', margin: '0 0 8px' }}>Message Sent Successfully!</h3>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>We'll get back to you as soon as possible.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Subject</label>
                  <input type="text" placeholder="Brief description of your query" value={contactForm.subject} onChange={(e) => setContactForm({...contactForm, subject: e.target.value})} style={inputStyle} required />
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Category</label>
                  <select value={contactForm.category} onChange={(e) => setContactForm({...contactForm, category: e.target.value})} style={inputStyle}>
                    <option value="general">General Inquiry</option>
                    <option value="feedback">Feedback</option>
                    <option value="feature">Feature Request</option>
                    <option value="billing">Billing</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Your Message</label>
                <textarea 
                  placeholder="Describe your question, feedback, or issue in detail..." 
                  value={contactForm.message} 
                  onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                  rows={6}
                  style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
                  required 
                />
              </div>

              <div style={{ backgroundColor: '#0f172a', padding: '12px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '16px' }}>ℹ️</span>
                <span style={{ color: '#94a3b8', fontSize: '12px' }}>Response will be sent to: <strong style={{ color: '#f8fafc' }}>{userData.email}</strong></span>
              </div>

              <button type="submit" style={{
                backgroundColor: '#38bdf8', color: '#0f172a', padding: '14px',
                border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '15px',
                boxShadow: '0 4px 14px rgba(56, 189, 248, 0.2)'
              }}>
                📤 Send Message
              </button>
            </form>
          )}
        </div>
      )}

      {/* FAQ SECTION */}
      {activeSection === 'faq' && (
        <div style={sectionStyle}>
          <h3 style={{ margin: '0 0 20px', color: '#38bdf8', fontSize: '18px' }}>❓ Frequently Asked Questions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {faqs.map((faq, idx) => (
              <div key={idx} style={{
                backgroundColor: '#0f172a', borderRadius: '12px',
                border: `1px solid ${expandedFaq === idx ? '#38bdf8' : '#334155'}`,
                overflow: 'hidden', transition: 'border-color 0.2s ease'
              }}>
                <button onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)} style={{
                  width: '100%', padding: '16px 18px', backgroundColor: 'transparent',
                  border: 'none', cursor: 'pointer', color: '#f8fafc', fontSize: '14px',
                  fontWeight: '500', textAlign: 'left', display: 'flex',
                  justifyContent: 'space-between', alignItems: 'center'
                }}>
                  <span>{faq.q}</span>
                  <span style={{ color: '#38bdf8', fontSize: '18px', transition: 'transform 0.2s ease', transform: expandedFaq === idx ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                    ▼
                  </span>
                </button>
                {expandedFaq === idx && (
                  <div style={{ padding: '0 18px 16px', color: '#94a3b8', fontSize: '13px', lineHeight: '1.6', borderTop: '1px solid #334155', marginTop: '-2px', paddingTop: '14px' }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REPORT ISSUE */}
      {activeSection === 'report' && (
        <div style={sectionStyle}>
          <h3 style={{ margin: '0 0 20px', color: '#38bdf8', fontSize: '18px' }}>🐛 Report an Issue</h3>
          
          {submitted ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <p style={{ fontSize: '48px', margin: '0 0 12px' }}>✅</p>
              <h3 style={{ color: '#4ade80', margin: '0 0 8px' }}>Issue Reported!</h3>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>Thank you for helping us improve.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Issue Title</label>
                <input type="text" placeholder="Brief description of the bug or issue" value={contactForm.subject} onChange={(e) => setContactForm({...contactForm, subject: e.target.value, category: 'bug'})} style={inputStyle} required />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', display: 'block', marginBottom: '4px' }}>Steps to Reproduce</label>
                <textarea 
                  placeholder="1. Go to...\n2. Click on...\n3. The issue occurs when..." 
                  value={contactForm.message} 
                  onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                  rows={6}
                  style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
                  required 
                />
              </div>

              <div style={{ backgroundColor: '#0f172a', padding: '14px 16px', borderRadius: '10px' }}>
                <span style={{ color: '#94a3b8', fontSize: '12px' }}>System Info (auto-captured)</span>
                <div style={{ marginTop: '8px', display: 'flex', gap: '16px', fontSize: '12px' }}>
                  <span style={{ color: '#64748b' }}>Browser: <span style={{ color: '#f8fafc' }}>{navigator.userAgent.split(' ').slice(-2).join(' ')}</span></span>
                  <span style={{ color: '#64748b' }}>User: <span style={{ color: '#f8fafc' }}>{userData.email}</span></span>
                </div>
              </div>

              <button type="submit" style={{
                backgroundColor: '#ef4444', color: '#fff', padding: '14px',
                border: 'none', borderRadius: '10px', fontWeight: '700', cursor: 'pointer', fontSize: '15px',
                boxShadow: '0 4px 14px rgba(239, 68, 68, 0.2)'
              }}>
                🐛 Submit Bug Report
              </button>
            </form>
          )}
        </div>
      )}

      {/* Quick Help Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
        {[
          { icon: '📧', label: 'Email Us', detail: 'support@fitnesspro.com', color: '#38bdf8' },
          { icon: '📞', label: 'Call Us', detail: '+1 (800) 123-4567', color: '#4ade80' },
          { icon: '🕐', label: 'Support Hours', detail: 'Mon-Fri, 9AM-6PM', color: '#f59e0b' }
        ].map((card, idx) => (
          <div key={idx} style={{
            backgroundColor: '#1e293b', padding: '20px', borderRadius: '14px',
            border: '1px solid #334155', textAlign: 'center'
          }}>
            <span style={{ fontSize: '28px', display: 'block', marginBottom: '8px' }}>{card.icon}</span>
            <p style={{ margin: '0 0 4px', color: '#f8fafc', fontWeight: '600', fontSize: '14px' }}>{card.label}</p>
            <p style={{ margin: 0, color: card.color, fontSize: '13px' }}>{card.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Support;
