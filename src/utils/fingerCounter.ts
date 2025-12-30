import { type NormalizedLandmark } from "@mediapipe/tasks-vision";

export const countFingers = (landmarks: NormalizedLandmark[]): number => {
    // Điểm số 0 là cổ tay (Wrist)
    const wrist = landmarks[0];

    const getDistance = (p1: NormalizedLandmark, p2: NormalizedLandmark) => {
        return Math.hypot(p1.x - p2.x, p1.y - p2.y);
    };

    const isFingerUp = (tipIdx: number, pipIdx: number) => {
        const tipDist = getDistance(landmarks[tipIdx], wrist);
        const pipDist = getDistance(landmarks[pipIdx], wrist);
        return tipDist > pipDist;
    };

    let count = 0;

    // Index(8) vs PIP(6)
    if (isFingerUp(8, 6)) count++;
    // Middle(12) vs PIP(10)
    if (isFingerUp(12, 10)) count++;
    // Ring(16) vs PIP(14)
    if (isFingerUp(16, 14)) count++;
    // Pinky(20) vs PIP(18)
    if (isFingerUp(20, 18)) count++;

    const thumbTip = landmarks[4];
    const thumbIP = landmarks[3];
    const pinkyMCP = landmarks[17];

    if (getDistance(thumbTip, pinkyMCP) > getDistance(thumbIP, pinkyMCP)) {
        count++;
    }

    return count;
};