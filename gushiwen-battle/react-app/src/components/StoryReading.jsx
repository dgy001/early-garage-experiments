import React, { useState, useEffect } from 'react';

const parseText = (text) => {
  const parts = text.split(/(\*[^*]+\*)/g);
  let charArray = [];
  parts.forEach(part => {
    if (part.startsWith('*') && part.endsWith('*')) {
      const chars = part.slice(1, -1).split('');
      chars.forEach(c => charArray.push({ char: c, isHighlight: true }));
    } else {
      const chars = part.split('');
      chars.forEach(c => charArray.push({ char: c, isHighlight: false }));
    }
  });
  return charArray;
};

const ParagraphBlock = ({ title, text, isActive, isPast, onFinished }) => {
  const chars = parseText(text);
  const charDelay = 0.03; // 30ms between each character starting
  const animDuration = 0.8; // 800ms for each character to fully fade in

  useEffect(() => {
    if (isActive && !isPast) {
      const totalTime = (chars.length * charDelay + animDuration) * 1000;
      const timer = setTimeout(() => {
        if (onFinished) onFinished();
      }, totalTime);
      return () => clearTimeout(timer);
    }
  }, [isActive, isPast, chars.length, onFinished]);

  return (
    <div className="paragraph-block">
      <h3>{title}</h3>
      <p>
        {chars.map((item, index) => {
          let className = item.isHighlight ? "poem-word " : "";
          let style = {};
          
          if (isPast) {
            className += "revealed";
            style.opacity = 1;
          } else if (isActive) {
            className += "fade-in-char";
            style.animationDelay = `${index * charDelay}s`;
          } else {
            style.opacity = 0;
          }

          return (
            <span key={index} className={className.trim()} style={style}>
              {item.char}
            </span>
          );
        })}
      </p>
    </div>
  );
};

export const StoryReading = ({ poem, onComplete }) => {
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [isCurrentSegmentFinished, setIsCurrentSegmentFinished] = useState(false);
  const [visibleSegments, setVisibleSegments] = useState([0]);

  const handleNext = () => {
    if (currentSegmentIndex < poem.segments.length - 1) {
      const nextIndex = currentSegmentIndex + 1;
      setCurrentSegmentIndex(nextIndex);
      setVisibleSegments((prev) => [...prev, nextIndex]);
      setIsCurrentSegmentFinished(false);
      
      setTimeout(() => {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }, 100);
    } else {
      if (onComplete) onComplete();
    }
  };

  const isLastSegment = currentSegmentIndex === poem.segments.length - 1;

  return (
    <div className="story-reading">
      <h1 className="poem-title">{poem.title}</h1>
      
      <div className="paragraphs-container">
        {visibleSegments.map((index) => {
          const segment = poem.segments[index];
          return (
            <ParagraphBlock
              key={index}
              title={segment.title}
              text={segment.text}
              isActive={index === currentSegmentIndex}
              isPast={index < currentSegmentIndex}
              onFinished={() => setIsCurrentSegmentFinished(true)}
            />
          );
        })}
      </div>

      <div className="controls">
        <button 
          className="btn" 
          onClick={handleNext} 
          disabled={!isCurrentSegmentFinished}
          style={{ opacity: isCurrentSegmentFinished ? 1 : 0.3 }}
        >
          {isLastSegment ? "开始闯关" : "下一段 ▼"}
        </button>
      </div>
    </div>
  );
};
