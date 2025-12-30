import { useState } from 'react';
import GameBoard from './components/GameBoard';
import CatchBallGame from './components/CatchBallGame';
import PainterGame from './components/PainterGame';

function App() {
    const [screen, setScreen] = useState<'home' | 'math' | 'ball' | 'paint'>('home');
    const [showTutorial, setShowTutorial] = useState(false);

    return (
        <main className="w-screen h-screen overflow-hidden font-sans relative">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 -z-10"></div>
            
            {/* Họa tiết nền */}
            <div className="absolute top-10 left-10 text-6xl opacity-20 animate-bounce">📐</div>
            <div className="absolute bottom-20 right-20 text-6xl opacity-20 animate-spin">⚽</div>
            <div className="absolute top-1/2 left-1/4 text-8xl opacity-10 animate-pulse">🎨</div>

            {/* MENU CHÍNH */}
            {screen === 'home' && (
                <div className="w-full h-full flex flex-col items-center justify-center p-4">
                    <h1 className="text-5xl md:text-8xl font-black text-white drop-shadow-[0_8px_8px_rgba(0,0,0,0.5)] mb-4 text-center tracking-tight">
                        BÉ VUI HỌC
                        <span className="inline-block animate-bounce ml-4">🚀</span>
                    </h1>
                    
                    <div className="flex flex-col md:flex-row gap-6 items-center justify-center mt-8">
                        {/* Game Toán */}
                        <button
                            onClick={() => setScreen('math')}
                            className="group relative w-64 h-72 bg-white rounded-[30px] shadow-xl hover:-translate-y-4 transition-all duration-300 flex flex-col items-center justify-center border-b-[8px] border-blue-200 active:border-b-0 active:translate-y-2"
                        >
                            <div className="text-7xl mb-4 group-hover:scale-125 transition-transform duration-500">🧮</div>
                            <span className="text-2xl font-black text-slate-700">TOÁN HỌC</span>
                            <span className="text-slate-400 font-bold mt-1 text-sm">Đếm ngón tay</span>
                        </button>

                        {/* Game Bóng */}
                        <button
                            onClick={() => setScreen('ball')}
                            className="group relative w-64 h-72 bg-white rounded-[30px] shadow-xl hover:-translate-y-4 transition-all duration-300 flex flex-col items-center justify-center border-b-[8px] border-yellow-200 active:border-b-0 active:translate-y-2"
                        >
                            <div className="text-7xl mb-4 group-hover:scale-125 transition-transform duration-500">🏀</div>
                            <span className="text-2xl font-black text-slate-700">HỨNG BÓNG</span>
                            <span className="text-slate-400 font-bold mt-1 text-sm">Vận động tay</span>
                        </button>

                        {/* Game Vẽ */}
                        <button
                            onClick={() => setScreen('paint')}
                            className="group relative w-64 h-72 bg-white rounded-[30px] shadow-xl hover:-translate-y-4 transition-all duration-300 flex flex-col items-center justify-center border-b-[8px] border-green-200 active:border-b-0 active:translate-y-2"
                        >
                            <div className="text-7xl mb-4 group-hover:scale-125 transition-transform duration-500">🎨</div>
                            <span className="text-2xl font-black text-slate-700">HỌA SĨ NHÍ</span>
                            <span className="text-slate-400 font-bold mt-1 text-sm">Sáng tạo</span>
                        </button>
                    </div>

                    <button 
                        onClick={() => setShowTutorial(true)}
                        className="mt-12 text-white/80 font-bold text-lg hover:text-white hover:underline underline-offset-4 transition"
                    >
                        ❓ Làm sao để chơi?
                    </button>
                </div>
            )}

            {/* Hướng dẫn */}
            {showTutorial && (
                <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-[30px] p-8 max-w-2xl w-full shadow-2xl animate-[fadeIn_0.3s_ease-out]">
                        <h2 className="text-3xl font-black text-slate-800 mb-6 text-center">HƯỚNG DẪN BÉ CHƠI 📖</h2>
                        <div className="space-y-4">
                            <div className="flex gap-4 items-center">
                                <div className="text-3xl bg-blue-100 p-2 rounded-xl">☝️</div>
                                <div><h3 className="font-bold text-blue-600">Toán Học</h3><p className="text-sm">Giơ ngón tay để trả lời phép tính.</p></div>
                            </div>
                            <div className="flex gap-4 items-center">
                                <div className="text-3xl bg-yellow-100 p-2 rounded-xl">👋</div>
                                <div><h3 className="font-bold text-yellow-600">Hứng Bóng</h3><p className="text-sm">Di chuyển tay qua lại để hứng bóng.</p></div>
                            </div>
                            <div className="flex gap-4 items-center">
                                <div className="text-3xl bg-green-100 p-2 rounded-xl">🎨</div>
                                <div><h3 className="font-bold text-green-600">Họa Sĩ</h3><p className="text-sm">Giơ ngón tay trỏ lên để vẽ tranh.</p></div>
                            </div>
                        </div>
                        <button onClick={() => setShowTutorial(false)} className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition">Đã hiểu! 🚀</button>
                    </div>
                </div>
            )}

            {/* LOGIC CHUYỂN MÀN HÌNH */}
            {screen === 'math' && (
                <div className="relative w-full h-full animate-[fadeIn_0.5s_ease-out]">
                    <button onClick={() => setScreen('home')} className="absolute top-4 left-4 z-50 bg-white/90 backdrop-blur px-6 py-3 rounded-2xl font-bold shadow-lg hover:bg-white text-indigo-900 border-2 border-indigo-100">🏠 Menu</button>
                    <GameBoard />
                </div>
            )}

            {screen === 'ball' && (
                <div className="animate-[fadeIn_0.5s_ease-out] w-full h-full">
                    <CatchBallGame onBack={() => setScreen('home')} />
                </div>
            )}

            {screen === 'paint' && (
                <div className="animate-[fadeIn_0.5s_ease-out] w-full h-full">
                    <PainterGame onBack={() => setScreen('home')} />
                </div>
            )}
        </main>
    );
}

export default App;