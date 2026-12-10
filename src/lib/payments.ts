// 결제 상품 가격표. 금액은 반드시 서버에서 이 표와 대조한다(클라이언트 금액은 믿지 않음).
export const PRODUCTS: Record<string, { name: string; amount: number }> = {
  "test-1000": { name: "두레서울 결제 테스트", amount: 1000 },
};
