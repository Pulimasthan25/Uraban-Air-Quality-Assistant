import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Wrench, Shield, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';

export default function ChatAssistant({ selectedCity, aqiData }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: `Hello! I am **AeroShield AI**, your GenAI urban smog and clean air navigator. 
Current telemetry for **${selectedCity}** shows an AQI of **${aqiData?.us_aqi || 280}** (${aqiData?.category || 'Hazardous'}).

I can help your household:
1. **Design an inversion-safe daily schedule** (avoiding toxic morning/night ground stagnation).
2. **Deploy low-cost IAQ hacks** (DIY Corsi-Rosenthal filters, damp mopping, kitchen airflow).
3. **Quantify your impact** (micrograms of deep-lung $\\text{PM}_{2.5}$ averted & $\\text{CO}_2$ prevented).

Ask me anything or tap one of the quick scenarios below!`
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toolLogs, setToolLogs] = useState([]);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [householdProfile, setHouseholdProfile] = useState({
    family_size: 4,
    vulnerabilities: ['Asthma', 'Infant (10 months)'],
    home_sqft: 1100,
    commute_km: 15,
    commute_mode: 'petrol car'
  });

  const chatEndRef = useRef(null);

  const quickPrompts = [
    { label: '👶 Infant & Asthma Routine', prompt: 'I have an infant and an asthmatic parent at home. Given current severe winter smog in our city, how should we plan our daily routine today?' },
    { label: '📦 DIY Corsi-Rosenthal Filter', prompt: 'How do I build a DIY Corsi-Rosenthal box air purifier with a box fan and MERV 13 filters? What is its clean air delivery rate (CADR)?' },
    { label: '🚇 Commute Impact Calculation', prompt: 'If I switch my 14 km daily office commute from solo petrol car to metro rail, how much CO2 and tailpipe PM2.5 do I save?' },
    { label: '🪟 Safest Window for Ventilation', prompt: 'When is the safest hour today to briefly ventilate my apartment without letting in ground-trapped smog?' }
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, toolLogs]);

  const handleSend = async (textToSend) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const newMessages = [...messages, { role: 'user', content: query }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);
    setToolLogs([]);

    // Add empty assistant response slot for streaming
    setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          city: selectedCity,
          user_profile: householdProfile
        })
      });

      if (!response.body) throw new Error('ReadableStream not supported.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let currentEvent = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          if (line.startsWith('event: ')) {
            currentEvent = line.replace('event: ', '').trim();
          } else if (line.startsWith('data: ')) {
            const dataStr = line.replace('data: ', '').trim();
            if (!dataStr) continue;

            try {
              const parsed = JSON.parse(dataStr);
              if (currentEvent === 'tool_call') {
                setToolLogs(prev => [...prev, { type: 'call', name: parsed.name, args: parsed.args }]);
              } else if (currentEvent === 'tool_result') {
                setToolLogs(prev => [...prev, { type: 'result', name: parsed.name, result: parsed.result }]);
              } else if (currentEvent === 'message') {
                setMessages(prev => {
                  const updated = [...prev];
                  const lastIdx = updated.length - 1;
                  updated[lastIdx] = {
                    ...updated[lastIdx],
                    content: updated[lastIdx].content + parsed.text
                  };
                  return updated;
                });
              }
            } catch (e) {
              console.error('Error parsing SSE chunk:', e);
            }
          }
        }
      }
    } catch (err) {
      console.error('Streaming error:', err);
      setMessages(prev => {
        const updated = [...prev];
        const lastIdx = updated.length - 1;
        updated[lastIdx] = {
          ...updated[lastIdx],
          content: updated[lastIdx].content + '\n\n*(Could not connect to local backend. Make sure the backend service is running.)*'
        };
        return updated;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: '24px' }}>
      {/* Main Chat Box */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', height: '640px', overflow: 'hidden' }}>
        {/* Chat Header */}
        <div style={{
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          background: 'rgba(0, 0, 0, 0.2)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.2)', padding: '6px', borderRadius: '8px' }}>
              <Bot size={20} color="#34d399" />
            </div>
            <div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#f8fafc' }}>
                AeroShield GenAI Agent
              </div>
              <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                Target: {selectedCity} • Grounded in Real-Time Telemetry & Science Tools
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowProfileModal(!showProfileModal)}
            className="btn-secondary"
            style={{ fontSize: '0.75rem', padding: '6px 12px' }}
          >
            Household Profile ({householdProfile.family_size} members)
          </button>
        </div>

        {/* Messages Stream */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={index}
                style={{
                  display: 'flex',
                  gap: '12px',
                  alignSelf: isUser ? 'flex-end' : 'flex-start',
                  maxWidth: '85%'
                }}
              >
                {!isUser && (
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: 'rgba(16, 185, 129, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <Shield size={16} color="#34d399" />
                  </div>
                )}

                <div style={{
                  background: isUser ? 'linear-gradient(135deg, #059669 0%, #047857 100%)' : 'rgba(255, 255, 255, 0.05)',
                  border: isUser ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                  padding: '14px 18px',
                  color: '#f8fafc',
                  fontSize: '0.9rem',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-wrap'
                }}>
                  {msg.content}
                </div>

                {isUser && (
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <User size={16} color="#ffffff" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Tool Execution Activity Log */}
          {toolLogs.length > 0 && (
            <div style={{
              background: 'rgba(6, 182, 212, 0.08)',
              border: '1px solid rgba(6, 182, 212, 0.25)',
              borderRadius: '12px',
              padding: '12px 16px',
              fontSize: '0.8rem',
              color: '#67e8f9'
            }}>
              <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                <Wrench size={14} /> Active GenAI Tool Execution:
              </div>
              {toolLogs.map((log, i) => (
                <div key={i} style={{ marginBottom: '4px', fontFamily: 'monospace', fontSize: '0.75rem' }}>
                  {log.type === 'call' ? (
                    <span>⚙️ Calling <strong style={{ color: '#ffffff' }}>{log.name}</strong>({JSON.stringify(log.args)})</span>
                  ) : (
                    <span>✅ Returned data from <strong style={{ color: '#ffffff' }}>{log.name}</strong></span>
                  )}
                </div>
              ))}
            </div>
          )}

          {isLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#94a3b8', fontSize: '0.85rem' }}>
              <Sparkles size={16} className="animate-spin" color="#34d399" />
              <span>AeroShield reasoning & querying telemetry...</span>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Input Bar */}
        <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(0, 0, 0, 0.3)' }}>
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            style={{ display: 'flex', gap: '10px' }}
          >
            <input
              type="text"
              placeholder={`Ask AeroShield about routines, air hacks, or emissions in ${selectedCity}...`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              style={{
                flex: 1,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '10px',
                padding: '12px 16px',
                color: '#ffffff',
                fontSize: '0.9rem',
                outline: 'none'
              }}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="btn-primary"
              style={{ opacity: isLoading || !input.trim() ? 0.6 : 1 }}
            >
              <Send size={16} />
              <span>Send</span>
            </button>
          </form>
        </div>
      </div>

      {/* Right Column: Quick Scenario Prompts & Household Config */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="glass-panel" style={{ padding: '20px' }}>
          <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={16} color="#f59e0b" />
            Quick Scenarios
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(qp.prompt)}
                disabled={isLoading}
                style={{
                  textAlign: 'left',
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '10px',
                  padding: '10px 12px',
                  color: '#cbd5e1',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; e.currentTarget.style.borderColor = 'rgba(16, 185, 129, 0.4)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.03)'; e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)'; }}
              >
                <div style={{ fontWeight: 600, color: '#f8fafc', marginBottom: '3px' }}>{qp.label}</div>
                <div style={{ fontSize: '0.7rem', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{qp.prompt}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Household Profile Card */}
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f8fafc' }}>
              Family Profile Context
            </h4>
            <span className="badge" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#34d399' }}>Active</span>
          </div>

          <div style={{ fontSize: '0.8rem', color: '#cbd5e1', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div>👥 <strong>Household:</strong> {householdProfile.family_size} Members</div>
            <div>🩺 <strong>Vulnerabilities:</strong> {householdProfile.vulnerabilities.join(', ')}</div>
            <div>🏠 <strong>Home Area:</strong> {householdProfile.home_sqft} sq ft</div>
            <div>🚗 <strong>Daily Commute:</strong> {householdProfile.commute_km} km ({householdProfile.commute_mode})</div>
          </div>
          <div style={{ marginTop: '12px', fontSize: '0.7rem', color: '#94a3b8', fontStyle: 'italic' }}>
            *AeroShield automatically tailors all schedules, CADR sizes, and precautions to this profile.*
          </div>
        </div>
      </div>
    </div>
  );
}
