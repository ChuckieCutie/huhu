export interface Question {
    text: string;
    num1: number;
    num2: number;
    operator: string;
    answer: number;
    level: number;
}

export const generateQuestion = (questionIndex: number): Question => {
    let a = 0, b = 0, operator = '+';
    // 20 câu chia cho 4 cấp độ (mỗi cấp độ 5 câu)
    const level = Math.floor(questionIndex / 5) + 1;

    if (level === 1) {
        // Cấp độ 1: Cộng trừ rất nhỏ (Phạm vi 1-5)
        a = Math.floor(Math.random() * 3) + 1; // 1-3
        b = Math.floor(Math.random() * 2) + 1; // 1-2
        operator = Math.random() > 0.5 ? '+' : '-';
    }
    else if (level === 2) {
        // Cấp độ 2: Cộng trừ phạm vi 1-7
        a = Math.floor(Math.random() * 3) + 4; // 4-6
        b = Math.floor(Math.random() * 3) + 1; // 1-3
        operator = Math.random() > 0.5 ? '+' : '-';
    }
    else if (level === 3) {
        // Cấp độ 3: Bắt đầu dùng số lớn, nhưng TỔNG KHÔNG QUÁ 10
        a = Math.floor(Math.random() * 4) + 5; // 5-8
        // b sẽ là số ngẫu nhiên sao cho a + b <= 10
        const maxB = 10 - a;
        b = Math.floor(Math.random() * maxB) + 1;
        operator = '+';
    }
    else {
        // Cấp độ 4: Thử thách nâng cao (Số 10, Số 0, hoặc kết quả = 10)
        const challenges = [
            { a: 10, b: 5, op: '-' },
            { a: 5, b: 5, op: '+' },
            { a: 10, b: 0, op: '-' },
            { a: 7, b: 3, op: '+' },
            { a: 9, b: 1, op: '+' }
        ];
        const pick = challenges[Math.floor(Math.random() * challenges.length)];
        a = pick.a; b = pick.b; operator = pick.op;
    }

    // Đảm bảo phép trừ không ra số âm
    if (operator === '-' && a < b) [a, b] = [b, a];

    // KIỂM TRA CUỐI CÙNG: Nếu là phép cộng, tổng phải <= 10
    if (operator === '+' && (a + b) > 10) {
        b = 10 - a;
    }

    const answer = operator === '+' ? a + b : a - b;

    return {
        text: `${a} ${operator} ${b} = ?`,
        num1: a,
        num2: b,
        operator: operator,
        answer: answer,
        level: level
    };
};