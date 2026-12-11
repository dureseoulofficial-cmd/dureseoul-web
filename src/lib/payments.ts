// 결제 상품 가격표. 금액은 반드시 서버에서 이 표와 대조한다(클라이언트 금액은 믿지 않음).
import { classes } from "@/data/classes";

// 클래스는 1인 가격. 결제 금액 = amount × 인원(qty, 1~MAX_QTY).
export const MAX_QTY = 4;
export const PRODUCTS: Record<string, { name: string; amount: number }> = {
  "test-1000": { name: "두레서울 결제 테스트", amount: 1000 },
  ...Object.fromEntries(
    classes.filter((c) => c.price && c.start).map((c) => [c.id, { name: `${c.title.ko} (${c.date.ko})`, amount: c.price! }]),
  ),
};
