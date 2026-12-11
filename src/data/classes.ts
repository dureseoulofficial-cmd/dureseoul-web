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
  // 아래는 결제되는 클래스만 (상세 페이지 /classes/{lang}/{id})
  start?: string; // 시작 시각 ISO (KST). 지나면 결제 마감
  minutes?: number; // 진행 시간
  summary?: LocalizedText; // 상세 페이지 설명
  includes?: LocalizedText; // 참가비에 포함된 것
};

// 진짜 호스트가 정해지면 채운다. 비어 있으면 /classes 는 '첫 클래스 준비 중' 화면을 보여 준다 (2026-12-07: 지어낸 예시 클래스 제거).
// 2026-12-11: 대표 부부(Hoon & Cori)가 실제로 여는 클래스 3개.
export const classes: DureClass[] = [
  {
    id: "gimbap-0109",
    placeholder: false,
    photo: null,
    host: { ko: 'Hoon & Cori', en: 'Hoon & Cori' },
    origin: { ko: '서울 토박이 부부', en: 'A Seoul-born couple' },
    title: { ko: '김밥이랑 계란말이', en: 'Gimbap and rolled omelette' },
    date: { ko: '1월 9일 (토) 오후 2시', en: 'Sat, Jan 9, 2 PM' },
    place: { ko: '송파구 공유주방 (정확한 주소는 결제 후 안내)', en: 'Shared kitchen in Songpa-gu (exact address sent after booking)' },
    language: { ko: '영어, 한국어', en: 'English and Korean' },
    price: 45000,
    capacity: 6,
    start: "2027-01-09T14:00:00+09:00",
    minutes: 120,
    summary: { ko: '집에서 싸는 김밥을 한 사람이 두 줄씩 말아요. 밥 간하기부터 재료 손질, 안 터지게 마는 법까지 같이 해요. 남는 계란으로 계란말이도 부쳐서 가져가요.', en: 'Everyone rolls two lines of home-style gimbap: seasoning the rice, prepping the fillings and rolling it so it holds together. We also make gyeran-mari (rolled omelette) and you take it all home.' },
    includes: { ko: '재료 전부, 앞치마, 포장 용기', en: 'All ingredients, apron, take-home containers' },
  },
  {
    id: "tteokbokki-0116",
    placeholder: false,
    photo: null,
    host: { ko: 'Hoon & Cori', en: 'Hoon & Cori' },
    origin: { ko: '서울 토박이 부부', en: 'A Seoul-born couple' },
    title: { ko: '떡볶이랑 김치전', en: 'Tteokbokki and kimchi pancake' },
    date: { ko: '1월 16일 (토) 오후 2시', en: 'Sat, Jan 16, 2 PM' },
    place: { ko: '송파구 공유주방 (정확한 주소는 결제 후 안내)', en: 'Shared kitchen in Songpa-gu (exact address sent after booking)' },
    language: { ko: '영어, 한국어', en: 'English and Korean' },
    price: 40000,
    capacity: 6,
    start: "2027-01-16T14:00:00+09:00",
    minutes: 120,
    summary: { ko: '분식집 떡볶이 양념을 처음부터 만들고, 김치전을 바삭하게 부쳐요. 다 만들면 같이 앉아서 먹어요.', en: 'We make street-style tteokbokki sauce from scratch and fry crispy kimchi-jeon, then sit down and eat together.' },
    includes: { ko: '재료 전부, 앞치마, 음료', en: 'All ingredients, apron, drinks' },
  },
  {
    id: "jipbap-0123",
    placeholder: false,
    photo: null,
    host: { ko: 'Hoon & Cori', en: 'Hoon & Cori' },
    origin: { ko: '서울 토박이 부부', en: 'A Seoul-born couple' },
    title: { ko: '한국 집밥 한 상', en: 'A Korean home-cooked meal' },
    date: { ko: '1월 23일 (토) 오후 2시', en: 'Sat, Jan 23, 2 PM' },
    place: { ko: '송파구 공유주방 (정확한 주소는 결제 후 안내)', en: 'Shared kitchen in Songpa-gu (exact address sent after booking)' },
    language: { ko: '영어, 한국어', en: 'English and Korean' },
    price: 50000,
    capacity: 6,
    start: "2027-01-23T14:00:00+09:00",
    minutes: 120,
    summary: { ko: '된장찌개, 제육볶음, 반찬 두 가지로 한국 가정식 한 상을 차려요. 마지막에 다 같이 한 상에 앉아 먹어요.', en: 'We cook a full Korean home meal: doenjang-jjigae, jeyuk-bokkeum (spicy pork) and two side dishes, then share it at one table.' },
    includes: { ko: '재료 전부, 앞치마, 음료', en: 'All ingredients, apron, drinks' },
  },
];
