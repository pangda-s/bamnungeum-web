# 밤눈금

필로우 미스트를 고르기 전에 향의 세기부터 맞춰 보는 서비스(가칭)의 웹 화면입니다. AI BX·UI/UX 수업에서 일차별로 만든 과정을 함께 담았습니다.

## 실행
`index.html`을 브라우저로 열면 됩니다. 빌드 과정은 없습니다.

## 배포 주소
- 화면: https://pangda-s.github.io/bamnungeum-web/
- 만든 과정과 확인 기록: [docs/기록.md](docs/기록.md)
- 50일차 QA 기록(41건, 조건·행동·기대·실제·판정): [docs/Day50_QA기록.pdf](docs/Day50_QA기록.pdf)
- 제출 기록 페이지(설계·실행·증거·한계): [docs/기록페이지.html](https://pangda-s.github.io/bamnungeum-web/docs/%EA%B8%B0%EB%A1%9D%ED%8E%98%EC%9D%B4%EC%A7%80.html)
- 51일차 배포 주소 점검 기록: [docs/Day51_배포점검기록.md](docs/Day51_배포점검기록.md)
- 49일차 수정·배포 기록: [docs/Day49_확인기록.md](docs/Day49_확인기록.md)
- 48일차 핵심 흐름 확인 기록: [docs/Day48_확인기록.md](docs/Day48_확인기록.md)
- 47일차 과제 정리: [docs/Day47_과제_밤눈금.pdf](docs/Day47_과제_밤눈금.pdf)

## 단계
| 일차 | 단계 | 바뀐 것 | 화면 |
|---|---|---|---|
| 42 | [v1.0-HTML첫화면](steps/day42-v1.0-HTML첫화면/) | CSS 없이 HTML 구조만 만든 첫 화면 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day42-v1.0-HTML%EC%B2%AB%ED%99%94%EB%A9%B4/) |
| 42 | [v1.0-첫구현-CSS](steps/day42-v1.0-첫구현-CSS/) | 피그마 화면을 HTML·CSS로 옮김(사진 배너, 향 카드, 바텀시트) | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day42-v1.0-%EC%B2%AB%EA%B5%AC%ED%98%84-CSS/) |
| 43 | [v1.0-CSS카드](steps/day43-v1.0-CSS카드/) | 향 카드 세 개에 flex 배치와 여백 적용 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day43-v1.0-CSS%EC%B9%B4%EB%93%9C/) |
| 43 | [v1.1-컴포넌트화](steps/day43-v1.1-컴포넌트화/) | 색 변수, 버튼·카드·눈금 컴포넌트화 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day43-v1.1-%EC%BB%B4%ED%8F%AC%EB%84%8C%ED%8A%B8%ED%99%94/) |
| 43 | [v1.2-승인안반영](steps/day43-v1.2-승인안반영/) | 승인한 스케치 순서의 다섯 구역, 600px 규칙 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day43-v1.2-%EC%8A%B9%EC%9D%B8%EC%95%88%EB%B0%98%EC%98%81/) |
| 43 | [v1.3-어제파일연결](steps/day43-v1.3-어제파일연결/) | 첫 구현 파일에 43일차 CSS를 이어 붙임 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day43-v1.3-%EC%96%B4%EC%A0%9C%ED%8C%8C%EC%9D%BC%EC%97%B0%EA%B2%B0/) |
| 43 | [v1.4-사진수정](steps/day43-v1.4-사진수정/) | 240px 축소 사진을 원본 크기로 교체(한 파일 버전) | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day43-v1.4-%EC%82%AC%EC%A7%84%EC%88%98%EC%A0%95/) |
| 44 | [v1.0-반응형](steps/day44-v1.0-반응형/) | 600px 이하 세로 카드, picture로 모바일 사진 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day44-v1.0-%EB%B0%98%EC%9D%91%ED%98%95/) |
| 44 | [v1.1-세로새컷](steps/day44-v1.1-세로새컷/) | 모바일용 4:5 세로 사진 시안(2안) | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day44-v1.1-%EC%84%B8%EB%A1%9C%EC%83%88%EC%BB%B7/) |
| 44 | [v1.2-화면별사진](steps/day44-v1.2-화면별사진/) | 폰·태블릿·PC 사진 세 장 시안(3안) | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day44-v1.2-%ED%99%94%EB%A9%B4%EB%B3%84%EC%82%AC%EC%A7%84/) |
| 44 | [v1.3-병형태유지](steps/day44-v1.3-병형태유지/) | 병 형태를 PC 사진과 맞춘 모바일 사진 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day44-v1.3-%EB%B3%91%ED%98%95%ED%83%9C%EC%9C%A0%EC%A7%80/) |
| 44 | [v1.4-촘촘점검](steps/day44-v1.4-촘촘점검/) | 폭 24구간 점검 후 잘림·점프 수정 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day44-v1.4-%EC%B4%98%EC%B4%98%EC%A0%90%EA%B2%80/) |
| 44 | [v1.5-브랜드입히기](steps/day44-v1.5-브랜드입히기/) | 로고·남색·구역 리듬·사진 적용 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day44-v1.5-%EB%B8%8C%EB%9E%9C%EB%93%9C%EC%9E%85%ED%9E%88%EA%B8%B0/) |
| 44 | [v2.0-알맹이](steps/day44-v2.0-알맹이/) | 눌러서 시작 눈금을 받고 일곱 밤을 기록(script.js) | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day44-v2.0-%EC%95%8C%EB%A7%B9%EC%9D%B4/) |
| 44 | [v2.1-기록페이지](steps/day44-v2.1-기록페이지/) | 밤 기록 화면 분리, 세 시점 눈금·메모 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day44-v2.1-%EA%B8%B0%EB%A1%9D%ED%8E%98%EC%9D%B4%EC%A7%80/) |
| 46 | [v1.0-캐러셀](steps/day46-v1.0-캐러셀/) | '맞추는 방법' 캐러셀과 반응형 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day46-v1.0-%EC%BA%90%EB%9F%AC%EC%85%80/) |
| 46 | [v1.1-타깃반영](steps/day46-v1.1-타깃반영/) | 타깃 문구 반영 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day46-v1.1-%ED%83%80%EA%B9%83%EB%B0%98%EC%98%81/) |
| 46 | [v1.2-히어로그라데이션](steps/day46-v1.2-히어로그라데이션/) | 첫 화면 그라데이션, 카드 전용 그림. v2.2는 화면 코드가 같아 따로 넣지 않음 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day46-v1.2-%ED%9E%88%EC%96%B4%EB%A1%9C%EA%B7%B8%EB%9D%BC%EB%8D%B0%EC%9D%B4%EC%85%98/) |
| 46 | [v2.3-자연사진-글줄이기](steps/day46-v2.3-자연사진-글줄이기/) | 카드 그림을 사진으로 교체, 글 줄이고 키움 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day46-v2.3-%EC%9E%90%EC%97%B0%EC%82%AC%EC%A7%84-%EA%B8%80%EC%A4%84%EC%9D%B4%EA%B8%B0/) |
| 47 | [v2.4-명세반영](steps/day47-v2.4-명세반영/) | 구현 명세 반영(점 버튼 44px, '향 고르러 가기') | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day47-v2.4-%EB%AA%85%EC%84%B8%EB%B0%98%EC%98%81/) |
| 48 | [v2.5-상태안내](steps/day48-v2.5-상태안내/) | 상태가 바뀔 때 알려 주기(눈금 바꿀 때 확인, 7밤 비움 안내, 저장 불가 안내) | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day48-v2.5-%EC%83%81%ED%83%9C%EC%95%88%EB%82%B4/) |
| 49 | [v2.6-브랜드적용](steps/day49-v2.6-브랜드적용/) | 브랜드 기준 적용(세 단계 표시, 빈 기록장 안내, 건너뛰기 링크, 결과 카드 사진) | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day49-v2.6-%EB%B8%8C%EB%9E%9C%EB%93%9C%EC%A0%81%EC%9A%A9/) |
| 49 | [v2.7-남색질문-디졸브](steps/day49-v2.7-남색질문-디졸브/) | 세 단계 표시 후속 수정, 남색 질문 구역, 디졸브 이동, 완료 후 첫 화면 버튼 | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day49-v2.7-%EB%82%A8%EC%83%89%EC%A7%88%EB%AC%B8-%EB%94%94%EC%A1%B8%EB%B8%8C/) |
| 50 | [v2.8-QA수정](steps/day50-v2.8-QA수정/) | QA 실패 4건 수정(긴 메모 줄바꿈, 메뉴 이동 뒤 초점, 랩 소개 문구) | [열기](https://pangda-s.github.io/bamnungeum-web/steps/day50-v2.8-QA%EC%88%98%EC%A0%95/) |

버전 표와 확인 기록은 [docs/기록.md](docs/기록.md)에 있습니다.

## 실제 동작과 예시의 구분
- 동작: 질문에 답해 시작 눈금 보기, 일곱 밤 기록 저장(이 브라우저에만 저장, 저장이 안 되면 안내), 기록이 지워지는 선택 전 확인, 캐러셀, 펼쳐 보기.
- 없음: 회원, 결제, 주문, 배송, 서버 저장, 뇌파 측정, 눈금을 바꿀 때 이전 기록 보관(바꾸면 지워짐), 키트 신청.
- 소개만 있음: 랩 구역('곧 문을 열어요').
- 예시: 서비스와 제품은 수업용 가안입니다. 후기 숫자는 다른 브랜드의 공개 후기 일부를 읽고 정리한 것입니다.
- 사진은 AI로 만든 이미지입니다.
- 글꼴은 Google Fonts를 불러옵니다.
