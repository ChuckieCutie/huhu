import { useState, useEffect } from 'react';
import CameraHandDetector from './CameraHandDetector';
import { generateQuestion, type Question } from '../utils/questionGenerator';
import Confetti from 'react-confetti';

export default function GameBoard() {
    const [questionIndex, setQuestionIndex] = useState(0);
    const [currentQuestion, setCurrentQuestion] = useState<Question>(generateQuestion(0));
    const [detectedNumber, setDetectedNumber] = useState(0);
    const [score, setScore] = useState(0);
    const [feedback, setFeedback] = useState("");
    const [combo, setCombo] = useState(0);
    const [showConfetti, setShowConfetti] = useState(false);
    
    // Thêm state kiểm tra kết thúc game
    const [isFinished, setIsFinished] = useState(false);
    
    const { innerWidth: width, innerHeight: height } = window;

    const playSound = (type: 'correct' | 'wrong' | 'win') => {
        // Nếu thắng lớn (win) thì cũng dùng tiếng vỗ tay (correct) cho đơn giản
        // Hoặc ông có thể thêm file win.mp3 nếu thích
        const audio = new Audio(type === 'wrong' ? '/sounds/wrong.mp3' : '/sounds/correct.mp3');
        audio.volume = 0.6;
        audio.play().catch(() => {});
    };

    const nextQuestion = () => {
        const nextIdx = questionIndex + 1;
        setQuestionIndex(nextIdx);
        setCurrentQuestion(generateQuestion(nextIdx));
        setFeedback("");
        setShowConfetti(false);
    };

    useEffect(() => {
        // Logic kiểm tra kết quả
        // THÊM ĐIỀU KIỆN: && !showConfetti
        // Nếu đang bắn pháo hoa (đã trả lời đúng rồi) thì không kiểm tra nữa
        if (detectedNumber === currentQuestion.answer && !showConfetti) {
            setFeedback("GIỮ NGUYÊN TAY... ⏳");
            
            const timer = setTimeout(() => {
                const bonus = combo * 5; 
                setScore(s => s + 10 + bonus);
                setCombo(c => c + 1);
                
                if (combo >= 2) setFeedback(`COMBO x${combo + 1}! SIÊU QUÁ! 🔥`);
                else setFeedback("HOAN HÔ! ĐÚNG RỒI! 🎉");
                
                playSound('correct');
                setShowConfetti(true);

                // KIỂM TRA: Nếu đã làm xong câu 20 (index = 19) thì kết thúc
                if (questionIndex >= 19) {
                    setTimeout(() => {
                        setIsFinished(true);
                        playSound('win');
                    }, 1000);
                } else {
                    // Nếu chưa xong thì chuyển câu tiếp
                    setTimeout(nextQuestion, 2000); 
                }
            }, 1000);

            return () => clearTimeout(timer);
        } else {
            if (detectedNumber > 0 && detectedNumber !== currentQuestion.answer) {
                 // Logic sai (có thể thêm âm thanh sai ở đây nếu muốn)
            } else {
                if (!showConfetti) setFeedback("");
            }
        }
    }, [detectedNumber, currentQuestion, combo, showConfetti, questionIndex]);

    // --- MÀN HÌNH KẾT THÚC GAME (Khi làm xong 20 câu) ---
    if (isFinished) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 relative z-50">
                {/* Bắn pháo hoa ngập trời */}
                <Confetti width={width} height={height} recycle={true} numberOfPieces={300} />
                
                <div className="bg-white/90 backdrop-blur-xl rounded-[40px] p-12 shadow-2xl border-8 border-yellow-300 text-center animate-[bounceIn_0.5s_ease-out]">
                    <h1 className="text-5xl md:text-7xl font-black text-indigo-600 mb-6 drop-shadow-md">
                        XUẤT SẮC! 🏆
                    </h1>
                    <p className="text-2xl text-slate-500 font-bold mb-8">Bé đã hoàn thành 20 câu hỏi</p>
                    
                    <div className="bg-indigo-50 rounded-3xl p-8 mb-8 border-4 border-indigo-100">
                        <p className="text-slate-400 font-bold text-lg uppercase tracking-widest mb-2">Tổng điểm</p>
                        <p className="text-8xl font-black text-indigo-600">{score}</p>
                    </div>

                    <div className="flex gap-4 justify-center">
                        <button 
                            onClick={() => window.location.reload()} 
                            className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white rounded-2xl text-xl font-bold shadow-lg hover:scale-105 transition"
                        >
                            Chơi lại từ đầu 🔄
                        </button>
                        <button 
                            onClick={() => window.location.reload()} 
                            className="px-8 py-4 bg-gray-500 hover:bg-gray-600 text-white rounded-2xl text-xl font-bold shadow-lg hover:scale-105 transition"
                        >
                            Về trang chủ 🏠
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // --- MÀN HÌNH CHƠI GAME ---
    return (
        <div className="relative w-full h-full flex items-center justify-center p-4">
            
            {showConfetti && <Confetti width={width} height={height} recycle={false} numberOfPieces={200} />}

            <div className="w-full max-w-2xl bg-white/90 backdrop-blur-md rounded-[40px] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.3)] border-8 border-indigo-200 transition-all hover:scale-[1.02] z-10">
                
                <div className="flex justify-between items-center mb-6">
                    <div className="bg-indigo-100 px-4 py-2 rounded-full text-indigo-700 font-black text-xl">
                        CÂU {questionIndex + 1} / 20
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-slate-500 font-bold text-sm">ĐIỂM SỐ</span>
                        <span className="text-5xl font-black text-indigo-600">{score}</span>
                    </div>
                </div>

                {/* Thanh progress bar chạy đúng 20 câu */}
                <div className="w-full bg-gray-200 rounded-full h-4 mb-10">
                    <div 
                        className="bg-gradient-to-r from-blue-400 to-indigo-600 h-4 rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${((questionIndex + 1) / 20) * 100}%` }}
                    ></div>
                </div>

                <div className="flex flex-col items-center justify-center relative py-8">
                    {combo > 1 && (
                        <div className="absolute -top-4 text-orange-500 font-black text-4xl animate-bounce">
                            🔥 COMBO x{combo}
                        </div>
                    )}

                    <div className="flex items-center gap-6 text-7xl md:text-9xl font-black text-slate-800 drop-shadow-sm mb-6">
                        <span className="bg-white px-8 py-6 rounded-3xl border-4 border-slate-100 shadow-inner">
                            {currentQuestion.num1}
                        </span>
                        <span className="text-indigo-500">{currentQuestion.operator}</span>
                        <span className="bg-white px-8 py-6 rounded-3xl border-4 border-slate-100 shadow-inner">
                            {currentQuestion.num2}
                        </span>
                    </div>
                    
                    <div className="text-6xl text-slate-400 font-black">= ?</div>
                </div>

                <div className={`text-center p-6 rounded-2xl mt-8 transition-all duration-300 ${
                    showConfetti ? "bg-green-100 text-green-700 scale-105" : "bg-slate-100 text-slate-600"
                }`}>
                    <div className="text-2xl md:text-3xl font-black">
                        {feedback || "Giơ ngón tay để trả lời bé nhé! 🖐️"}
                    </div>
                </div>
            </div>

            {/* Hiển thị số bé đang giơ (Lấy từ code cũ sang cho tiện theo dõi) */}
            <div className="fixed bottom-4 left-4 bg-white/90 p-4 rounded-3xl shadow-xl flex flex-col items-center border-4 border-indigo-100 z-40">
                <span className="text-slate-400 font-bold uppercase text-xs mb-1">Bé đang giơ</span>
                <span className="text-5xl font-black text-indigo-600">{detectedNumber}</span>
            </div>

            <CameraHandDetector 
                onNumberDetected={setDetectedNumber}
                className="fixed bottom-4 right-4 w-64 h-36 border-4 border-white shadow-2xl bg-black rounded-2xl z-50 hover:scale-110 transition-transform cursor-pointer"
            />
        </div>
    );
}