import React, { useState, useEffect, useRef } from 'react';
import CameraHandDetector from './CameraHandDetector';

type BallColor = 'red' | 'blue' | 'yellow';

interface Ball {
    id: number;
    x: number;
    y: number;
    color: BallColor;
    speed: number;
}

const COLORS: BallColor[] = ['red', 'blue', 'yellow'];

const CatchBallGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    // --- STATE ---
    const [basketPos, setBasketPos] = useState({ x: 50, y: 90 });
    const [basketColor, setBasketColor] = useState<BallColor>('red');
    const [balls, setBalls] = useState<Ball[]>([]);
    const [score, setScore] = useState(0);
    const [highScore, setHighScore] = useState(0); // MỚI: Điểm cao
    const [gameOver, setGameOver] = useState(false);
    const [timeLeft, setTimeLeft] = useState(60);
    const [isShaking, setIsShaking] = useState(false); // MỚI: Hiệu ứng rung

    // --- REFS ---
    const ballsRef = useRef<Ball[]>([]);
    const basketPosRef = useRef({ x: 50, y: 90 });
    const requestRef = useRef<number>(0);
    const scoreRef = useRef(0);
    const gameSpeedRef = useRef(1.0); // MỚI: Tốc độ game tăng dần

    // 1. Load High Score khi mới vào game
    useEffect(() => {
        const savedScore = localStorage.getItem('CATCH_BALL_HIGHSCORE');
        if (savedScore) {
            setHighScore(parseInt(savedScore));
        }
    }, []);

    // 2. Logic đổi màu rổ (Giữ nguyên)
    useEffect(() => {
        if (gameOver) return;
        const interval = setInterval(() => {
            const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
            setBasketColor(randomColor);
        }, 5000);
        return () => clearInterval(interval);
    }, [gameOver]);

    // 3. Logic sinh bóng & TĂNG ĐỘ KHÓ
    useEffect(() => {
        if (gameOver) return;
        
        // Cứ mỗi 10 giây tăng tốc độ game lên 10%
        const speedInterval = setInterval(() => {
            gameSpeedRef.current += 0.1;
        }, 10000);

        const spawnInterval = setInterval(() => {
            const newBall: Ball = {
                id: Date.now(),
                x: Math.random() * 90 + 5,
                y: -10,
                color: COLORS[Math.floor(Math.random() * COLORS.length)],
                // Tốc độ bóng phụ thuộc vào gameSpeedRef
                speed: (0.4 + Math.random() * 0.4) * gameSpeedRef.current 
            };
            ballsRef.current.push(newBall);
        }, 800); // Sinh bóng nhanh hơn xíu (800ms)

        return () => {
            clearInterval(spawnInterval);
            clearInterval(speedInterval);
        };
    }, [gameOver]);

    // 4. Đếm ngược & Game Over & LƯU ĐIỂM
    useEffect(() => {
        if (timeLeft > 0 && !gameOver) {
            const timer = setTimeout(() => setTimeLeft(t => t - 1), 1000);
            return () => clearTimeout(timer);
        } else if (timeLeft === 0 && !gameOver) {
            setGameOver(true);
            // MỚI: Lưu kỷ lục nếu phá đảo
            if (scoreRef.current > highScore) {
                setHighScore(scoreRef.current);
                localStorage.setItem('CATCH_BALL_HIGHSCORE', scoreRef.current.toString());
            }
        }
    }, [timeLeft, gameOver, highScore]);

    // 5. Game Loop
    const updateGame = () => {
        if (gameOver) return;

        ballsRef.current = ballsRef.current.map(b => ({
            ...b,
            y: b.y + b.speed
        }));

        const basketX = basketPosRef.current.x;
        const basketY = basketPosRef.current.y;

        ballsRef.current.forEach(ball => {
            const dist = Math.hypot(ball.x - basketX, ball.y - basketY);

            if (dist < 8 && ball.y < 100) {
                if (ball.color === basketColor) {
                    scoreRef.current += 10;
                    ball.y = 200; // Đẩy đi chỗ khác
                } else {
                    scoreRef.current -= 5;
                    ball.y = 200;
                    
                    // MỚI: Rung màn hình khi sai
                    setIsShaking(true);
                    setTimeout(() => setIsShaking(false), 300);
                }
                setScore(scoreRef.current);
            }
        });

        ballsRef.current = ballsRef.current.filter(b => b.y < 110);
        setBalls([...ballsRef.current]);

        requestRef.current = requestAnimationFrame(updateGame);
    };

    useEffect(() => {
        requestRef.current = requestAnimationFrame(updateGame);
        return () => cancelAnimationFrame(requestRef.current!);
    }, [basketColor, gameOver]);

    const handleHandMove = (x: number, y: number) => {
        // Giữ nguyên logic cũ
        const newX = x * 100;
        const newY = y * 100;
        basketPosRef.current = { x: newX, y: newY };
        setBasketPos({ x: newX, y: newY });
    };

    const getBasketColorClass = () => {
        if (basketColor === 'red') return 'bg-red-500 border-red-700';
        if (basketColor === 'blue') return 'bg-blue-500 border-blue-700';
        return 'bg-yellow-400 border-yellow-600';
    };

    // --- RENDER ---
    if (gameOver) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-white z-50">
                <h1 className="text-6xl font-black mb-4 text-yellow-400">HẾT GIỜ! 🏁</h1>
                
                <div className="bg-white/10 p-8 rounded-3xl backdrop-blur mb-8 text-center border-4 border-white/20">
                    <p className="text-2xl text-gray-300 mb-2">Điểm của bé</p>
                    <p className="text-6xl font-black mb-4">{score}</p>
                    {score >= highScore && score > 0 && (
                        <div className="text-green-400 font-bold text-xl animate-bounce">
                            🏆 KỶ LỤC MỚI! XUẤT SẮC! 🏆
                        </div>
                    )}
                    {score < highScore && (
                        <p className="text-gray-400">Kỷ lục cũ: {highScore}</p>
                    )}
                </div>

                <div className="flex gap-4">
                    <button onClick={() => window.location.reload()} className="px-8 py-4 bg-green-500 hover:bg-green-600 rounded-2xl text-2xl font-bold shadow-lg transition transform hover:scale-105">
                        Chơi lại 🔄
                    </button>
                    <button onClick={onBack} className="px-8 py-4 bg-gray-500 hover:bg-gray-600 rounded-2xl text-2xl font-bold shadow-lg transition transform hover:scale-105">
                        Thoát 🚪
                    </button>
                </div>
            </div>
        );
    }

    // Class animate-shake dùng animation của tailwind hoặc custom css
    // Ở đây dùng trick translate để rung
    return (
        <div className={`relative w-full h-full bg-slate-900 overflow-hidden cursor-none ${isShaking ? 'translate-x-2' : ''} transition-transform duration-75`}>
            
            <button onClick={onBack} className="absolute top-4 left-4 z-50 bg-white px-4 py-2 rounded-xl font-bold hover:scale-105 active:scale-95 transition shadow-lg">
                ⬅ Quay lại
            </button>

            {/* Cụm điểm số & Kỷ lục */}
            <div className="absolute top-4 right-1/2 translate-x-1/2 flex flex-col items-center gap-2 z-40">
                <div className="flex gap-4">
                    <div className="bg-white/20 backdrop-blur px-6 py-2 rounded-full text-white font-black text-2xl border-2 border-white/50 shadow-lg">
                        ⭐ {score}
                    </div>
                    <div className={`bg-white/20 backdrop-blur px-6 py-2 rounded-full font-black text-2xl border-2 border-white/50 shadow-lg ${timeLeft < 10 ? 'text-red-500 animate-pulse bg-red-100/20' : 'text-white'}`}>
                        ⏱️ {timeLeft}s
                    </div>
                </div>
                {/* Hiện Kỷ lục nhỏ ở dưới */}
                <div className="text-white/60 font-bold text-sm bg-black/30 px-3 py-1 rounded-full">
                    🏆 Kỷ lục: {highScore}
                </div>
            </div>

            <div className={`absolute top-28 right-1/2 translate-x-1/2 px-6 py-2 rounded-xl text-white font-bold animate-pulse uppercase tracking-widest border-2 border-white shadow-lg ${getBasketColorClass()}`}>
                Hứng bóng: {basketColor === 'red' ? 'ĐỎ' : basketColor === 'blue' ? 'XANH' : 'VÀNG'}
            </div>

            <div
                className={`absolute w-28 h-28 rounded-full border-8 shadow-[0_0_30px_rgba(255,255,255,0.5)] flex items-center justify-center -translate-x-1/2 -translate-y-1/2 z-30 transition-colors duration-200 ${getBasketColorClass()}`}
                style={{ left: `${basketPos.x}%`, top: `${basketPos.y}%` }}
            >
                <div className="text-5xl">🧺</div>
            </div>

            {balls.map(ball => (
                <div
                    key={ball.id}
                    className={`absolute w-16 h-16 rounded-full shadow-lg border-4 border-white/30 flex items-center justify-center -translate-x-1/2 -translate-y-1/2`}
                    style={{
                        left: `${ball.x}%`,
                        top: `${ball.y}%`,
                        backgroundColor: ball.color === 'red' ? '#ef4444' : ball.color === 'blue' ? '#3b82f6' : '#facc15'
                    }}
                >
                    <span className="text-2xl animate-spin">⚽</span>
                </div>
            ))}

            <CameraHandDetector 
                onHandMoved={handleHandMove} 
                className="fixed bottom-4 right-4 w-64 h-36" 
            />
        </div>
    );
};

export default CatchBallGame;