import Link from "next/link";
import { BIZ, BIZ_CHECK_URL } from "@/lib/business";

// 모든 페이지 하단 공통 사업자 정보. 색은 부모를 따른다.
export default function BusinessInfo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-1 text-[12px] leading-relaxed ${className}`}>
      <div className="flex flex-wrap gap-x-4 gap-y-1">
        <Link href="/terms" className="underline underline-offset-2">이용약관</Link>
        <Link href="/privacy" className="underline underline-offset-2 font-bold">개인정보처리방침</Link>
        <Link href="/refund" className="underline underline-offset-2">취소·환불 정책</Link>
        <Link href="/support" className="underline underline-offset-2">고객센터</Link>
      </div>
      <p className="break-keep">
        {BIZ.name} · 대표 {BIZ.ceo} · 사업자등록번호 {BIZ.regNo}{" "}
        <a href={BIZ_CHECK_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">사업자정보 확인</a>
        {" "}· {BIZ.saleNo ? `통신판매업 신고 ${BIZ.saleNo}` : "통신판매업 신고 진행 중"}
      </p>
      <p className="break-keep">
        {BIZ.address} · {BIZ.email}{BIZ.phone ? ` · ${BIZ.phone}` : ""}
      </p>
      <p className="break-keep">
        두레서울은 통신판매중개자이며 클래스의 당사자가 아닙니다. 클래스 내용과 진행에 대한 책임은 각 호스트에게 있습니다.
      </p>
    </div>
  );
}
