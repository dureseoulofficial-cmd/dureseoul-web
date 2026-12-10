import type { Metadata } from "next";
import PayTestClient from "./PayTestClient";

export const metadata: Metadata = { title: "결제 테스트 | 두레서울", robots: { index: false, follow: false } };

export default function PayTest() {
  return <PayTestClient />;
}
