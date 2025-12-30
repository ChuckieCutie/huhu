export type Question = {
    num1: number;
    num2: number;
    operator: '+' | '-';
    answer: number;
};

export const generateQuestion = (maxRange: number = 10): Question => {
    const operator = Math.random() > 0.5 ? '+' : '-';
    let num1 = Math.floor(Math.random() * maxRange);
    let num2 = Math.floor(Math.random() * maxRange);

    if (operator === '-') {
        // Đảm bảo không ra số âm
        if (num1 < num2) [num1, num2] = [num2, num1];
    } else {
        // Đảm bảo tổng không quá 10 (để trẻ đủ ngón tay đếm)
        if (num1 + num2 > 10) {
            num2 = 10 - num1;
        }
    }

    return {
        num1,
        num2,
        operator,
        answer: operator === '+' ? num1 + num2 : num1 - num2,
    };
};