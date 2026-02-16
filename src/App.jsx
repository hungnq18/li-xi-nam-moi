import { useEffect, useState } from 'react';
import './App.css';
import LuckyWheel from './components/LuckyWheel';
import Admin from './pages/Admin';

const DEFAULT_PRIZES = [
  { label: '10 Triệu', value: 10000000, chance: 0 },
  { label: '1 Triệu', value: 1000000, chance: 0.001 },
  { label: '500K', value: 500000, chance: 0.1 },
  { label: '200K', value: 200000, chance: 1 },
  { label: '100K', value: 100000, chance: 10 },
  { label: '50K', value: 50000, chance: 80 },
  { label: '10K', value: 10000, chance: 8.899 },
];

function App() {
  const [prizes, setPrizes] = useState(() => {
    const saved = localStorage.getItem('lucky_wheel_prizes');
    return saved ? JSON.parse(saved) : DEFAULT_PRIZES;
  });

  const [currentPath, setCurrentPath] = useState(window.location.hash || '#/');
  const [winner, setWinner] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(window.location.hash || '#/');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleFinish = (prize) => {
    setWinner(prize);
    setShowModal(true);

    // Fireworks effect
    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 1000 };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const confettiTarget = window.confetti || (() => console.log("Confetti not loaded"));

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confettiTarget({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confettiTarget({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  if (currentPath === '#/admin') {
    return <Admin prizes={prizes} setPrizes={setPrizes} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🧧 VÒNG QUAY LÌ XÌ TẾT 🧧</h1>
        <p>Chúc Mừng Năm Mới - An Khang Thịnh Vượng</p>
      </header>

      <main className="app-main">
        <div className="wheel-section">
          <LuckyWheel prizes={prizes} onFinish={handleFinish} />
        </div>
      </main>

      {/* Celebration Modal */}
      {showModal && winner && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-decoration">🧧🧧🧧</div>
            <h2>CHÚC MỪNG BẠN!</h2>
            <p>Bạn đã nhận được lì xì giá trị:</p>
            <div className="prize-announcement">{winner.label}</div>
            <button className="close-modal" onClick={() => setShowModal(false)}>NHẬN LÌ XÌ</button>
          </div>
        </div>
      )}

      {/* Secret link to Admin */}
      <footer style={{ marginTop: 'auto', opacity: 0.1 }}>
        <a href="#/admin" style={{ color: 'inherit', textDecoration: 'none', cursor: 'default' }}>.</a>
      </footer>
    </div>
  );
}

export default App;
