# Googleフォーム一覧

作成アカウント：minionsno.101@gmail.com ／ 作成スクリプト：`create_forms.gs`

| フォーム | 計画の節 | 回答用URL（配る） | 編集用URL（チーム内だけ） |
|---|---|---|---|
| 学生版 | §4.2 | https://docs.google.com/forms/d/e/1FAIpQLSdqQLN9Pu1p6Z7aiIecGUK-_RhC2Euq4I1QDfRQwZiz5AGjoA/viewform | https://docs.google.com/forms/d/1yVDUdoirGOIe7GMpcOBI-_lsrUkNoFiKIn1V7kczEeM/edit |
| 企業版 | §4.3 | https://docs.google.com/forms/d/e/1FAIpQLSeVinf0-z159hV2FZUP1ZosUoy4twPhe13Oc4MZAkGQKDlndg/viewform | https://docs.google.com/forms/d/1Jy_eCLdFzeX-48Pyb5wsnA3rSW-dwqsewJtw5dTElJQ/edit |
| 教員版 | §4.4 | https://docs.google.com/forms/d/e/1FAIpQLSfcvYjx0TMYJlgWBd4g0e88mw-kALxHTNZiKh_XPAYLI735-A/viewform | https://docs.google.com/forms/d/1uXcwzmvNRxkl_aSRuXNnMNgT3INaCs5qnld9wQylaWw/edit |

**未確定の値**：回答期限「2027年1月〇〇日」、責任者・問い合わせ先は（仮）。

**Apps Script**：minionsno.101 の「無題のプロジェクト」（中身は `create_forms.gs` と同じ、権限は承認済み）。`create_forms.gs` を直したら、ここに貼り直して `updateAllForms` を実行する（URLは変わらない）。

## 配る前にやること（この順で）

1. [ ] 依頼文（`request_letters.md`）の【】を埋め、上のフォームと一緒に先生に見せる。先生と相談する：質問の言い方、メール文面、大学名・授業名の表記、送る時期と回答期限（`theme_plan.md` 手順8）
2. [ ] 形（要素1〜8×ア〜エの4択、設問の数）を凍結し、各学科の例を決める（手順9）
3. [ ] （仮）の値を本番の値にする：`create_forms.gs` の `CONTACT`（代表者の大学メール）・`RESPONSIBLE`（責任者）・`DEADLINE`（回答期限）、必要なら `ELEMENTS`・`NEWBIE` を書き換え、Apps Script に貼り直して `updateAllForms` を実行する（URLは変わらない。編集画面で手で直したところは消えるので、手で直すのはこのあと）
4. [ ] ログのURLが上の表と同じか確かめる（ログの「状態」が未公開なら、編集画面で公開にする）
5. [ ] 3つの回答用URLを、ログインしていないシークレットウィンドウで開き、1件送信できるか確かめる（テスト回答はあとで削除）
6. [ ] 試し調査（パイロット）をして、直すところは**編集画面で手で**直す
7. [ ] 編集者にチームメンバーを追加する（編集用URL →「共有」）
8. [ ] 各フォームの「回答」タブ →「スプレッドシートにリンク」で集計用シートを作る

**配布後は `create_forms.gs` を実行しない**（設問が作り直され、回答が設問から切り離される）。直すときは編集画面で直す。
