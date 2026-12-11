// 사업자 정보 (전자상거래법 제13조, 카드사 심사). 신고번호·전화는 생기면 채운다.
export const BIZ = {
  name: "주식회사 두레서울",
  nameEn: "Dureseoul Inc.",
  ceo: "박승훈",
  regNo: "326-81-04120",
  saleNo: "", // 통신판매업 신고번호 (신고 후)
  address: "서울특별시 송파구 중대로9길 35, 6층 제이19호(가락동)",
  email: "dureseoulofficial@gmail.com",
  phone: "010-4685-6243", // 고객센터 전화
};

export const BIZ_CHECK_URL = `https://www.ftc.go.kr/bizCommPop.do?wrkr_no=${BIZ.regNo.replace(/-/g, "")}`;
