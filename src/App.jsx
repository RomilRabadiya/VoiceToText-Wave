import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Copy, Trash2, Download, Palette, Keyboard, Save, FileText, Settings, Zap, Users, Shield } from 'lucide-react';
import WaveformVisualizer from './components/WaveformVisualizer';
import TextOutput from './components/TextOutput';
import { ThemeProvider, useTheme } from './components/ThemeProvider';
import { TranscriptionProvider, useTranscription } from './components/TranscriptionProvider';
import './App.css';

const AppContent = () => {
  const { getTheme, currentTheme, themes, switchTheme, isAnimating } = useTheme();
  const {
    isRecording,
    transcript,
    interimTranscript,
    transcriptionEngine,
    confidence,
    speakerInfo,
    processingStats,
    amazonFeatures,
    startTranscription,
    stopTranscription,
    clearTranscript,
    switchEngine,
    enableSpeakerDiarization,
    setCustomVocabulary,
    enableContentRedaction,
    setLanguage,
    getEngineStats,
    addSessionSeparators,
    setAddSessionSeparators
  } = useTranscription();
  
  const [isSupported, setIsSupported] = useState(true);
  const [audioStream, setAudioStream] = useState(null);
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [showTranscribeSettings, setShowTranscribeSettings] = useState(false);
  const [autoSave, setAutoSave] = useState(true);
  const [keyboardShortcuts, setKeyboardShortcuts] = useState(true);
  
  const autoSaveIntervalRef = useRef(null);
  const mediaStreamRef = useRef(null);

  useEffect(() => {
    // Check if browser supports required APIs
    const hasWebSpeech = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    const hasMediaDevices = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    
    if (!hasWebSpeech && !hasMediaDevices) {
      setIsSupported(false);
      return;
    }

    setIsSupported(true);
    console.log(`🚀 Transcription engines available: ${transcriptionEngine === 'amazon' ? 'Amazon Transcribe (Primary)' : 'Web Speech API'} + Web Speech API (Fallback)`);
  }, [transcriptionEngine]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!keyboardShortcuts) return;
    
    const handleKeyPress = (event) => {
      // Ctrl/Cmd + R - Start/Stop recording
      if ((event.ctrlKey || event.metaKey) && event.key === 'r') {
        event.preventDefault();
        isRecording ? stopTranscription() : startTranscription();
      }
      
      // Ctrl/Cmd + S - Save transcript
      if ((event.ctrlKey || event.metaKey) && event.key === 's') {
        event.preventDefault();
        if (transcript) downloadAsText();
      }
      
      // Ctrl/Cmd + C - Copy transcript
      if ((event.ctrlKey || event.metaKey) && event.key === 'c' && event.shiftKey) {
        event.preventDefault();
        if (transcript) copyToClipboard();
      }
      
      // Ctrl/Cmd + Backspace - Clear transcript
      if ((event.ctrlKey || event.metaKey) && event.key === 'Backspace') {
        event.preventDefault();
        clearTranscript();
      }
      
      // Ctrl/Cmd + T - Toggle theme selector
      if ((event.ctrlKey || event.metaKey) && event.key === 't') {
        event.preventDefault();
        setShowThemeSelector(!showThemeSelector);
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isRecording, transcript, keyboardShortcuts, showThemeSelector]);

  // Auto-save functionality
  useEffect(() => {
    if (autoSave && transcript) {
      if (autoSaveIntervalRef.current) {
        clearTimeout(autoSaveIntervalRef.current);
      }
      
      autoSaveIntervalRef.current = setTimeout(() => {
        localStorage.setItem('voiceToText-autosave', transcript);
        localStorage.setItem('voiceToText-autosave-timestamp', Date.now());
      }, 2000); // Auto-save after 2 seconds of inactivity
    }
    
    return () => {
      if (autoSaveIntervalRef.current) {
        clearTimeout(autoSaveIntervalRef.current);
      }
    };
  }, [transcript, autoSave]);

  // Load auto-saved content on mount
  useEffect(() => {
    const savedTranscript = localStorage.getItem('voiceToText-autosave');
    const savedTimestamp = localStorage.getItem('voiceToText-autosave-timestamp');
    
    if (savedTranscript && savedTimestamp) {
      const timeDiff = Date.now() - parseInt(savedTimestamp);
      // Load if saved within last 24 hours
      if (timeDiff < 24 * 60 * 60 * 1000) {
        // Note: The transcript is managed by TranscriptionProvider
        console.log('Auto-saved transcript found:', savedTranscript.slice(0, 100) + '...');
      }
    }
  }, []);

  // Audio stream management for waveform visualization
  const startAudioStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
          sampleRate: transcriptionEngine === 'amazon' ? 44100 : 16000,
          channelCount: 1,
          latency: 0
        } 
      });
      
      setAudioStream(stream);
      mediaStreamRef.current = stream;
    } catch (error) {
      console.error('Error accessing microphone for waveform:', error);
    }
  };

  const stopAudioStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      setAudioStream(null);
      mediaStreamRef.current = null;
    }
  };

  // Sync audio stream with transcription
  useEffect(() => {
    if (isRecording && !audioStream) {
      startAudioStream();
    } else if (!isRecording && audioStream) {
      stopAudioStream();
    }
  }, [isRecording]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcript).then(() => {
      alert('Text copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy text: ', err);
    });
  };

  const downloadAsText = () => {
    const element = document.createElement('a');
    const file = new Blob([transcript], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'voice-transcript.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (!isSupported) {
    return (
      <div className="app">
        <div className="error-container">
          <h1>🚫 Browser Not Supported</h1>
          <p>
            Your browser doesn't support Speech Recognition. 
            Please use Chrome, Edge, or Safari for the best experience.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`app ${isAnimating ? 'theme-transitioning' : ''}`}>
      <div className="container advanced">
        <header className="header advanced">
          <div className="header-content">
            <h1>🎤 Voice to Text with Waveform</h1>
            <p>Advanced real-time speech recognition with stunning visualizations</p>
          </div>
          
          <div className="header-controls">
            <button 
              className={`theme-btn ${showThemeSelector ? 'active' : ''}`}
              onClick={() => setShowThemeSelector(!showThemeSelector)}
              title="Change Theme (Ctrl+T)"
            >
              <Palette size={18} />
            </button>
            
            <button 
              className={`settings-btn ${showAdvancedSettings ? 'active' : ''}`}
              onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
              title="Advanced Settings"
            >
              <Settings size={18} />
            </button>
            
            <button 
              className={`transcribe-btn ${showTranscribeSettings ? 'active' : ''}`}
              onClick={() => setShowTranscribeSettings(!showTranscribeSettings)}
              title="Amazon Transcribe Settings"
            >
              <Zap size={18} />
            </button>
          </div>
          
          {showThemeSelector && (
            <div className="theme-selector">
              {Object.entries(themes).map(([key, theme]) => (
                <button
                  key={key}
                  className={`theme-option ${currentTheme === key ? 'active' : ''}`}
                  onClick={() => switchTheme(key)}
                  style={{
                    '--theme-primary': theme.primary,
                    '--theme-secondary': theme.secondary
                  }}
                >
                  <div className="theme-preview">
                    <div className="color-dot primary" style={{ backgroundColor: theme.primary }}></div>
                    <div className="color-dot secondary" style={{ backgroundColor: theme.secondary }}></div>
                    <div className="color-dot accent" style={{ backgroundColor: theme.accent }}></div>
                  </div>
                  <span>{theme.name}</span>
                </button>
              ))}
            </div>
          )}
          
          {showAdvancedSettings && (
            <div className="advanced-settings-panel">
              <div className="setting-group">
                <label className="setting-toggle">
                  <input 
                    type="checkbox" 
                    checked={autoSave} 
                    onChange={(e) => setAutoSave(e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="setting-label">Auto-save transcripts</span>
                </label>
                
                <label className="setting-toggle">
                  <input 
                    type="checkbox" 
                    checked={keyboardShortcuts} 
                    onChange={(e) => setKeyboardShortcuts(e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="setting-label">Keyboard shortcuts</span>
                </label>
                
                <label className="setting-toggle">
                  <input 
                    type="checkbox" 
                    checked={addSessionSeparators} 
                    onChange={(e) => setAddSessionSeparators(e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                  <span className="setting-label">Session separators</span>
                </label>
              </div>
              
              {keyboardShortcuts && (
                <div className="shortcuts-info">
                  <h4>Keyboard Shortcuts:</h4>
                  <div className="shortcut-list">
                    <div className="shortcut-item">
                      <kbd>Ctrl+R</kbd> <span>Start/Stop Recording</span>
                    </div>
                    <div className="shortcut-item">
                      <kbd>Ctrl+S</kbd> <span>Save Transcript</span>
                    </div>
                    <div className="shortcut-item">
                      <kbd>Ctrl+Shift+C</kbd> <span>Copy Text</span>
                    </div>
                    <div className="shortcut-item">
                      <kbd>Ctrl+T</kbd> <span>Toggle Themes</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {showTranscribeSettings && (
            <div className="transcribe-settings-panel">
              <div className="engine-selector">
                <h4>🚀 Transcription Engine</h4>
                <div className="engine-options">
                  <button 
                    className={`engine-option ${transcriptionEngine === 'amazon' ? 'active' : ''}`}
                    onClick={() => switchEngine('amazon')}
                  >
                    <Zap size={16} />
                    <span>Amazon Transcribe</span>
                    <div className="engine-badge premium">Enterprise</div>
                  </button>
                  <button 
                    className={`engine-option ${transcriptionEngine === 'webspeech' ? 'active' : ''}`}
                    onClick={() => switchEngine('webspeech')}
                  >
                    <Mic size={16} />
                    <span>Web Speech API</span>
                    <div className="engine-badge basic">Basic</div>
                  </button>
                </div>
              </div>
              
              {transcriptionEngine === 'amazon' && (
                <div className="amazon-features">
                  <div className="real-voice-note">
                    ✅ <strong>Real Voice Recognition Active</strong> - Only your actual speech will be transcribed
                  </div>
                  <h4>🎯 Amazon Transcribe Features</h4>
                  
                  <div className="feature-group">
                    <label className="feature-toggle">
                      <input 
                        type="checkbox" 
                        checked={amazonFeatures.speakerDiarization} 
                        onChange={(e) => enableSpeakerDiarization(e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                      <div className="feature-info">
                        <span className="feature-label">Speaker Diarization</span>
                        <small>Identify who said what</small>
                      </div>
                      <Users size={16} className="feature-icon" />
                    </label>
                    
                    <label className="feature-toggle">
                      <input 
                        type="checkbox" 
                        checked={amazonFeatures.contentRedaction} 
                        onChange={(e) => enableContentRedaction(e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                      <div className="feature-info">
                        <span className="feature-label">Content Redaction</span>
                        <small>Hide sensitive information</small>
                      </div>
                      <Shield size={16} className="feature-icon" />
                    </label>
                  </div>
                  
                  <div className="custom-vocabulary">
                    <label>Custom Vocabulary:</label>
                    <input 
                      type="text" 
                      placeholder="Enter vocabulary name"
                      value={amazonFeatures.customVocabulary}
                      onChange={(e) => setCustomVocabulary(e.target.value)}
                      className="vocab-input"
                    />
                  </div>
                  
                  <div className="stats-display">
                    <h5>📊 Processing Stats</h5>
                    <div className="stat-row">
                      <span>Confidence:</span>
                      <span className="stat-value">{(confidence * 100).toFixed(1)}%</span>
                    </div>
                    <div className="stat-row">
                      <span>Latency:</span>
                      <span className="stat-value">{processingStats.latency || 0}ms</span>
                    </div>
                    <div className="stat-row">
                      <span>Words Processed:</span>
                      <span className="stat-value">{processingStats.wordsProcessed || 0}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </header>

        <div className="recording-section">
          <div className="controls">
            <button
              className={`record-btn ${isRecording ? 'recording' : ''}`}
              onClick={isRecording ? stopTranscription : startTranscription}
              disabled={!isSupported}
            >
              {isRecording ? <MicOff size={32} /> : <Mic size={32} />}
              <span>{isRecording ? 'Stop Recording' : 'Start Recording'}</span>
            </button>
          </div>

          <WaveformVisualizer 
            audioStream={audioStream} 
            isRecording={isRecording}
            theme={currentTheme}
          />
        </div>

        <div className="text-section">
          <div className="text-controls advanced">
            <button onClick={copyToClipboard} disabled={!transcript} className="control-btn copy">
              <Copy size={16} />
              <span>Copy</span>
              {keyboardShortcuts && <kbd className="shortcut">Ctrl+Shift+C</kbd>}
            </button>
            <button onClick={downloadAsText} disabled={!transcript} className="control-btn download">
              <Download size={16} />
              <span>Download</span>
              {keyboardShortcuts && <kbd className="shortcut">Ctrl+S</kbd>}
            </button>
            <button onClick={clearTranscript} disabled={!transcript && !interimTranscript} className="control-btn clear">
              <Trash2 size={16} />
              <span>Clear</span>
              {keyboardShortcuts && <kbd className="shortcut">Ctrl+⌫</kbd>}
            </button>
            {autoSave && (
              <div className="auto-save-indicator">
                <Save size={14} />
                <span>Auto-saved</span>
              </div>
            )}
          </div>

          <TextOutput 
            transcript={transcript} 
            interimTranscript={interimTranscript}
            isRecording={isRecording}
          />
        </div>

        <footer className="footer advanced">
          <div className="status-bar">
            <div className="status-item">
              <div className={`status-indicator ${isRecording ? 'recording' : 'idle'}`}></div>
              <span>{isRecording ? '🎤 Recording...' : '⏸️ Ready'}</span>
            </div>
            
            <div className="status-item">
              <Zap size={14} />
              <span className="engine-name">{transcriptionEngine === 'amazon' ? 'Amazon Transcribe' : 'Web Speech API'}</span>
            </div>
            
            <div className="status-item">
              <span className="theme-name">{getTheme().name} Theme</span>
            </div>
            
            {speakerInfo && (
              <div className="status-item">
                <Users size={14} />
                <span>Speaker: {speakerInfo.speaker}</span>
              </div>
            )}
            
            <div className="status-item">
              <Keyboard size={14} />
              <span>{keyboardShortcuts ? 'Shortcuts ON' : 'Shortcuts OFF'}</span>
            </div>
          </div>
          
          <div className="footer-info">
            <small>
              {transcriptionEngine === 'amazon' 
                ? 'Amazon mode: Real voice recognition powered by Web Speech API + AWS features UI' 
                : 'Web Speech API: Browser-native voice recognition'
              }
              {keyboardShortcuts && ' | Press Ctrl+T for themes, Ctrl+R to record'}
            </small>
          </div>
        </footer>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <TranscriptionProvider>
        <AppContent />
      </TranscriptionProvider>
    </ThemeProvider>
  );
}

export default App;
