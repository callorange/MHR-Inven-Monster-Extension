/**
 * @typedef {Object} MonsterInfo
 * @property {string} name 인벤 목록의 data-name과 일치하는 이름
 * @property {string} [anomaly] 괴이 소재 그룹 ID (예: EX3_비늘)
 * @property {string[]} anti 유효한 물리 특효주 약칭
 * @property {Object<string, number>} elements 속성별 추천 등급 (1 비추천, 2 약점특효-속성, 3 속통룡주)
 * @property {string} [comment] 추가 공략 메모
 */
(function (global) {
  /** @type {MonsterInfo[]} */
  const monstersData = [
    {
      name: "청웅수아오아시라",
      anomaly: "EX1_뼈",
      anti: ["파수"],
      elements: { 화: 3 },
    },
    {
      name: "적갑수랑그로토라",
      anomaly: "EX1_뼈",
      anti: ["파수"],
      elements: { 수: 3 },
    },
    {
      name: "백토수울크스스",
      anomaly: "EX1_뼈",
      anti: ["파수"],
      elements: { 화: 3 },
    },
    {
      name: "겸유룡오사이즈치",
      anomaly: "EX1_가죽",
      anti: ["파룡"],
      elements: { 뇌: 3 },
    },
    {
      name: "면구룡도스바기",
      anomaly: "EX1_가죽",
      anti: ["파룡"],
      elements: { 화: 3 },
    },
    {
      name: "독구룡도스프로기",
      anomaly: "EX1_가죽",
      anti: ["파룡"],
      elements: { 빙: 3 },
    },
    {
      name: "소조쿠루루야크",
      anomaly: "EX1_가죽",
      anti: ["파룡"],
      elements: { 수: 2 },
    },
    {
      name: "산조아케노시름",
      anomaly: "EX2_용골",
      anti: ["파공", "파룡"],
      elements: { 수: 3 },
    },
    {
      name: "수괴수로아루드로스",
      anomaly: "EX2_용골",
      anti: ["파룡", "파류"],
      elements: { 화: 3 },
    },
    {
      name: "토사룡볼보로스",
      anomaly: "EX2_용골",
      anti: ["파룡"],
      elements: { 화: 1, 수: 1 },
      comment: "머리부파->타격<br>진흙상태:수속(O)/화속(X)",
    },
    {
      name: "암룡바살모스",
      anomaly: "EX2_용골",
      anti: ["파공", "파룡"],
      elements: { 용: 1 },
    },
    {
      name: "방패게다이묘자자미",
      anomaly: "EX2_피",
      anti: ["파류"],
      elements: { 뇌: 3 },
    },
    {
      name: "기괴룡푸루푸루",
      anomaly: "EX2_피",
      anti: ["파공", "파룡"],
      elements: { 화: 3 },
    },
    {
      name: "하동와요츠미와두",
      anomaly: "EX2_피",
      anti: ["파류"],
      elements: { 뇌: 3 },
    },
    {
      name: "천구수비슈텐고",
      anomaly: "EX2_피",
      anti: ["파수"],
      elements: { 빙: 3 },
    },
    {
      name: "독요조푸케푸케",
      anomaly: "EX3_비늘",
      anti: ["파공", "파룡"],
      elements: { 뇌: 3 },
    },
    {
      name: "만악룡안쟈나프",
      anomaly: "EX3_비늘",
      anti: ["파룡"],
      elements: { 수: 3 },
      comment: "코피->진흙구리로 가능",
    },
    {
      name: "자화룡리오레이아",
      anomaly: "EX3_비늘",
      anti: ["파공", "파룡"],
      elements: { 용: 3 },
    },
    {
      name: "비뢰룡토비카가치",
      anomaly: "EX3_비늘",
      anti: ["파룡"],
      elements: { 수: 3 },
    },
    {
      name: "이어룡쥬라토도스",
      anomaly: "EX3_갑각",
      anti: ["파룡", "파류"],
      elements: { 수: 1, 뇌: 1 },
      comment: "진흙상태:수속(O)/뇌속(X)",
    },
    {
      name: "비천구수비슈텐고 아종",
      anomaly: "EX3_갑각",
      anti: ["파수"],
      elements: { 수: 3 },
    },
    {
      name: "인어룡이소네미쿠니",
      anomaly: "EX3_갑각",
      anti: ["파룡", "파류"],
      elements: { 뇌: 3 },
    },
    {
      name: "낫게쇼군기자미",
      anomaly: "EX3_갑각",
      anti: ["파류"],
      elements: { 뇌: 3 },
    },
    {
      name: "원호룡마가이마가도",
      anomaly: "EX4_이빨",
      anti: ["파룡"],
      elements: { 수: 2 },
    },
    {
      name: "빙아룡벨리오로스",
      anomaly: "EX4_이빨",
      anti: ["파공", "파룡"],
      elements: { 화: 2 },
    },
    {
      name: "신룡나르가쿠르가",
      anomaly: "EX4_이빨",
      anti: ["파공", "파룡"],
      elements: { 뇌: 3 },
    },
    {
      name: "강전수가란고르무",
      anomaly: "EX4_이빨",
      anti: ["파수"],
      elements: { 뇌: 2, 빙: 2 },
    },
    {
      name: "비지주야츠카다키",
      anomaly: "EX4_발톱",
      anti: [],
      elements: { 빙: 1 },
    },
    {
      name: "설귀수고샤하기",
      anomaly: "EX4_발톱",
      anti: ["파수"],
      elements: { 화: 2 },
    },
    {
      name: "이옹룡오로미도로",
      anomaly: "EX4_발톱",
      anti: ["파룡", "파류"],
      elements: { 화: 3 },
    },
    {
      name: "빙인어룡이소네미쿠니 아종",
      anomaly: "EX4_발톱",
      anti: ["파룡", "파류"],
      elements: { 화: 2 },
    },
    {
      name: "각룡디아블로스",
      anomaly: "EX5_흉뿔",
      anti: ["파공", "파룡"],
      elements: { 빙: 3 },
    },
    {
      name: "천인룡셀레기오스",
      anomaly: "EX5_흉뿔",
      anti: ["파공", "파룡"],
      elements: { 뇌: 2 },
    },
    {
      name: "뇌랑룡진오우거",
      anomaly: "EX5_흉뿔",
      anti: ["파룡"],
      elements: { 빙: 2 },
    },
    {
      name: "빙랑룡루나가론",
      anomaly: "EX5_흉뼈",
      anti: ["파룡"],
      elements: { 화: 2 },
    },
    {
      name: "용옹룡오로미도로 아종",
      anomaly: "EX5_흉뼈",
      anti: ["파룡", "파류"],
      elements: { 수: 3 },
    },
    {
      name: "굉룡티가렉스",
      anomaly: "EX5_흉뼈",
      anti: ["파공", "파룡"],
      elements: { 뇌: 3 },
      comment: "머리만 25",
    },
    {
      name: "전룡라이젝스",
      anomaly: "EX5_흉비늘",
      anti: ["파공", "파룡"],
      elements: { 빙: 1 },
    },
    {
      name: "포호룡타마미츠네",
      anomaly: "EX5_흉비늘",
      anti: ["파룡", "파류"],
      elements: { 뇌: 2 },
    },
    {
      name: "화룡리오레우스",
      anomaly: "EX5_흉비늘",
      anti: ["파공", "파룡"],
      elements: { 용: 3 },
    },
    {
      name: "극룡에스피나스",
      anomaly: "EX6_흉갑각",
      anti: ["파공", "파룡"],
      elements: { 빙: 3 },
    },
    {
      name: "흑식룡고어-마가라",
      anomaly: "EX6_흉갑각",
      anti: ["파공"],
      elements: { 화: 1 },
    },
    {
      name: "폭린룡바젤기우스",
      anomaly: "EX6_흉갑각",
      anti: ["파공", "파룡"],
      elements: { 뇌: 2 },
      comment: "흥분시 머리 뇌속 20",
    },
    {
      name: "치비지주야츠카다키 아종",
      anomaly: "EX6_흉발톱",
      anti: [],
      elements: { 수: 3 },
    },
    {
      name: "금사자라잔",
      anomaly: "EX6_흉발톱",
      anti: ["파수"],
      elements: { 빙: 3 },
    },
    {
      name: "원호룡원망 서린 마가이마가도",
      anomaly: "EX7_흉이빨",
      anti: ["파룡"],
      elements: { 수: 2 },
    },
    {
      name: "금사자격앙 라잔",
      anomaly: "EX7_흉이빨",
      anti: ["파수"],
      elements: { 빙: 3 },
      comment: "격앙상태:머리데미지",
    },
    {
      name: "극다룡에스피나스 아종",
      anomaly: "EX7_흉피",
      anti: ["파공", "파룡"],
      elements: { 수: 3 },
    },
    {
      name: "폭린룡홍련의 솟구치는 바젤기우스",
      anomaly: "EX7_흉피",
      anti: ["파공", "파룡"],
      elements: { 빙: 3 },
    },
    {
      name: "은화룡리오레우스 희소종",
      anomaly: "EX7_흉익막",
      anti: ["파공", "파룡"],
      elements: { 수: 3 },
    },
    {
      name: "금화룡리오레이아 희소종",
      anomaly: "EX7_흉익막",
      anti: ["파공", "파룡"],
      elements: { 뇌: 1 },
    },
    {
      name: "하룡괴이 극복 오나즈치",
      anomaly: "EX8_(용골)",
      anti: ["파공"],
      elements: { 화: 3 },
    },
    {
      name: "염왕룡괴이 극복 테오-테스카토르",
      anomaly: "EX8_(용골)",
      anti: ["파공"],
      elements: { 수: 2 },
    },
    {
      name: "강룡괴이 극복 크샬다오라",
      anomaly: "EX8_(용골)",
      anti: ["파공"],
      elements: { 뇌: 1 },
      comment: "풍압->독 유효",
    },
    {
      name: "흑식룡혼돈에 신음하는 고어-마가라",
      anomaly: "EX8_흉피",
      anti: ["파공"],
      elements: { 용: 2 },
    },
    {
      name: "천혜룡괴이 극복 발파루크",
      anomaly: "EX9_(용혈)",
      anti: ["파공"],
      elements: { 수: 1, 빙: 1 },
    },
    {
      name: "천회룡괴이 극복 샤가르마가라",
      anomaly: "EX9_(용혈)",
      anti: ["파공"],
      elements: { 용: 3 },
    },
    {
      name: "월신룡나르가쿠르가 희소종",
      anti: ["파공", "파룡"],
      elements: { 빙: 3 },
    },
    {
      name: "명연룡가이아델름",
      anti: [],
      elements: { 용: 3 },
    },
    {
      name: "천회룡샤가르마가라",
      anti: ["파공"],
      elements: { 용: 3 },
    },
    {
      name: "은작룡멜-제나",
      anti: ["파공"],
      elements: { 용: 3 },
    },
    {
      name: "천혜룡영묘한 광채의 발파루크",
      anti: ["파공"],
      elements: { 수: 1, 빙: 1 },
    },
    {
      name: "뇌신룡백룡 연원 나루하타타히메",
      anti: ["파공"],
      elements: { 용: 2 },
    },
    {
      name: "하룡오나즈치",
      anti: ["파공"],
      elements: { 화: 3 },
      comment: "머리파괴->반투명",
    },
    {
      name: "강룡크샬다오라",
      anti: ["파공"],
      elements: { 뇌: 1 },
      comment: "풍압->독 유효",
    },
    {
      name: "염왕룡테오-테스카토르",
      anti: ["파공"],
      elements: { 수: 2 },
    },
    {
      name: "뇌신룡나루하타타히메",
      anti: ["파공"],
      elements: { 용: 2 },
    },
    {
      name: "풍신룡이부시마키히코",
      anti: ["파공"],
      elements: { 용: 3 },
    },
    {
      name: "염호룡타마미츠네 희소종",
      anti: ["파룡", "파류"],
      elements: { 빙: 1 },
    },
    {
      name: "빙룡이베르카나",
      anti: ["파공"],
      elements: { 화: 3 },
    },
    {
      name: "폭풍룡아마츠마가츠치",
      anti: ["파공"],
      elements: { 화: 3 },
    },
    {
      name: "은작룡원초를 새기는 멜-제나",
      anti: ["파공"],
      elements: { 용: 3 },
    },
    {
      name: "각룡주인 디아블로스",
      anti: ["파공", "파룡"],
      elements: { 빙: 3 },
    },
    {
      name: "화룡주인 리오레우스",
      anti: ["파공", "파룡"],
      elements: { 용: 2 },
    },
    {
      name: "뇌랑룡주인 진오우거",
      anti: ["파룡"],
      elements: { 빙: 2 },
    },
    {
      name: "포호룡주인 타마미츠네",
      anti: ["파룡", "파류"],
      elements: { 뇌: 2 },
    },
    {
      name: "자화룡주인 리오레이아",
      anti: ["파공", "파룡"],
      elements: { 용: 2 },
    },
    {
      name: "청웅수주인 아오아시라",
      anti: ["파수"],
      elements: { 화: 3 },
    },
  ];

  global.__MHR_MONSTERS_DATA__ = monstersData;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { monstersData };
  }
})(globalThis);
