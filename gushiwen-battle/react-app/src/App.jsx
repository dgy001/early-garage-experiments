import React, { useState } from 'react';
import { StoryReading } from './components/StoryReading';
import { poemsData } from './data/poems';
import './index.css';

function App() {
  const [currentView, setCurrentView] = useState('reading'); // 'reading' or 'quiz'
  const poem = poemsData[0]; // Currently just hardcoding the first poem for the MVP

  const handleReadingComplete = () => {
    alert('阅读完成！跳转到测验模块 (This will be the Quiz Page next!)');
    setCurrentView('quiz');
  };

  return (
    <div className="app-container">
      {currentView === 'reading' && (
        <StoryReading poem={poem} onComplete={handleReadingComplete} />
      )}
      
      {currentView === 'quiz' && (
        <div style={{ textAlign: 'center', marginTop: '10vh', width: '100%', maxWidth: '800px' }}>
          <h1 style={{ fontSize: '3rem', color: 'var(--accent)', marginBottom: '1rem', letterSpacing: '4px' }}>准备闯关！</h1>
          <p style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>
            你已经走过了这65年的漫长岁月。现在，证明你没有忘记这段记忆。
          </p>
          <div className="story-reading" style={{ marginTop: '3rem', textAlign: 'center' }}>
            <h2 style={{ color: 'var(--text-primary)' }}>测验模块开发中...</h2>
            <button 
              className="btn" 
              style={{ marginTop: '2rem' }}
              onClick={() => setCurrentView('reading')}
            >
              返回阅读
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
