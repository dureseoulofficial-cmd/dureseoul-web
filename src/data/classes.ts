// /classes 에 보이는 클래스 3개.
// placeholder: true 인 동안 카드에 「예시」 표시가 붙는다. 실제 내용을 넣으면 false 로 바꾼다.
// photo: public/classes/ 아래 실제 호스트 사진 경로 (예: "/classes/host-1.jpg"). 없으면 빈 틀.
// AI 가상인물 사진은 쓰지 않는다.

export type LocalizedText = { ko: string; en: string };

export type DureClass = {
  id: string; // 영문 소문자·숫자·하이픈 (DB class_id 와 같음, 바꾸면 기록이 갈린다)
  placeholder: boolean;
  photo: string | null;
  host: LocalizedText; // 호스트 이름
  origin: LocalizedText; // 출신 (예: 캐나다 토론토)
  title: LocalizedText;
  date: LocalizedText; // 예: 12월 12일 (토) 오후 2시
  place: LocalizedText; // 동네까지 (예: 마포구 연남동)
  language: LocalizedText; // 진행 언어 (예: 영어, 한국어 도움 / English, some Korean)
  price: number | null; // 원, 미정이면 null
  capacity: number | null; // 정원, 미정이면 null
};

// 진짜 호스트가 정해지면 채운다. 비어 있으면 /classes 는 '첫 클래스 준비 중' 화면을 보여 준다 (2026-12-07: 지어낸 예시 클래스 제거).
export const classes: DureClass[] = [];
