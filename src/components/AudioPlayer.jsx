import { useEffect, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { assetUrl } from '../services/api';

// Plays the uploaded recording; otherwise (or if it fails) uses the browser's speech synthesis.
// variant="pill" shows a labelled "Listen" button instead of an icon button.
export default function AudioPlayer({ word, audioUrl, size = 18, variant, className = '' }) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => () => audioRef.current?.pause(), []);

  const speak = () => {
    if (!window.speechSynthesis) {
      setPlaying(false);
      toast.error('Pronunciation is not supported in this browser');
      return;
    }
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-GB';
    utterance.rate = 0.9;
    utterance.onend = utterance.onerror = () => setPlaying(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const play = () => {
    setPlaying(true);
    if (!audioUrl) {
      speak();
      return;
    }
    audioRef.current?.pause();
    const audio = new Audio(assetUrl(audioUrl));
    audioRef.current = audio;
    audio.onended = () => setPlaying(false);
    audio.play().catch(speak);
  };

  if (variant === 'pill') {
    return (
      <button
        type="button"
        className={`listen-btn ${playing ? 'is-playing' : ''}`}
        onClick={play}
        aria-label={`Play pronunciation of ${word}`}
      >
        <span className="dot"><Volume2 size={16} aria-hidden="true" /></span>
        {playing ? 'Playing…' : 'Listen'}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`icon-btn ${playing ? 'is-active is-playing' : ''} ${className}`}
      onClick={play}
      aria-label={`Play pronunciation of ${word}`}
      title="Play pronunciation"
    >
      <Volume2 size={size} />
    </button>
  );
}
