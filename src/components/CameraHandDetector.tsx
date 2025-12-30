import React, { useEffect, useRef, memo } from 'react';
import { useHandDetection } from '../hooks/useHandDetection';
// import { countFingers } from '../utils/fingerCounter'; // Bỏ comment nếu cần dùng hàm này trực tiếp

interface Props {
    onNumberDetected?: (num: number) => void;
    onHandMoved?: (x: number, y: number) => void;
    className?: string;
}

const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20],
    [0, 17]
];

const CameraHandDetectorComponent: React.FC<Props> = ({ 
    onNumberDetected, 
    onHandMoved, 
    className = "fixed bottom-4 right-4 w-64 h-36 border-4 border-white shadow-2xl bg-black rounded-2xl z-50" 
}) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { detectedNumber, isCameraReady, hands } = useHandDetection(videoRef);

    // Dùng ref để tránh useEffect bị chạy lại không cần thiết khi function prop thay đổi
    const onNumberDetectedRef = useRef(onNumberDetected);
    const onHandMovedRef = useRef(onHandMoved);

    useEffect(() => {
        onNumberDetectedRef.current = onNumberDetected;
        onHandMovedRef.current = onHandMoved;
    }, [onNumberDetected, onHandMoved]);

    // Gửi số ngón tay ra ngoài (Cho Game Toán)
    useEffect(() => {
        if (onNumberDetectedRef.current) {
            onNumberDetectedRef.current(detectedNumber);
        }
    }, [detectedNumber]);

    // Vẽ và gửi tọa độ (Cho Game Bóng & Vẽ)
    useEffect(() => {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        if (!canvas || !video) return;

        // Nếu không có tay thì xóa canvas
        if (hands.length === 0) {
            const ctx = canvas.getContext('2d');
            ctx?.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        hands.forEach((landmarks) => {
            // Lấy ngón giữa (Landmark 9) làm tâm để điều khiển game
            const middleFingerMCP = landmarks[9];
            
            if (onHandMovedRef.current) {
                // Lật ngược X (1 - x) vì camera đang bị mirror
                onHandMovedRef.current(1 - middleFingerMCP.x, middleFingerMCP.y);
            }

            // Vẽ xương
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#00FF00';
            for (const [start, end] of HAND_CONNECTIONS) {
                const p1 = landmarks[start];
                const p2 = landmarks[end];
                ctx.beginPath();
                ctx.moveTo(p1.x * canvas.width, p1.y * canvas.height);
                ctx.lineTo(p2.x * canvas.width, p2.y * canvas.height);
                ctx.stroke();
            }

            // Vẽ khớp
            ctx.fillStyle = '#FF0000';
            for (const landmark of landmarks) {
                ctx.beginPath();
                ctx.arc(landmark.x * canvas.width, landmark.y * canvas.height, 3, 0, 2 * Math.PI);
                ctx.fill();
            }
        });
    }, [hands]);

    return (
        <div className={`overflow-hidden ${className}`}>
            {!isCameraReady && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/90 text-white z-10">
                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                    <div className="text-xs font-bold">Đang tải...</div>
                </div>
            )}
            {/* Camera lật ngược (mirror) cho tự nhiên */}
            <video 
                ref={videoRef} 
                className="absolute w-full h-full object-cover" 
                style={{ transform: "scaleX(-1)" }} 
                autoPlay 
                playsInline 
                muted 
            />
            <canvas 
                ref={canvasRef} 
                className="absolute top-0 left-0 w-full h-full object-cover pointer-events-none" 
                style={{ transform: "scaleX(-1)" }} 
            />
        </div>
    );
};

export default memo(CameraHandDetectorComponent);