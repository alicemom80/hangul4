// 자음편·모음편 묶음 앱이면 그 묶음 정보(GROUP), 한 권짜리 앱이면 null.
// '@권자료' 가 묶음 선택 파일(data/group-*.js)일 때만 GROUP 이 있다.
import * as DATA from '@권자료';

export const GROUP = DATA.GROUP ?? null;
