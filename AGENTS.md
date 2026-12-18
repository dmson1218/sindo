# Project Guidelines

## Development Rules

- 기존 UI/UX 및 비즈니스 요구사항을 유지한다.
- TypeScript 타입 안정성을 보장하고 불필요한 any를 사용하지 않는다.
- AI 응답은 런타임 스키마 검증을 거친다.
- 비즈니스 로직과 UI 로직을 분리한다.
- 새로운 라이브러리 도입 시 필요성을 설명한다.

## Security

- API Key를 하드코딩하지 않는다.
- 고객 개인정보를 로그에 출력하지 않는다.
- 테스트에서는 가상 고객 데이터만 사용한다.

## Testing

- 비즈니스 로직 변경 시 테스트를 추가한다.
- 작업 완료 전 lint, typecheck, test를 실행한다.

## Git

- main 브랜치를 직접 수정하지 않는다.
- 작업 단위로 feature, fix, refactor, test 브랜치를 생성한다.
- 변경 사항과 테스트 결과를 설명한다.
- 승인 없이 운영 환경에 배포하지 않는다.
