import React from 'react';

const TextOutput = ({ transcript, interimTranscript, isRecording }) => {
  const displayText = transcript + (interimTranscript || '');
  const hasInterim = interimTranscript && interimTranscript.length > 0;
  
  return (
    <div className="text-output-container">
      <div className="text-output">
        {displayText ? (
          <>
            <div className="final-text">{transcript}</div>
            {interimTranscript && (
              <div className="interim-text">{interimTranscript}</div>
            )}
          </>
        ) : (
          <div className="placeholder-text">
            {isRecording 
              ? "🎤 Listening... Start speaking to see your words appear here." 
              : "📝 Your transcribed text will appear here. Click the microphone to start recording."}
          </div>
        )}
        
        {(isRecording || hasInterim) && (
          <div className={`typing-indicator ${hasInterim ? 'instant-active' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}
        
        {hasInterim && (
          <div className="instant-feedback">
            ⚡ Converting instantly...
          </div>
        )}
      </div>
      
      <div className="text-stats">
        <span>Words: {transcript.trim().split(/\s+/).filter(word => word.length > 0).length}</span>
        <span>Characters: {transcript.length}</span>
      </div>
    </div>
  );
};

export default TextOutput;
