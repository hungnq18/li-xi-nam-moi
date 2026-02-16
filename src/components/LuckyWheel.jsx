import { useEffect, useRef, useState } from 'react';
import bgAudioFile from '../assets/bg.mp3';
import winAudioFile from '../assets/li-xi.mp3';
import spinningAudioFile from '../assets/spinning.mp3';
import './LuckyWheel.css';



const LuckyWheel = ({ prizes, onFinish }) => {
    const [isSpinning, setIsSpinning] = useState(false);
    const [rotation, setRotation] = useState(0);
    const bgAudioRef = useRef(null);
    const spinAudioRef = useRef(null);
    const winAudioRef = useRef(null);


    useEffect(() => {
        // Initialize audio objects
        bgAudioRef.current = new Audio(bgAudioFile);
        bgAudioRef.current.loop = true;

        spinAudioRef.current = new Audio(spinningAudioFile);
        spinAudioRef.current.loop = true;

        winAudioRef.current = new Audio(winAudioFile);

        // Try to play background music on mount (might be blocked)
        const startBG = () => {
            bgAudioRef.current.play().catch(() => {
                console.log("BG music pending discovery click...");
            });
            window.removeEventListener('click', startBG);
        };
        window.addEventListener('click', startBG);

        return () => {
            window.removeEventListener('click', startBG);
            if (bgAudioRef.current) {
                bgAudioRef.current.pause();
                bgAudioRef.current = null;
            }
            if (spinAudioRef.current) {
                spinAudioRef.current.pause();
                spinAudioRef.current = null;
            }
            if (winAudioRef.current) {
                winAudioRef.current.pause();
                winAudioRef.current = null;
            }
        };
    }, []);


    const spinWheel = () => {
        if (isSpinning) return;

        // Manage audio transitions
        if (bgAudioRef.current) {
            bgAudioRef.current.pause();
        }

        if (spinAudioRef.current) {
            spinAudioRef.current.currentTime = 0;
            spinAudioRef.current.play()
                .then(() => console.log("Spin music playing..."))
                .catch(e => console.error("Spin music play failed:", e));
        }


        // Pre-unlock win audio (some browsers need this)
        if (winAudioRef.current) {
            winAudioRef.current.load();
        }



        const segmentCount = prizes.length;
        const segmentAngle = 360 / segmentCount;

        // 1. Determine the winner based on weighted probability
        const totalWeight = prizes.reduce((sum, p) => sum + p.chance, 0);
        let randomNum = Math.random() * totalWeight;
        let winningIndex = 0;

        for (let i = 0; i < prizes.length; i++) {
            if (randomNum < prizes[i].chance) {
                winningIndex = i;
                break;
            }
            randomNum -= prizes[i].chance;
        }

        // 2. Calculate rotation to land on winningIndex
        // The pointer is at 0 degrees (top).
        // Segment i is at [i * segmentAngle, (i+1) * segmentAngle].
        // To land segment i at the top, we need to rotate by negative (i * segmentAngle + gap).
        // In clockwise rotation: targetRotation % 360 = (360 - (i * segmentAngle + randomOffsetInRange)).

        // Random offset within the segment for a natural feel (not always center)
        const offset = Math.random() * (segmentAngle * 0.8) + (segmentAngle * 0.1);
        const targetInCircle = 360 - (winningIndex * segmentAngle + offset);

        // Add at least 18-25 full spins for a 30-second duration to feel fast in the middle
        const extraSpins = (Math.floor(Math.random() * 8) + 18) * 360;
        const totalRotation = rotation + extraSpins + (targetInCircle - (rotation % 360) + 360) % 360;



        setIsSpinning(true);
        setRotation(totalRotation);

        setTimeout(() => {
            setIsSpinning(false);
            if (spinAudioRef.current) spinAudioRef.current.pause();

            if (winAudioRef.current) {
                console.log("Attempting to play win audio...");
                winAudioRef.current.currentTime = 0;
                winAudioRef.current.play()
                    .then(() => {
                        console.log("Win audio playing!");
                        // Resume BG music after win sound starts? 
                        // Or wait for win sound to end? Let's resume bg music immediately or with short delay
                        setTimeout(() => {
                            if (bgAudioRef.current && !isSpinning) {
                                bgAudioRef.current.play().catch(e => console.log("BG resume failed", e));
                            }
                        }, 2000);
                    })
                    .catch(e => console.error("Win audio play failed:", e));
            }




            if (onFinish) onFinish(prizes[winningIndex]);
        }, 30000);
    };



    const segmentAngle = 360 / prizes.length;
    const lights = Array.from({ length: 12 });

    return (
        <div className={`wheel-container ${isSpinning ? 'spinning-glow' : ''}`}>
            <div className="curved-text-wrapper">
                <svg viewBox="0 0 500 100" className="curved-text-svg">
                    <path
                        id="curve"
                        d="M 50,80 A 250,150 0 0,1 450,80"
                        fill="transparent"
                    />
                    <text className="curved-marquee long-text">
                        <textPath href="#curve" startOffset="0%">
                            🧧 CHÚC MỪNG NĂM MỚI - AN KHANG THỊNH VƯỢNG - VẠN SỰ NHƯ Ý - PHÁT TÀI PHÁT LỘC 🧧
                        </textPath>
                    </text>
                    <text className="curved-marquee short-text">
                        <textPath href="#curve" startOffset="0%">
                            🧧 CHÚC MỪNG NĂM MỚI 🧧
                        </textPath>
                    </text>

                </svg>
            </div>
            <div className="wheel-wrapper">

                <div className="pointer"></div>
                <div
                    className="wheel"
                    style={{
                        transform: `rotate(${rotation}deg)`,
                        transition: isSpinning ? 'transform 30s cubic-bezier(0.8, 0, 0.2, 1)' : 'none'
                    }}


                >
                    <svg viewBox="0 0 100 100">
                        {prizes.map((prize, index) => {
                            const startAngle = index * segmentAngle;
                            const endAngle = (index + 1) * segmentAngle;
                            const x1 = 50 + 50 * Math.cos((Math.PI * (startAngle - 90)) / 180);
                            const y1 = 50 + 50 * Math.sin((Math.PI * (startAngle - 90)) / 180);
                            const x2 = 50 + 50 * Math.cos((Math.PI * (endAngle - 90)) / 180);
                            const y2 = 50 + 50 * Math.sin((Math.PI * (endAngle - 90)) / 180);

                            const largeArcFlag = segmentAngle > 180 ? 1 : 0;
                            const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

                            return (
                                <g key={index}>
                                    <path
                                        d={pathData}
                                        fill={index % 2 === 0 ? '#D60000' : '#FFD700'}
                                        stroke="#800000"
                                        strokeWidth="0.5"
                                    />
                                    <text
                                        x="50"
                                        y="20"
                                        transform={`rotate(${startAngle + segmentAngle / 2}, 50, 50)`}
                                        fill={index % 2 === 0 ? '#FFD700' : '#D60000'}
                                        fontSize="4"
                                        fontWeight="bold"
                                        textAnchor="middle"
                                        className="prizes-text"
                                    >
                                        {prize.label}
                                    </text>
                                </g>
                            );
                        })}

                        {/* Decorative Lights */}
                        {lights.map((_, i) => {
                            const angle = i * (360 / 12);
                            const x = 50 + 47 * Math.cos((Math.PI * (angle - 90)) / 180);
                            const y = 50 + 47 * Math.sin((Math.PI * (angle - 90)) / 180);
                            return (
                                <circle
                                    key={i}
                                    cx={x}
                                    cy={y}
                                    r="1.5"
                                    className={`border-light ${isSpinning ? 'flashing' : ''}`}
                                    style={{ animationDelay: `${i * 0.1}s` }}
                                />
                            );
                        })}

                        <circle cx="50" cy="50" r="10" fill="#800000" stroke="#FFD700" strokeWidth="2" />
                    </svg>
                </div>
                <button className={`spin-button ${isSpinning ? 'active' : ''}`} onClick={spinWheel} disabled={isSpinning}>
                    {isSpinning ? '...' : 'QUAY'}
                </button>
            </div>
        </div>
    );
};

export default LuckyWheel;
