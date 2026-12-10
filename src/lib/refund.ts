// 취소·환불 정책(/refund)을 계산으로 옮긴 것. 날짜는 한국 시간 달력 기준.
// - 결제 후 24시간 안(수업 시작 전) 또는 수업 3일 전까지: 100%
// - 수업 1~2일 전: 70%
// - 수업 당일·시작 후: 0%
// - 호스트 취소·최소 인원 미달: 100% (byHost)
const DAY = 86_400_000;
const kstDay = (d: Date) => Math.floor((d.getTime() + 9 * 3_600_000) / DAY);

export function refundRate(o: { paidAt: Date; classStart: Date; now?: Date; byHost?: boolean }): number {
  const now = o.now ?? new Date();
  if (o.byHost) return 1;
  if (now >= o.classStart) return 0;
  if (now.getTime() - o.paidAt.getTime() <= DAY) return 1;
  const daysBefore = kstDay(o.classStart) - kstDay(now);
  if (daysBefore >= 3) return 1;
  if (daysBefore >= 1) return 0.7;
  return 0;
}

// 원 단위 내림. 0.7 같은 소수 곱셈 오차(45000*0.7=31499.99…)를 피하려고 퍼센트 정수로 계산.
export const refundAmount = (total: number, rate: number) => Math.floor((total * Math.round(rate * 100)) / 100);
