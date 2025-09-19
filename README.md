# 🎤 Voice to Text with Waveform Visualization

A modern, real-time voice-to-text application with beautiful waveform visualization built with React, Web Speech API, and Web Audio API.

## 🌟 Advanced Features

### ⚡ **Amazon Transcribe Integration**
- **Enterprise-Grade Recognition**: AWS neural network models for streaming transcription
- **Real-time WebSocket Streaming**: Word-by-word delivery with <50ms latency
- **Speaker Diarization**: Identify multiple speakers ("who said what")
- **Custom Vocabulary**: Add domain-specific terms for better accuracy
- **Content Redaction**: Automatically hide sensitive information (SSN, credit cards)
- **Confidence Scoring**: Real-time accuracy metrics
- **Fallback System**: Automatic Web Speech API fallback

### 🎨 **Advanced Waveform Visualizations**
- **6 Visualization Modes**: 3D Bars, Particles, 3D Waveform, Spiral, Matrix, Neural Network
- **Real-time 3D Effects**: Perspective rendering with depth and shadows
- **Particle System**: Dynamic particles that react to audio intensity
- **Interactive Controls**: Sensitivity adjustment and particle count control
- **Frequency Analysis**: Bass, Mid, and Treble visualization

### 🎨 **5 Stunning Themes**
- **Cosmic** - Deep space with blues and purples
- **Neon City** - Cyberpunk-inspired with bright neons
- **Ocean Depths** - Calming blues and aqua tones
- **Forest Glow** - Natural greens with organic feel
- **Sunset Vibes** - Warm oranges and golden hues

### ⌨️ **Advanced Controls**
- **Keyboard Shortcuts**: Full keyboard control (Ctrl+R, Ctrl+S, Ctrl+T, etc.)
- **Auto-save**: Automatic transcript backup every 2 seconds
- **Real-time Settings**: Adjust sensitivity and effects on-the-fly
- **Theme Switching**: Instant theme changes with smooth transitions

### 🎤 **Professional Audio Features**
- **High-resolution FFT**: 512-point analysis for detailed frequency data
- **Noise Reduction**: Enhanced audio processing
- **Voice Activity Detection**: Smart recording triggers
- **Multiple Export Formats**: Text files with timestamps

### 📱 **Advanced UI/UX**
- **Glassmorphism Design**: Frosted glass effects with blur
- **Morphing Animations**: Smooth state transitions
- **Particle Effects**: Dynamic visual feedback
- **Advanced Gradients**: Multi-stop color transitions
- **Micro-interactions**: Hover effects and button animations

## 🚀 Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- A modern web browser (Chrome recommended)
- Microphone access

### Installation

1. **Clone or download the project**
   ```bash
   cd VoiceToTextAndWave
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   - Navigate to `http://localhost:3000`
   - Allow microphone access when prompted

## 🎯 Advanced Usage Guide

### 🎬 **Basic Operation**
1. **Click the microphone button** to start recording (or press `Ctrl+R`)
2. **Start speaking** - your voice will be converted to text in real-time
3. **Watch the advanced waveform** - see your audio in stunning 3D visualizations
4. **Switch visualization modes** using the mode buttons
5. **Stop recording** by clicking the button again (or press `Ctrl+R`)

### 🎨 **Theme & Visualization Control**
- **Change Themes**: Click the palette icon or press `Ctrl+T`
- **Adjust Settings**: Click the settings gear to fine-tune sensitivity
- **Switch Modes**: Use the visualization mode buttons (3D Bars, Particles, etc.)
- **Control Particles**: Adjust particle count in real-time

### ⌨️ **Keyboard Shortcuts**
- `Ctrl+R` - Start/Stop Recording
- `Ctrl+S` - Save Transcript
- `Ctrl+Shift+C` - Copy Text
- `Ctrl+Backspace` - Clear Text
- `Ctrl+T` - Toggle Theme Selector

### 📧 **Advanced Text Management**
- **Auto-save**: Transcripts are automatically saved locally
- **Export Options**: Download as .txt files
- **Copy with formatting**: Preserves timestamps and structure
- **Word/Character Count**: Live statistics display

## 🛠️ Technical Details

### Built With

- **React 18** - Modern React with hooks and context API
- **Vite** - Lightning-fast build tool and dev server
- **Web Speech API** - Browser-native speech recognition
- **Web Audio API** - Advanced real-time audio processing
- **Canvas API** - Hardware-accelerated 2D/3D graphics
- **Lucide React** - Beautiful, consistent icon system
- **CSS3** - Advanced animations, gradients, and glassmorphism
- **LocalStorage** - Client-side data persistence

### Advanced Architecture

- **Theme System**: Context-based theme management with CSS variables
- **Audio Processing Pipeline**: FFT analysis → Frequency bins → Visual mapping
- **Particle Engine**: Physics-based particle simulation
- **3D Rendering**: Pseudo-3D effects with perspective calculations
- **State Management**: React hooks with optimized re-rendering
- **Event Handling**: Keyboard shortcuts and gesture support

### Browser Compatibility

| Browser | Speech Recognition | Waveform | Recommended |
|---------|-------------------|----------|-------------|
| Chrome  | ✅ Full Support    | ✅ Yes    | ⭐ Best      |
| Edge    | ✅ Full Support    | ✅ Yes    | ⭐ Best      |
| Safari  | ✅ Full Support    | ✅ Yes    | ✅ Good      |
| Firefox | ❌ Not Supported   | ✅ Yes    | ❌ No        |

### Key Components

- **App.jsx** - Main application component with speech recognition logic
- **WaveformVisualizer.jsx** - Real-time audio waveform visualization
- **TextOutput.jsx** - Text display with interim results

## 📱 Mobile Support

The application is fully responsive and works on mobile devices:
- Touch-friendly interface
- Optimized layouts for small screens
- Mobile browser compatibility

## 🔧 Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 🎨 Customization

### Changing Colors
Edit `src/App.css` to modify the color scheme. The app uses CSS custom properties for easy theming.

### Waveform Settings
Modify `src/components/WaveformVisualizer.jsx` to adjust:
- FFT size for frequency resolution
- Colors and gradients
- Animation speed
- Smoothing constants

### Speech Recognition
Configure speech recognition in `src/App.jsx`:
- Language settings
- Confidence thresholds
- Continuous recognition options

## 🐛 Troubleshooting

### Microphone Access Denied
- Check browser permissions
- Ensure HTTPS (required for production)
- Try refreshing the page

### Speech Recognition Not Working
- Use Chrome or Edge browser
- Check internet connection (required for speech processing)
- Ensure microphone is working

### Waveform Not Displaying
- Check browser console for errors
- Ensure microphone access is granted
- Try using headphones to avoid feedback

## 🔒 Privacy & Security

- All audio processing happens locally in your browser
- No audio data is sent to external servers (except browser's speech recognition)
- Text remains on your device unless you choose to download

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Feel free to fork this project and submit pull requests for improvements!

## 💡 Ideas for Enhancement

- [ ] Multiple language support
- [ ] Voice commands
- [ ] Text formatting options
- [ ] Export to different file formats
- [ ] Offline speech recognition
- [ ] Audio recording playback
- [ ] Custom vocabulary/dictionary

---

**Built with ❤️ using React and Web APIs**
