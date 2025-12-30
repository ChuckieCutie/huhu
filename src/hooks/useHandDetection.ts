import { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker, type NormalizedLandmark } from "@mediapipe/tasks-vision";
import { countFingers } from '../utils/fingerCounter';

export const useHandDetection = (videoRef: React.RefObject<HTMLVideoElement | null>) => {
    const [detectedNumber, setDetectedNumber] = useState<number>(0);
    const [isCameraReady, setIsCameraReady] = useState(false);
    // Lưu trữ tọa độ của cả 2 bàn tay để vẽ lên màn hình
    const [hands, setHands] = useState<NormalizedLandmark[][]>([]);

    // Dùng ref để lưu số cũ, giúp tránh re-render liên tục nếu số không đổi
    const prevDetectedNumber = useRef<number>(-1);
    const handLandmarkerRef = useRef<HandLandmarker | null>(null);

    useEffect(() => {
        let isMounted = true;
        let stream: MediaStream | null = null;
        let animationFrameId: number;

        const initSystem = async () => {
            try {
                console.log("🚀 Bắt đầu khởi động AI và Camera...");

                // 1. Khởi tạo AI trước
                const vision = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
                );

                if (!isMounted) return;

                handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
                        delegate: "GPU"
                    },
                    runningMode: "VIDEO",
                    numHands: 2, // Cho phép nhận diện 2 tay
                    minHandDetectionConfidence: 0.5,
                    minHandPresenceConfidence: 0.5,
                    minTrackingConfidence: 0.5
                });
                console.log("✅ AI đã sẵn sàng!");

                // 2. Mở Camera (Logic nằm gọn trong hook này luôn)
                stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        width: 1280,
                        height: 720,
                        facingMode: "user"
                    }
                });
                console.log("✅ Camera đã mở!");

                if (!isMounted) {
                    // Nếu component đã bị hủy trong lúc chờ, tắt cam ngay
                    stream.getTracks().forEach(t => t.stop());
                    return;
                }

                // 3. Gắn stream vào thẻ video
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                    
                    // Lắng nghe sự kiện "có dữ liệu" để tắt Loading
                    videoRef.current.onloadedmetadata = () => {
                        console.log("🎥 Video bắt đầu chạy!");
                        videoRef.current?.play();
                        setIsCameraReady(true);
                    };
                }

                // 4. Bắt đầu vòng lặp nhận diện
                const detect = () => {
                    if (videoRef.current && videoRef.current.readyState >= 2 && handLandmarkerRef.current) {
                        const results = handLandmarkerRef.current.detectForVideo(
                            videoRef.current,
                            performance.now()
                        );

                        if (results.landmarks && results.landmarks.length > 0) {
                            let totalFingers = 0;
                            for (const handLandmarks of results.landmarks) {
                                totalFingers += countFingers(handLandmarks);
                            }

                            // Chỉ cập nhật state nếu số ngón tay thay đổi (Tối ưu hiệu năng)
                            if (totalFingers !== prevDetectedNumber.current) {
                                setDetectedNumber(totalFingers);
                                prevDetectedNumber.current = totalFingers;
                            }
                            setHands(results.landmarks);
                        } else {
                            // Không thấy tay thì reset về 0
                            if (prevDetectedNumber.current !== 0) {
                                setDetectedNumber(0);
                                prevDetectedNumber.current = 0;
                            }
                            setHands([]);
                        }
                    }
                    animationFrameId = requestAnimationFrame(detect);
                };
                detect();

            } catch (error) {
                console.error("❌ Lỗi khởi động:", error);
                alert("Không mở được Camera! Bạn hãy kiểm tra quyền truy cập hoặc thử trình duyệt khác nhé.");
            }
        };

        initSystem();

        // Cleanup: Chạy khi component bị hủy (chuyển trang)
        return () => {
            isMounted = false;
            cancelAnimationFrame(animationFrameId);
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
            // Dọn dẹp AI
            handLandmarkerRef.current?.close();
        };
    }, [videoRef]);

    return { detectedNumber, isCameraReady, hands };
};