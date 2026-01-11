import React, { useState, useEffect, useRef } from 'react';
import CameraHandDetector from './CameraHandDetector';

const PALETTE = [
    '#FF4757', // Đỏ dâu
    '#2ED573', // Xanh mint
    '#1E90FF', // Xanh dương
    '#FFA502', // Vàng cam
    '#3742FA', // Tím
    '#FF6B81', // Hồng
];

// Giả định Camera HD chuẩn 16:9 (Do trong code useHandDetection đang set 1280x720)
const VIDEO_ASPECT_RATIO = 16 / 9;

const PainterGame: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const [colorIndex, setColorIndex] = useState(0);
    const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
    const [isFist, setIsFist] = useState(false);
    const [status, setStatus] = useState("🖐️ Xòe tay để tô - ✊ Nắm tay đổi màu");

    // --- REFS ---
    const canvasRef = useRef<HTMLCanvasElement>(null);         
    const outlineCanvasRef = useRef<HTMLCanvasElement>(null);  
    const maskDataRef = useRef<Uint8Array | null>(null);       
    const lastFistState = useRef(false);
    
    const currentColor = PALETTE[colorIndex];

    // 1. Setup Canvas (Hỗ trợ màn hình Retina sắc nét)
    useEffect(() => {
        const handleResize = () => {
            const w = window.innerWidth;
            const h = window.innerHeight;
            const dpr = window.devicePixelRatio || 1; // Mật độ điểm ảnh

            const setupCanvas = (c: HTMLCanvasElement | null) => { 
                if (c) { 
                    // Set kích thước thực tế (CSS pixels)
                    c.style.width = `${w}px`;
                    c.style.height = `${h}px`;
                    // Set kích thước bộ nhớ (Physical pixels) để nét căng
                    c.width = w * dpr;
                    c.height = h * dpr;
                    // Scale context để vẽ bằng đơn vị CSS pixels bình thường
                    const ctx = c.getContext('2d');
                    ctx?.scale(dpr, dpr);
                } 
            };
            
            setupCanvas(canvasRef.current);
            setupCanvas(outlineCanvasRef.current);
            
            drawTemplate(); // Vẽ lại hình
            maskDataRef.current = null; // Reset mask
        };

        handleResize(); // Chạy lần đầu
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // 2. Logic Đổi màu (Nắm đấm)
    useEffect(() => {
        if (!lastFistState.current && isFist) {
            setColorIndex(prev => (prev + 1) % PALETTE.length);
            setStatus("Đã đổi màu! 🎨");
            maskDataRef.current = null; // Đổi màu xong thì reset vùng chọn
            if (navigator.vibrate) navigator.vibrate(50);
        }
        if (!isFist) setStatus("🖐️ Di chuyển tay để tô màu");
        lastFistState.current = isFist;
    }, [isFist]);

    // 3. Hàm tính toán toạ độ chuẩn xác (Fix lỗi lệch hình)
    const getCorrectScreenCoords = (x: number, y: number) => {
        const screenW = window.innerWidth;
        const screenH = window.innerHeight;
        const screenAspect = screenW / screenH;

        let correctedX = x;
        let correctedY = y;

        // Logic: CSS object-cover hoạt động thế nào thì ta tính ngược lại thế đó
        if (screenAspect > VIDEO_ASPECT_RATIO) {
            // Màn hình bè hơn camera (Cắt trên/dưới)
            // Chiều rộng fit 100%, chiều cao bị zoom lên
            const scale = screenW / (screenH * VIDEO_ASPECT_RATIO);
            // Y bị lệch, cần map lại từ không gian [0,1] của camera sang không gian visible
            // Công thức: y_screen = (y - 0.5) * scale + 0.5
            correctedY = (y - 0.5) * scale + 0.5;
        } else {
            // Màn hình dài/hẹp hơn camera (Mobile hoặc dọc) -> Cắt trái/phải
            const scale = (screenH * VIDEO_ASPECT_RATIO) / screenW;
            correctedX = (x - 0.5) * scale + 0.5;
        }

        return {
            x: correctedX * screenW,
            y: correctedY * screenH
        };
    };

    // 4. Vẽ Tranh Mẫu (Con Cá)
    const drawTemplate = () => {
        const cvs = outlineCanvasRef.current;
        const ctx = cvs?.getContext('2d');
        if (!cvs || !ctx) return;

        // Lưu ý: Canvas đã được scale dpr, nên ta xóa theo kích thước logic
        const w = window.innerWidth;
        const h = window.innerHeight;
        
        // Reset transform để clear sạch sẽ (vì dpr scale)
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cvs.width, cvs.height);
        ctx.restore();

        ctx.strokeStyle = '#2F3542';
        ctx.lineWidth = 10;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        const cx = w / 2;
        const cy = h / 2;

        // Vẽ Con Cá
        ctx.beginPath();
        // Thân cá
        ctx.ellipse(cx, cy, 140, 90, 0, 0, Math.PI * 2);
        ctx.stroke();
        
        // Đuôi
        ctx.beginPath();
        ctx.moveTo(cx - 140, cy);
        ctx.lineTo(cx - 200, cy - 70);
        ctx.lineTo(cx - 200, cy + 70);
        ctx.closePath();
        ctx.stroke();

        // Vây trên
        ctx.beginPath();
        ctx.moveTo(cx, cy - 90);
        ctx.quadraticCurveTo(cx + 60, cy - 150, cx + 90, cy - 70);
        ctx.stroke();

        // Mắt
        ctx.beginPath();
        ctx.fillStyle = '#FFF';
        ctx.arc(cx + 70, cy - 25, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.fillStyle = '#000';
        ctx.arc(cx + 75, cy - 25, 8, 0, Math.PI * 2); // Con ngươi
        ctx.fill();

        // Miệng cười
        ctx.beginPath();
        ctx.arc(cx + 90, cy + 20, 20, 0.5, Math.PI - 0.5);
        ctx.stroke();

        // Mang cá (chia thân)
        ctx.beginPath();
        ctx.arc(cx - 20, cy, 70, -Math.PI/2, Math.PI/2, false);
        ctx.stroke();
    };

    // 5. Xử lý Tô Màu (Khóa Vùng Thông Minh)
    const handlePainting = (x: number, y: number) => {
        if (isFist) return;

        const outlineCvs = outlineCanvasRef.current;
        const paintCvs = canvasRef.current;
        if (!outlineCvs || !paintCvs) return;

        const ctx = paintCvs.getContext('2d', { willReadFrequently: true });
        const outlineCtx = outlineCvs.getContext('2d', { willReadFrequently: true });
        if (!ctx || !outlineCtx) return;

        const dpr = window.devicePixelRatio || 1;
        // Vì canvas scale dpr, ta cần lấy pixel thực tế
        const physX = Math.floor(x * dpr);
        const physY = Math.floor(y * dpr);
        const physW = paintCvs.width; // Width thực
        const physH = paintCvs.height; // Height thực

        // A. Check va chạm nét đen
        const p = outlineCtx.getImageData(physX, physY, 1, 1).data;
        if (p[3] > 100) {
            maskDataRef.current = null; // Chạm nét đen -> Mất khóa
            return;
        }

        // B. Tính toán vùng tô (Flood Fill Mask)
        if (!maskDataRef.current) {
            maskDataRef.current = calculateRegionMask(outlineCtx, physX, physY, physW, physH);
        }

        // C. Tô màu
        paintWithMask(ctx, physX, physY, physW, physH);
    };

    // Thuật toán tìm vùng (Trên pixel thực)
    const calculateRegionMask = (outlineCtx: CanvasRenderingContext2D, startX: number, startY: number, w: number, h: number) => {
        const mask = new Uint8Array(w * h);
        const outlineData = outlineCtx.getImageData(0, 0, w, h).data;
        const stack = [[startX, startY]];
        
        while(stack.length > 0) {
            const [x, y] = stack.pop()!;
            const idx = y * w + x;
            if (x < 0 || x >= w || y < 0 || y >= h) continue;
            if (mask[idx] === 1) continue;
            // Kênh Alpha của nét vẽ > 100 là biên giới
            if (outlineData[idx * 4 + 3] > 100) continue;

            mask[idx] = 1;

            // Lan tỏa 4 hướng
            if (x+1 < w && mask[y*w + x+1] === 0) stack.push([x+1, y]);
            if (x-1 >= 0 && mask[y*w + x-1] === 0) stack.push([x-1, y]);
            if (y+1 < h && mask[(y+1)*w + x] === 0) stack.push([x, y+1]);
            if (y-1 >= 0 && mask[(y-1)*w + x] === 0) stack.push([x, y-1]);
        }
        return mask;
    };

    // Tô màu vào vùng đã khóa
    const paintWithMask = (ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number) => {
        if (!maskDataRef.current) return;

        const dpr = window.devicePixelRatio || 1;
        const radius = 40 * dpr; // Cọ to theo màn hình
        
        const startX = Math.max(0, cx - radius);
        const startY = Math.max(0, cy - radius);
        const endX = Math.min(w, cx + radius);
        const endY = Math.min(h, cy + radius);
        const drawW = endX - startX;
        const drawH = endY - startY;
        
        if (drawW <= 0 || drawH <= 0) return;

        const imgData = ctx.getImageData(startX, startY, drawW, drawH);
        const pixels = imgData.data;
        const mask = maskDataRef.current;

        // Parse màu
        const r = parseInt(currentColor.slice(1, 3), 16);
        const g = parseInt(currentColor.slice(3, 5), 16);
        const b = parseInt(currentColor.slice(5, 7), 16);

        let painted = false;

        for (let y = 0; y < drawH; y++) {
            for (let x = 0; x < drawW; x++) {
                const globalX = startX + x;
                const globalY = startY + y;
                
                // Check hình tròn cọ
                if ((globalX - cx)**2 + (globalY - cy)**2 > radius**2) continue;

                // Check Mask
                if (mask[globalY * w + globalX] === 1) {
                    const idx = (y * drawW + x) * 4;
                    pixels[idx] = r;
                    pixels[idx + 1] = g;
                    pixels[idx + 2] = b;
                    pixels[idx + 3] = 255;
                    painted = true;
                }
            }
        }

        if (painted) ctx.putImageData(imgData, startX, startY);
    };

    // Nhận dữ liệu tay & Fix lệch
    const handleHandMove = (x: number, y: number) => {
        // Gọi hàm fix lệch toạ độ
        const coords = getCorrectScreenCoords(x, y);
        setCursorPos(coords);
        handlePainting(coords.x, coords.y);
    };

    const handleNumberDetected = (num: number) => {
        setIsFist(num < 2);
    };

    return (
        <div className="relative w-full h-full bg-slate-100 overflow-hidden cursor-none select-none">
            <canvas ref={canvasRef} className="absolute inset-0 z-0" />
            <canvas ref={outlineCanvasRef} className="absolute inset-0 z-10 pointer-events-none" />

            {/* UI */}
            <div className="absolute top-4 left-4 z-50">
                <button onClick={onBack} className="w-16 h-16 bg-white rounded-full shadow-lg text-3xl hover:scale-110 transition">🏠</button>
            </div>
            
            <div className="absolute top-4 right-4 z-50 flex flex-col items-end gap-2">
                <div className="bg-white px-4 py-2 rounded-xl shadow-lg font-bold text-slate-700 animate-bounce">{status}</div>
                <div className="w-20 h-20 rounded-full border-4 border-white shadow-xl transition-colors duration-300" style={{ backgroundColor: currentColor }}></div>
            </div>

            {/* Con trỏ */}
            <div className="fixed z-[100] pointer-events-none transition-transform duration-75"
                style={{ left: cursorPos.x, top: cursorPos.y, transform: `translate(-50%, -50%) scale(${isFist ? 0.8 : 1})` }}>
                {isFist ? (
                    <div className="w-16 h-16 rounded-full bg-black/50 text-white flex items-center justify-center text-3xl backdrop-blur">⚡</div>
                ) : (
                    <div className="w-16 h-16 rounded-full border-2 border-white shadow-lg opacity-80 backdrop-blur-sm" style={{ backgroundColor: currentColor }}>
                        <div className="absolute -right-2 -top-2 text-2xl">🖌️</div>
                    </div>
                )}
            </div>

            <CameraHandDetector onHandMoved={handleHandMove} onNumberDetected={handleNumberDetected}
                className="fixed bottom-4 right-4 w-40 h-24 border-2 border-white/50 shadow-lg bg-black rounded-xl z-50 opacity-40" />
        </div>
    );
};

export default PainterGame;