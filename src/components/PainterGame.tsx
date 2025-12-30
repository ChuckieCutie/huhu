import React, { useState, useEffect, useRef } from 'react';
import CameraHandDetector from './CameraHandDetector';

const COLORS = ['#ef4444', '#3b82f6', '#eab308', '#22c55e', '#a855f7'];

const PainterGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [selectedColor, setSelectedColor] = useState('#ef4444');
    const prevPos = useRef<{ x: number, y: number } | null>(null);
    
    // Setup Canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const setSize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        setSize();
        window.addEventListener('resize', setSize);
        return () => window.removeEventListener('resize', setSize);
    }, []);

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    // Hàm nhận tọa độ từ Camera cũ
    const handleHandMove = (x: number, y: number) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const screenX = x * window.innerWidth;
        const screenY = y * window.innerHeight;

        if (prevPos.current) {
            // Vẽ nối điểm đơn giản
            ctx.beginPath();
            ctx.moveTo(prevPos.current.x, prevPos.current.y);
            ctx.lineTo(screenX, screenY);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 10;
            ctx.strokeStyle = selectedColor;
            ctx.stroke();
        }
        prevPos.current = { x: screenX, y: screenY };
    };

    // Khi mất tay (số 0) thì ngắt nét vẽ
    const handleNumberDetected = (num: number) => {
        if (num === 0) prevPos.current = null;
    };

    return (
        <div className="relative w-full h-full bg-white cursor-none select-none">
            <canvas ref={canvasRef} className="absolute inset-0 z-10" />

            {/* Thanh công cụ ĐƠN GIẢN phía trên */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-4 bg-white/90 p-2 rounded-2xl shadow-xl border border-gray-200 z-50">
                <button onClick={onBack} className="bg-gray-200 px-4 rounded-xl font-bold hover:bg-gray-300">⬅</button>
                
                {COLORS.map(c => (
                    <button 
                        key={c}
                        onClick={() => setSelectedColor(c)}
                        className={`w-10 h-10 rounded-full ${selectedColor === c ? 'ring-4 ring-slate-800 scale-110' : ''}`}
                        style={{ backgroundColor: c }}
                    />
                ))}

                <button onClick={clearCanvas} className="bg-red-100 text-red-500 px-4 rounded-xl font-bold hover:bg-red-200">Xóa 🗑️</button>
            </div>

            {/* Hướng dẫn */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-400 font-bold animate-pulse pointer-events-none z-0">
                Giơ tay lên để vẽ bé nhé! 🎨
            </div>

            {/* Camera ở góc */}
            <CameraHandDetector 
                onHandMoved={handleHandMove}
                onNumberDetected={handleNumberDetected}
                className="fixed bottom-4 right-4 w-64 h-36 border-4 border-slate-200 shadow-2xl bg-black rounded-2xl z-50 opacity-80 hover:opacity-100" 
            />
            
            {/* Con trỏ chuột */}
            {prevPos.current && (
                <div 
                    className="fixed w-6 h-6 rounded-full border-2 border-white shadow-md z-[100] pointer-events-none -translate-x-1/2 -translate-y-1/2"
                    style={{ left: prevPos.current.x, top: prevPos.current.y, backgroundColor: selectedColor }}
                />
            )}
        </div>
    );
};

export default PainterGame;