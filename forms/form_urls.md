# Googleフォーム一覧

作成アカウント：minionsno.101@gmail.com ／ 作成スクリプト：`create_forms.gs`

| フォーム | 計画の節 | 回答用URL（配る） | 編集用URL（チーム内だけ） |
|---|---|---|---|
| 学生版 | §4.2 | https://docs.google.com/forms/d/e/1FAIpQLSdqQLN9Pu1p6Z7aiIecGUK-_RhC2Euq4I1QDfRQwZiz5AGjoA/viewform | https://docs.google.com/forms/d/1yVDUdoirGOIe7GMpcOBI-_lsrUkNoFiKIn1V7kczEeM/edit |
| 企業版 | §4.3 | https://docs.google.com/forms/d/e/1FAIpQLSeVinf0-z159hV2FZUP1ZosUoy4twPhe13Oc4MZAkGQKDlndg/viewform | https://docs.google.com/forms/d/1Jy_eCLdFzeX-48Pyb5wsnA3rSW-dwqsewJtw5dTElJQ/edit |
| 教員版 | §4.4 | https://docs.google.com/forms/d/e/1FAIpQLSfcvYjx0TMYJlgWBd4g0e88mw-kALxHTNZiKh_XPAYLI735-A/viewform | https://docs.google.com/forms/d/1uXcwzmvNRxkl_aSRuXNnMNgT3INaCs5qnld9wQylaWw/edit |

※「AIの使い方 1分アンケート」も作ったが使わない（ドライブから削除してよい）。

**注意**：上のURLのフォームは古い版（学生本人の考え・先生の予想・志望業界・依頼経路の設問がない）。`create_forms.gs` は修正済みで、要素を凍結したあとに1回だけ再実行して作り直す（`theme_plan.md` 手順9）。作り直したら上のURLを書き換え、古いフォームはドライブから削除する。

## 配る前にやること（この順で）

1. [ ] 先生と相談する：質問の言い方、メール文面、大学名・授業名の表記、送る時期と回答期限（`theme_plan.md` 手順8）
2. [ ] 形（要素1〜8×ア・イ・ウ、設問の数）を凍結し、各学科の例を決める（手順9）
3. [ ] `create_forms.gs` の `ELEMENTS`・`CONTACT`（代表者の大学メール）・`DEADLINE`（回答期限）・`NEWBIE`（新人の範囲）を書き換え、`createAllForms` を**1回だけ**実行する（ログの「状態」が未公開なら、編集画面で公開にする）
4. [ ] ログのURLを上の表に書き写し、古いフォームを削除する
5. [ ] 3つの回答用URLを、ログインしていないシークレットウィンドウで開き、1件送信できるか確かめる（テスト回答はあとで削除）
6. [ ] 試し調査（パイロット）をして、直すところは**編集画面で手で**直す
7. [ ] 編集者にチームメンバーを追加する（編集用URL →「共有」）
8. [ ] 各フォームの「回答」タブ →「スプレッドシートにリンク」で集計用シートを作る

**配布後は `create_forms.gs` を再実行しない**（新しいフォームができてURLが変わり、配ったURLと回答が分かれる）。直すときは編集画面で直す。
