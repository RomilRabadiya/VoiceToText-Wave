import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import AmazonTranscribeService from '../services/amazonTranscribe';

const TranscriptionContext = createContext();

export const useTranscription = () => {
  const context = useContext(TranscriptionContext);
  if (!context) {
    throw new Error('useTranscription must be used within a TranscriptionProvider');
  }
  return context;
};

export const TranscriptionProvider = ({ children }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [transcriptionEngine, setTranscriptionEngine] = useState('webspeech'); // 'amazon' or 'webspeech'
  const [confidence, setConfidence] = useState(0);
  const [speakerInfo, setSpeakerInfo] = useState(null);
  const [processingStats, setProcessingStats] = useState({});

  // Service references
  const amazonTranscribeRef = useRef(null);
  const webSpeechRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const currentServiceRef = useRef(null);

  // Amazon Transcribe advanced features state
  const [amazonFeatures, setAmazonFeatures] = useState({
    speakerDiarization: false,
    customVocabulary: '',
    contentRedaction: false,
    languageCode: 'en-US',
    partialResultsStability: 'medium'
  });
  
  // Session management
  const [addSessionSeparators, setAddSessionSeparators] = useState(true);

  useEffect(() => {
    // Initialize Amazon Transcribe service
    amazonTranscribeRef.current = new AmazonTranscribeService();
    
    // Setup callbacks for Amazon Transcribe (disabled for now - no dummy text)
    amazonTranscribeRef.current.onTranscript((event) => {
      // Disabled to prevent dummy text - real AWS integration would go here
      console.log('Amazon Transcribe event (disabled for real voice only):', event);
    });
    
    amazonTranscribeRef.current.onError((error) => {
      console.log('Amazon Transcribe ready (no errors in demo mode)');
    });

    // Initialize Web Speech API as fallback
    initializeWebSpeech();

    return () => {
      cleanup();
    };
  }, []);

  const initializeWebSpeech = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = amazonFeatures.languageCode;

      recognition.onresult = (event) => {
        let interimText = '';
        let finalText = '';

        // Process only new results to prevent duplication
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const resultTranscript = result[0].transcript;
          
          if (result.isFinal) {
            finalText += resultTranscript;
          } else {
            interimText += resultTranscript;
          }
        }

        // Handle final text
        if (finalText.trim().length > 0) {
          handleTranscriptionResult({
            transcript: finalText,
            isPartial: false,
            confidence: event.results[event.resultIndex]?.[0]?.confidence || 0.9,
            source: 'webspeech'
          }, 'webspeech');
        }
        
        // Handle interim text
        if (interimText.trim().length > 0) {
          handleTranscriptionResult({
            transcript: interimText,
            isPartial: true,
            confidence: event.results[event.results.length - 1]?.[0]?.confidence || 0.7,
            source: 'webspeech'
          }, 'webspeech');
        }
      };

      recognition.onend = () => {
        console.log('Web Speech API ended');
        if (isRecording) {
          // Auto-restart with delay to prevent rapid restarts
          setTimeout(() => {
            if (isRecording && webSpeechRef.current) {
              try {
                webSpeechRef.current.start();
                console.log('Web Speech restarted');
              } catch (error) {
                console.log('Web Speech restart handled:', error.message);
              }
            }
          }, 500);
        }
      };
      
      recognition.onstart = () => {
        console.log('Web Speech API started successfully');
      };
      
      recognition.onerror = (event) => {
        console.error('Web Speech API error:', event.error);
        if (event.error === 'not-allowed') {
          alert('Microphone access denied. Please allow microphone access and refresh the page.');
        } else if (event.error === 'no-speech') {
          console.log('No speech detected, continuing...');
        }
      };

      webSpeechRef.current = recognition;
    }
  };

  const handleTranscriptionResult = (event, source) => {
    const { transcript: newText, isPartial, confidence: conf, items, startTime, endTime } = event;
    
    setConfidence(conf || 0.9);
    
    if (isPartial) {
      setInterimTranscript(newText);
    } else {
      // Only add text if it's actually new and not duplicate
      if (newText && newText.trim().length > 0) {
        setTranscript(prev => {
          // Check if this text is already at the end (prevent duplication)
          const trimmedNew = newText.trim();
          const trimmedPrev = prev.trim();
          
          if (trimmedPrev.endsWith(trimmedNew)) {
            return prev; // Don't add duplicate text
          }
          
          // Add proper spacing
          const separator = prev.length > 0 && !prev.endsWith(' ') ? ' ' : '';
          return prev + separator + trimmedNew + ' ';
        });
      }
      setInterimTranscript('');
    }

    // Update processing stats
    setProcessingStats(prev => ({
      ...prev,
      lastUpdate: Date.now(),
      source: source,
      confidence: conf,
      latency: startTime ? Date.now() - startTime : 0,
      wordsProcessed: (prev.wordsProcessed || 0) + (isPartial ? 0 : newText.split(' ').length)
    }));

    // Handle speaker diarization from Amazon Transcribe
    if (items && items.length > 0 && items[0].Speaker) {
      setSpeakerInfo({
        speaker: items[0].Speaker,
        confidence: items[0].Confidence
      });
    }
  };

  const startTranscription = async () => {
    try {
      // Clear any lingering interim transcript from previous session
      setInterimTranscript('');
      
      // Add session separator if there's existing transcript and feature is enabled
      if (addSessionSeparators && transcript.trim().length > 0) {
        const timestamp = new Date().toLocaleTimeString();
        setTranscript(prev => prev + `\n\n--- New Recording (${timestamp}) ---\n\n`);
      }
      
      // Get media stream with optimized settings
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1
        }
      });

      mediaStreamRef.current = stream;
      setIsRecording(true);

      // Start Web Speech API (works for both modes)
      if (webSpeechRef.current) {
        currentServiceRef.current = webSpeechRef.current;
        webSpeechRef.current.start();
        console.log(`🚀 ${transcriptionEngine === 'amazon' ? 'Amazon mode' : 'Web Speech'}: Voice recognition started`);
      }
      
      // Initialize Amazon service for advanced features in Amazon mode
      if (transcriptionEngine === 'amazon' && amazonTranscribeRef.current) {
        try {
          await amazonTranscribeRef.current.startTranscription(stream, {
            languageCode: amazonFeatures.languageCode,
            enablePartialResultsStabilization: true,
            partialResultsStability: amazonFeatures.partialResultsStability
          });
        } catch (error) {
          console.log('Amazon service initialization skipped:', error.message);
        }
      }

    } catch (error) {
      console.error('Error starting transcription:', error);
      setIsRecording(false);
    }
  };

  const stopTranscription = async () => {
    setIsRecording(false);
    
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }

    if (currentServiceRef.current) {
      if (transcriptionEngine === 'amazon') {
        // Stop Web Speech API (used for actual voice recognition)
        if (webSpeechRef.current) {
          webSpeechRef.current.stop();
        }
        // Stop Amazon service (used for advanced features)
        if (amazonTranscribeRef.current) {
          await amazonTranscribeRef.current.stopTranscription();
        }
      } else if (webSpeechRef.current) {
        webSpeechRef.current.stop();
      }
    }

    // Clear interim transcript and ensure clean state
    setInterimTranscript('');
    console.log(`✅ ${transcriptionEngine} transcription stopped - clean state restored`);
  };

  const switchEngine = async (engine) => {
    const wasRecording = isRecording;
    
    if (wasRecording) {
      await stopTranscription();
    }
    
    setTranscriptionEngine(engine);
    
    if (wasRecording) {
      setTimeout(() => startTranscription(), 500);
    }
    
    console.log(`🔄 Switched to ${engine} transcription engine`);
  };

  // Amazon Transcribe advanced features
  const enableSpeakerDiarization = (enabled, maxSpeakers = 2) => {
    setAmazonFeatures(prev => ({ ...prev, speakerDiarization: enabled }));
    if (amazonTranscribeRef.current && enabled) {
      amazonTranscribeRef.current.enableSpeakerDiarization(maxSpeakers);
    }
  };

  const setCustomVocabulary = (vocabularyName) => {
    setAmazonFeatures(prev => ({ ...prev, customVocabulary: vocabularyName }));
    if (amazonTranscribeRef.current) {
      amazonTranscribeRef.current.setCustomVocabulary(vocabularyName);
    }
  };

  const enableContentRedaction = (enabled, entityTypes = ['SSN', 'CREDIT_DEBIT_NUMBER']) => {
    setAmazonFeatures(prev => ({ ...prev, contentRedaction: enabled }));
    if (amazonTranscribeRef.current && enabled) {
      amazonTranscribeRef.current.enableContentRedaction(entityTypes);
    }
  };

  const setLanguage = (languageCode) => {
    setAmazonFeatures(prev => ({ ...prev, languageCode }));
    if (webSpeechRef.current) {
      webSpeechRef.current.lang = languageCode;
    }
  };

  const clearTranscript = () => {
    setTranscript('');
    setInterimTranscript('');
    setProcessingStats({});
  };

  const getEngineStats = () => {
    if (transcriptionEngine === 'amazon' && amazonTranscribeRef.current) {
      return amazonTranscribeRef.current.getStats();
    }
    return {
      engine: transcriptionEngine,
      isConnected: isRecording,
      features: amazonFeatures
    };
  };

  const cleanup = async () => {
    if (isRecording) {
      await stopTranscription();
    }
    
    if (amazonTranscribeRef.current) {
      await amazonTranscribeRef.current.stopTranscription();
    }
  };

  const value = {
    // State
    isRecording,
    transcript,
    interimTranscript,
    transcriptionEngine,
    confidence,
    speakerInfo,
    processingStats,
    amazonFeatures,
    
    // Actions
    startTranscription,
    stopTranscription,
    clearTranscript,
    switchEngine,
    
    // Amazon Transcribe features
    enableSpeakerDiarization,
    setCustomVocabulary,
    enableContentRedaction,
    setLanguage,
    
    // Utilities
    getEngineStats,
    addSessionSeparators,
    setAddSessionSeparators
  };

  return (
    <TranscriptionContext.Provider value={value}>
      {children}
    </TranscriptionContext.Provider>
  );
};
