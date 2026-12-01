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

export const classes: DureClass[] = [
  {
    id: "class-1",
    placeholder: true,
    photo: "/classes/pasta.jpg", // Gemini 생성 예시 사진
    host: { ko: "줄리아", en: "Giulia" },
    origin: { ko: "이탈리아 볼로냐", en: "Bologna, Italy" },
    title: { ko: "엄마한테 배운 생면 파스타", en: "Fresh pasta the way my mom makes it" },
    date: { ko: "12월 13일 (토) 오후 2시", en: "Sat, Dec 13, 2 pm" },
    place: { ko: "종로구 · 서촌", en: "Seochon, Jongno-gu" },
    language: { ko: "영어 (한국어 조금)", en: "English, some Korean" },
    price: 50000,
    capacity: 6,
  },
  {
    id: "class-2",
    placeholder: true,
    photo: "/classes/tacos.jpg", // Gemini 생성 예시 사진
    host: { ko: "디에고", en: "Diego" },
    origin: { ko: "멕시코 멕시코시티", en: "Mexico City, Mexico" },
    title: { ko: "토르티야부터 직접 굽는 집 타코", en: "Tacos from scratch, tortillas and all" },
    date: { ko: "12월 14일 (일) 오후 3시", en: "Sun, Dec 14, 3 pm" },
    place: { ko: "마포구 · 연남동", en: "Yeonnam-dong, Mapo-gu" },
    language: { ko: "영어 (한국어 조금)", en: "English, some Korean" },
    price: 50000,
    capacity: 6,
  },
  {
    id: "class-3",
    placeholder: true,
    photo: "/classes/dumplings.jpg", // Gemini 생성 예시 사진
    host: { ko: "메이", en: "May" },
    origin: { ko: "홍콩", en: "Hong Kong" },
    title: { ko: "할머니 방식으로 빚는 홍콩 만두", en: "Hong Kong dumplings, my grandma's way" },
    date: { ko: "12월 20일 (토) 오후 2시", en: "Sat, Dec 20, 2 pm" },
    place: { ko: "용산구 · 해방촌", en: "Haebangchon, Yongsan-gu" },
    language: { ko: "영어 (한국어 조금)", en: "English, some Korean" },
    price: 50000,
    capacity: 6,
  },
];
