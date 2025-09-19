import React, { useRef, useEffect, useState } from 'react';
import { Settings, Volume2, Waves, Zap, Circle, Square, Triangle } from 'lucide-react';

const WaveformVisualizer = ({ audioStream, isRecording, theme = 'cosmic' }) => {
  const canvasRef = useRef(null);
  const animationIdRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const particlesRef = useRef([]);
  const [audioContext, setAudioContext] = useState(null);
  const [visualMode, setVisualMode] = useState('3d-bars');
  const [sensitivity, setSensitivity] = useState(1.0);
  const [showSettings, setShowSettings] = useState(false);
  const [particleCount, setParticleCount] = useState(100);
  const timeRef = useRef(0);

  useEffect(() => {
    if (audioStream && isRecording) {
      setupAudioContext();
    } else {
      cleanup();
    }

    return cleanup;
  }, [audioStream, isRecording]);

  // Particle class for advanced effects
  class Particle {
    constructor(x, y, canvas) {
      this.x = x;
      this.y = y;
      this.vx = (Math.random() - 0.5) * 2;
      this.vy = (Math.random() - 0.5) * 2;
      this.life = 1.0;
      this.decay = Math.random() * 0.02 + 0.005;
      this.size = Math.random() * 3 + 1;
      this.color = `hsl(${Math.random() * 360}, 70%, 60%)`;
      this.canvas = canvas;
    }

    update(audioData) {
      this.x += this.vx;
      this.y += this.vy;
      this.life -= this.decay;
      
      // React to audio
      const avgAudio = audioData.reduce((a, b) => a + b) / audioData.length;
      this.size += (avgAudio / 255) * 0.5;
      
      // Boundary check
      if (this.x < 0 || this.x > this.canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > this.canvas.height) this.vy *= -1;
    }

    draw(ctx) {
      if (this.life <= 0) return;
      
      ctx.save();
      ctx.globalAlpha = this.life;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    isDead() {
      return this.life <= 0;
    }
  }

  const setupAudioContext = async () => {
    try {
      const context = new (window.AudioContext || window.webkitAudioContext)();
      const source = context.createMediaStreamSource(audioStream);
      const analyser = context.createAnalyser();
      
      analyser.fftSize = 256; // Optimized for INSTANT processing
      analyser.smoothingTimeConstant = 0.3; // Less smoothing for IMMEDIATE response
      
      source.connect(analyser);
      
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);
      
      analyserRef.current = analyser;
      dataArrayRef.current = dataArray;
      setAudioContext(context);
      
      // Initialize particles
      initializeParticles();
      
      draw();
    } catch (error) {
      console.error('Error setting up audio context:', error);
    }
  };

  const initializeParticles = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    particlesRef.current = [];
    for (let i = 0; i < particleCount; i++) {
      particlesRef.current.push(new Particle(
        Math.random() * canvas.width,
        Math.random() * canvas.height,
        canvas
      ));
    }
  };

  const draw = () => {
    if (!canvasRef.current || !analyserRef.current || !dataArrayRef.current) {
      return;
    }

    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d');
    const analyser = analyserRef.current;
    const dataArray = dataArrayRef.current;

    const drawLoop = () => {
      if (!isRecording) {
        drawSilence();
        return;
      }

      animationIdRef.current = requestAnimationFrame(drawLoop);
      timeRef.current += 0.016; // ~60fps

      analyser.getByteFrequencyData(dataArray);

      const WIDTH = canvas.width;
      const HEIGHT = canvas.height;

      // Clear canvas with dynamic gradient
      clearCanvasWithTheme(canvasCtx, WIDTH, HEIGHT);

      // Apply sensitivity
      const enhancedData = dataArray.map(value => Math.min(255, value * sensitivity));

      // Render based on visualization mode
      switch (visualMode) {
        case '3d-bars':
          draw3DBars(canvasCtx, WIDTH, HEIGHT, enhancedData);
          break;
        case 'particle-field':
          drawParticleField(canvasCtx, WIDTH, HEIGHT, enhancedData);
          break;
        case 'waveform-3d':
          draw3DWaveform(canvasCtx, WIDTH, HEIGHT, enhancedData);
          break;
        case 'spiral':
          drawSpiral(canvasCtx, WIDTH, HEIGHT, enhancedData);
          break;
        case 'matrix':
          drawMatrix(canvasCtx, WIDTH, HEIGHT, enhancedData);
          break;
        case 'neural':
          drawNeural(canvasCtx, WIDTH, HEIGHT, enhancedData);
          break;
        default:
          draw3DBars(canvasCtx, WIDTH, HEIGHT, enhancedData);
      }

      // Add overall effects
      addGlobalEffects(canvasCtx, WIDTH, HEIGHT, enhancedData);
    };

    drawLoop();
  };

  // Advanced theme-based canvas clearing
  const clearCanvasWithTheme = (ctx, width, height) => {
    const themes = {
      cosmic: {
        colors: ['#0f0f23', '#1e1e2e', '#2d1b69', '#11111b'],
        stops: [0, 0.3, 0.7, 1]
      },
      neon: {
        colors: ['#000000', '#1a0033', '#330066', '#000000'],
        stops: [0, 0.3, 0.7, 1]
      },
      ocean: {
        colors: ['#001122', '#003366', '#0066aa', '#001122'],
        stops: [0, 0.3, 0.7, 1]
      }
    };

    const currentTheme = themes[theme] || themes.cosmic;
    const gradient = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, Math.max(width, height));
    
    currentTheme.colors.forEach((color, index) => {
      gradient.addColorStop(currentTheme.stops[index], color);
    });
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // Add animated background effects
    const time = timeRef.current;
    ctx.save();
    ctx.globalAlpha = 0.1;
    for (let i = 0; i < 3; i++) {
      const offset = time * 0.5 + i * Math.PI / 3;
      const x = width/2 + Math.sin(offset) * width/4;
      const y = height/2 + Math.cos(offset * 0.7) * height/4;
      const radius = 50 + Math.sin(time + i) * 30;
      
      const circleGradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      circleGradient.addColorStop(0, 'rgba(137, 180, 250, 0.3)');
      circleGradient.addColorStop(1, 'rgba(137, 180, 250, 0)');
      
      ctx.fillStyle = circleGradient;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  // 3D Bars visualization
  const draw3DBars = (ctx, width, height, dataArray) => {
    const barCount = Math.min(dataArray.length, 128);
    const barWidth = width / barCount;
    const perspective = 0.6;
    
    for (let i = 0; i < barCount; i++) {
      const barHeight = (dataArray[i] / 255) * height * 0.8;
      const x = i * barWidth;
      const hue = (i / barCount) * 360 + timeRef.current * 30;
      const intensity = dataArray[i] / 255;
      
      // 3D effect calculations
      const depth = intensity * 20;
      const topX = x + depth * perspective;
      const topY = height - barHeight - depth * perspective;
      
      // Draw 3D bar with multiple faces
      ctx.save();
      
      // Front face
      const frontGradient = ctx.createLinearGradient(x, height, x, height - barHeight);
      frontGradient.addColorStop(0, `hsla(${hue}, 80%, 40%, 0.9)`);
      frontGradient.addColorStop(0.5, `hsla(${hue}, 90%, 60%, 0.9)`);
      frontGradient.addColorStop(1, `hsla(${hue}, 100%, 80%, 1)`);
      
      ctx.fillStyle = frontGradient;
      ctx.fillRect(x, height - barHeight, barWidth, barHeight);
      
      // Top face
      if (depth > 2) {
        ctx.fillStyle = `hsla(${hue}, 70%, 70%, 0.8)`;
        ctx.beginPath();
        ctx.moveTo(x, height - barHeight);
        ctx.lineTo(topX, topY);
        ctx.lineTo(topX + barWidth, topY);
        ctx.lineTo(x + barWidth, height - barHeight);
        ctx.closePath();
        ctx.fill();
        
        // Right face
        ctx.fillStyle = `hsla(${hue}, 60%, 50%, 0.7)`;
        ctx.beginPath();
        ctx.moveTo(x + barWidth, height - barHeight);
        ctx.lineTo(topX + barWidth, topY);
        ctx.lineTo(topX + barWidth, topY + barHeight);
        ctx.lineTo(x + barWidth, height);
        ctx.closePath();
        ctx.fill();
      }
      
      // Glow effect
      if (intensity > 0.4) {
        ctx.shadowColor = `hsla(${hue}, 100%, 70%, ${intensity})`;
        ctx.shadowBlur = 15 + intensity * 20;
        ctx.fillRect(x, height - barHeight, barWidth, barHeight);
      }
      
      ctx.restore();
    }
  };

  // Particle Field visualization
  const drawParticleField = (ctx, width, height, dataArray) => {
    const particles = particlesRef.current;
    const avgIntensity = dataArray.reduce((a, b) => a + b) / dataArray.length / 255;
    
    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i];
      particle.update(dataArray);
      particle.draw(ctx);
      
      if (particle.isDead()) {
        particles.splice(i, 1);
      }
    }
    
    // Add new particles based on audio intensity
    if (avgIntensity > 0.1 && particles.length < particleCount * 2) {
      for (let i = 0; i < Math.floor(avgIntensity * 10); i++) {
        particles.push(new Particle(
          Math.random() * width,
          Math.random() * height,
          canvasRef.current
        ));
      }
    }
    
    // Draw frequency circles
    const centerX = width / 2;
    const centerY = height / 2;
    
    for (let i = 0; i < dataArray.length; i += 8) {
      const radius = 50 + (dataArray[i] / 255) * 100;
      const angle = (i / dataArray.length) * Math.PI * 2;
      const x = centerX + Math.cos(angle) * radius;
      const y = centerY + Math.sin(angle) * radius;
      const hue = (i / dataArray.length) * 360 + timeRef.current * 50;
      
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = `hsla(${hue}, 80%, 60%, 0.6)`;
      ctx.shadowColor = `hsla(${hue}, 100%, 70%, 0.8)`;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(x, y, 3 + (dataArray[i] / 255) * 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };

  // 3D Waveform visualization
  const draw3DWaveform = (ctx, width, height, dataArray) => {
    const centerY = height / 2;
    const layers = 5;
    
    for (let layer = 0; layer < layers; layer++) {
      const depth = layer * 20;
      const alpha = 1 - (layer / layers) * 0.7;
      const yOffset = Math.sin(timeRef.current + layer) * 10;
      
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 3 - layer * 0.5;
      
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, `hsla(${180 + layer * 30}, 80%, 60%, ${alpha})`);
      gradient.addColorStop(0.5, `hsla(${240 + layer * 30}, 90%, 70%, ${alpha})`);
      gradient.addColorStop(1, `hsla(${300 + layer * 30}, 80%, 60%, ${alpha})`);
      
      ctx.strokeStyle = gradient;
      ctx.shadowColor = `hsla(${240 + layer * 30}, 100%, 70%, 0.5)`;
      ctx.shadowBlur = 5;
      
      ctx.beginPath();
      
      for (let i = 0; i < dataArray.length; i++) {
        const x = (i / dataArray.length) * width;
        const amplitude = (dataArray[i] / 255) * (height * 0.3);
        const y = centerY + yOffset + Math.sin((i / dataArray.length) * Math.PI * 4 + timeRef.current * 2 + layer) * amplitude;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      
      ctx.stroke();
      ctx.restore();
    }
  };

  // Spiral visualization
  const drawSpiral = (ctx, width, height, dataArray) => {
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(width, height) * 0.4;
    
    ctx.save();
    ctx.lineWidth = 2;
    
    for (let spiral = 0; spiral < 3; spiral++) {
      const offset = spiral * Math.PI * 2 / 3;
      
      ctx.beginPath();
      
      for (let i = 0; i < dataArray.length; i++) {
        const angle = (i / dataArray.length) * Math.PI * 6 + timeRef.current + offset;
        const radius = (dataArray[i] / 255) * maxRadius + spiral * 20;
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        const hue = (i / dataArray.length) * 360 + timeRef.current * 100 + spiral * 120;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
        
        // Add points
        ctx.fillStyle = `hsla(${hue}, 80%, 60%, 0.8)`;
        ctx.beginPath();
        ctx.arc(x, y, 2 + (dataArray[i] / 255) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      
      const spiralGradient = ctx.createLinearGradient(centerX - maxRadius, centerY, centerX + maxRadius, centerY);
      spiralGradient.addColorStop(0, `hsla(${spiral * 120}, 80%, 60%, 0.6)`);
      spiralGradient.addColorStop(1, `hsla(${spiral * 120 + 60}, 80%, 60%, 0.6)`);
      
      ctx.strokeStyle = spiralGradient;
      ctx.stroke();
    }
    
    ctx.restore();
  };

  // Matrix-style visualization
  const drawMatrix = (ctx, width, height, dataArray) => {
    const cols = 20;
    const rows = 15;
    const cellWidth = width / cols;
    const cellHeight = height / rows;
    
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const dataIndex = Math.floor(((i * cols + j) / (rows * cols)) * dataArray.length);
        const intensity = dataArray[dataIndex] / 255;
        
        if (intensity > 0.1) {
          const x = j * cellWidth;
          const y = i * cellHeight;
          const size = intensity * Math.min(cellWidth, cellHeight) * 0.8;
          
          const hue = 120 + intensity * 120; // Green to cyan
          const alpha = intensity * 0.9;
          
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = `hsla(${hue}, 80%, 60%, ${alpha})`;
          ctx.shadowColor = `hsla(${hue}, 100%, 70%, 0.8)`;
          ctx.shadowBlur = 8;
          
          ctx.fillRect(
            x + cellWidth/2 - size/2,
            y + cellHeight/2 - size/2,
            size,
            size
          );
          
          ctx.restore();
        }
      }
    }
  };

  // Neural network visualization
  const drawNeural = (ctx, width, height, dataArray) => {
    const nodes = [];
    const nodeCount = 30;
    
    // Create nodes
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = Math.min(width, height) * 0.3;
      nodes.push({
        x: width/2 + Math.cos(angle) * radius,
        y: height/2 + Math.sin(angle) * radius,
        activity: dataArray[Math.floor((i / nodeCount) * dataArray.length)] / 255
      });
    }
    
    // Draw connections
    ctx.save();
    ctx.globalAlpha = 0.3;
    
    for (let i = 0; i < nodes.length; i++) {
      const node1 = nodes[i];
      
      for (let j = i + 1; j < nodes.length; j++) {
        const node2 = nodes[j];
        const distance = Math.sqrt((node1.x - node2.x) ** 2 + (node1.y - node2.y) ** 2);
        
        if (distance < 150 && (node1.activity > 0.2 || node2.activity > 0.2)) {
          const intensity = Math.max(node1.activity, node2.activity);
          const hue = 200 + intensity * 100;
          
          ctx.strokeStyle = `hsla(${hue}, 80%, 60%, ${intensity * 0.8})`;
          ctx.lineWidth = intensity * 3;
          ctx.beginPath();
          ctx.moveTo(node1.x, node1.y);
          ctx.lineTo(node2.x, node2.y);
          ctx.stroke();
        }
      }
    }
    
    ctx.restore();
    
    // Draw nodes
    nodes.forEach((node, index) => {
      if (node.activity > 0.1) {
        const size = 5 + node.activity * 10;
        const hue = 180 + node.activity * 120;
        
        ctx.save();
        ctx.fillStyle = `hsla(${hue}, 80%, 60%, 0.9)`;
        ctx.shadowColor = `hsla(${hue}, 100%, 70%, 0.8)`;
        ctx.shadowBlur = 10;
        
        ctx.beginPath();
        ctx.arc(node.x, node.y, size, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      }
    });
  };

  // Global effects overlay
  const addGlobalEffects = (ctx, width, height, dataArray) => {
    const avgIntensity = dataArray.reduce((a, b) => a + b) / dataArray.length / 255;
    
    // Screen shake effect for high intensity
    if (avgIntensity > 0.8) {
      const shakeX = (Math.random() - 0.5) * 4;
      const shakeY = (Math.random() - 0.5) * 4;
      ctx.translate(shakeX, shakeY);
    }
    
    // Chromatic aberration effect
    if (avgIntensity > 0.6) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = '#ff0000';
      ctx.translate(2, 0);
      ctx.fillRect(0, 0, width, height);
      ctx.translate(-4, 0);
      ctx.fillStyle = '#00ff00';
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
    
    // Vignette effect
    const vignette = ctx.createRadialGradient(width/2, height/2, 0, width/2, height/2, Math.max(width, height)/2);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.3)');
    
    ctx.save();
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  };

  const drawSilence = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const canvasCtx = canvas.getContext('2d');
    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;

    // Clear canvas with gradient background
    const gradient = canvasCtx.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, '#1e1e2e');
    gradient.addColorStop(1, '#11111b');
    canvasCtx.fillStyle = gradient;
    canvasCtx.fillRect(0, 0, WIDTH, HEIGHT);

    // Draw flat line
    canvasCtx.strokeStyle = '#45475a';
    canvasCtx.lineWidth = 2;
    canvasCtx.beginPath();
    canvasCtx.moveTo(0, HEIGHT / 2);
    canvasCtx.lineTo(WIDTH, HEIGHT / 2);
    canvasCtx.stroke();

    // Add text
    canvasCtx.fillStyle = '#6c7086';
    canvasCtx.font = '16px Arial';
    canvasCtx.textAlign = 'center';
    canvasCtx.fillText(
      isRecording ? 'Listening...' : 'Click microphone to start',
      WIDTH / 2,
      HEIGHT / 2 - 30
    );
  };

  const cleanup = () => {
    if (animationIdRef.current) {
      cancelAnimationFrame(animationIdRef.current);
      animationIdRef.current = null;
    }
    
    if (audioContext && audioContext.state !== 'closed') {
      audioContext.close();
    }
    
    setAudioContext(null);
    analyserRef.current = null;
    dataArrayRef.current = null;
  };

  useEffect(() => {
    // Initialize canvas with static view
    drawSilence();
  }, []);

  const visualModes = [
    { id: '3d-bars', name: '3D Bars', icon: <Square size={16} /> },
    { id: 'particle-field', name: 'Particles', icon: <Circle size={16} /> },
    { id: 'waveform-3d', name: '3D Wave', icon: <Waves size={16} /> },
    { id: 'spiral', name: 'Spiral', icon: <Zap size={16} /> },
    { id: 'matrix', name: 'Matrix', icon: <Square size={16} /> },
    { id: 'neural', name: 'Neural', icon: <Triangle size={16} /> },
  ];

  return (
    <div className="waveform-container advanced">
      <canvas
        ref={canvasRef}
        width={1000}
        height={300}
        className="waveform-canvas advanced-canvas"
      />
      
      <div className="waveform-controls">
        <div className="control-group">
          <button 
            className={`settings-btn ${showSettings ? 'active' : ''}`}
            onClick={() => setShowSettings(!showSettings)}
            title="Visualization Settings"
          >
            <Settings size={16} />
          </button>
          
          <div className="mode-selector">
            {visualModes.map(mode => (
              <button
                key={mode.id}
                className={`mode-btn ${visualMode === mode.id ? 'active' : ''}`}
                onClick={() => setVisualMode(mode.id)}
                title={mode.name}
              >
                {mode.icon}
              </button>
            ))}
          </div>
        </div>
        
        {showSettings && (
          <div className="settings-panel">
            <div className="setting-item">
              <label>Sensitivity:</label>
              <input
                type="range"
                min="0.1"
                max="3"
                step="0.1"
                value={sensitivity}
                onChange={(e) => setSensitivity(parseFloat(e.target.value))}
                className="slider"
              />
              <span className="value">{sensitivity.toFixed(1)}</span>
            </div>
            
            <div className="setting-item">
              <label>Particles:</label>
              <input
                type="range"
                min="50"
                max="300"
                step="10"
                value={particleCount}
                onChange={(e) => {
                  setParticleCount(parseInt(e.target.value));
                  initializeParticles();
                }}
                className="slider"
              />
              <span className="value">{particleCount}</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="waveform-overlay">
        <div className={`recording-indicator advanced ${isRecording ? 'active' : ''}`}>
          <div className="pulse"></div>
          <Volume2 size={12} className="mic-icon" />
        </div>
        
        <div className="mode-display">
          {visualModes.find(m => m.id === visualMode)?.name}
        </div>
      </div>
      
      <div className="spectrum-info">
        <div className="frequency-labels">
          <span>Bass</span>
          <span>Mid</span>
          <span>Treble</span>
        </div>
      </div>
    </div>
  );

};

export default WaveformVisualizer;
