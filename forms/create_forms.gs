/**
 * SD PBL(3) アンケート用 Googleフォーム作成スクリプト
 *
 * 使い方：
 *   1. https://script.google.com で「新しいプロジェクト」を作る
 *   2. このファイルの中身をすべて貼り付けて保存
 *   3. 下の CONTACT（問い合わせ先）・RESPONSIBLE（責任者）・DEADLINE（回答期限）・NEWBIE（新人の範囲）を確かめて書き換える（CONTACT・RESPONSIBLE・DEADLINE が【】のままだと止まる）
 *   4. 関数を選んで「実行」→ 権限を承認
 *      - updateAllForms：今ある3つのフォーム（FORM_IDS）の中身を差し替える。URLは変わらない（ふだんはこちら）
 *      - createAllForms：新しいフォームを3つ作る（URLが変わる。今のフォームを使えなくなったときだけ）
 *   5. 実行ログに各フォームの「回答用URL」と「編集用URL」が出る → forms/form_urls.md と照らし合わせる
 *
 * 作られるフォーム（theme_plan.md の節に対応）：
 *   - 学生版（§4.2）
 *   - 企業版（§4.3）
 *   - 教員版（§4.4）
 *
 * 注意：updateAllForms は設問をすべて消して作り直すので、編集画面で手で入れた変更は消える。
 * createAllForms は実行するたびに新しいフォームが3つでき、URLが変わる。
 * 【配布後はどちらも実行しない】（設問を消すと回答が設問から切り離される）。配布後はフォームの編集画面で直す。
 */

// ---- 共通の部品（全フォームで同じ文言にする）----

// 送付前に必ず書き換える
// （仮）の値は先生に見せるための仮入れ。決まったら編集画面か、配布前ならこの値を直して updateAllForms で差し替える
const CONTACT = '（仮）代表者の大学メールアドレス（決まり次第記入）';
// 責任者（依頼文と同じ書き方にする。forms/request_letters.md）
const RESPONSIBLE = '（仮）SD PBL(3) L班 代表（決まり次第記入）／担当教員 中村正人';
const DEADLINE = '2027年1月〇〇日';
// 企業・学生に聞く「新人」の範囲（theme_plan.md §6-10 で1年目に絞るなら '入社1年目' に変える）
const NEWBIE = '入社1〜3年目';

// §4.1 仕事の要素（要素1〜8）
const ELEMENTS = [
  '1. 調べる（必要な情報や先行事例を集める）',
  '2. 整理・分析する（集めた情報やデータをまとめ、読み取る）',
  '3. 作る（文章・資料・図面・コード・デザインなどの成果物を作る）',
  '4. 確かめる（作ったものの正しさや質をチェックし、直す）',
  '5. 決める（何をやるか、どう進めるかを判断する：課題設定・計画・方針）',
  '6. 考え出す（新しいアイデアや解決策を出す）',
  '7. 伝える（人に説明する、報告する、文章で伝える）',
  '8. 人と進める（調整・交渉・チームでの協働）',
];

// §4.1 共通の選択肢（4択。表の列は短く、正確な文言は説明文に書く）
// 「どちらともいえない」は置かない。イとウを合わせると、もとの3択の「使ってよいが自分でもできる必要」に戻せる
const ABC_COLUMNS = ['ア 任せてよい', 'イ 確かめて直せればよい', 'ウ 自分でもできる必要', 'エ 自分の力でやるべき'];
const ABC_HELP_BC =
  'イ：AIを中心に使ってよいが、AIの結果が正しいかを自分で確かめ、直せる必要がある\n' +
  'ウ：AIは補助に使ってよいが、AIなしでも一通り自分でできる必要がある\n' +
  'エ：AIを使わず、自分の力でやるべき';
const ABC_HELP =
  'ア：AIに任せてよい（自分の力でできなくてもよい）\n' + ABC_HELP_BC;
const ABC_HELP_TEACHER =
  'ア：AIに任せてよい（卒業時点でAIなしでできなくてもよい）\n' + ABC_HELP_BC;

// 5段階（学生版Q7・Q8と §3.3 効果測定で同じものを使う）
const AGREE5 = ['とてもあてはまる', 'ややあてはまる', 'どちらともいえない', 'あまりあてはまらない', 'まったくあてはまらない'];
const Q_MAYOI = '勉強や将来の仕事で、どこまでAIに頼ってよいのか迷うことがある';
const Q_FUAN = 'AIの進歩を見て、自分は将来の仕事で必要とされなくなるのではと感じることがある';

// AIの利用頻度（学生）
const FREQ = ['ほぼ毎日', '週に数回', '月に数回', 'ほとんど使わない', '使ったことがない'];
// 仕事でのAI利用（学生Q9と企業Q3で同じ物差し）
const WORK_AI = ['ほぼ使わない', '一部の業務で使う', '半分くらいの業務で使う', 'ほとんどの業務で使う'];

const FACULTIES = [
  '理工学部', '建築都市デザイン学部', '情報工学部', '環境学部',
  'メディア情報学部', 'デザイン・データ科学部', '都市生活学部', '人間科学部',
];
const GRADES = ['1年', '2年', '3年', '4年', '大学院生'];
// 業界（学生の志望業界と企業の業界で同じ選択肢にする）
const INDUSTRIES = ['製造（電機・電子・精密）', '製造（機械・自動車）', '製造（素材・化学・医薬）', '建設・不動産', '情報通信・IT', '電力・ガス・鉄道・運輸', '金融・保険', '商社・小売', 'サービス', '医療・福祉・教育'];

// 今あるフォーム（forms/form_urls.md の編集用URLのID）
const FORM_IDS = {
  student: '1yVDUdoirGOIe7GMpcOBI-_lsrUkNoFiKIn1V7kczEeM',
  company: '1Jy_eCLdFzeX-48Pyb5wsnA3rSW-dwqsewJtw5dTElJQ',
  teacher: '1uXcwzmvNRxkl_aSRuXNnMNgT3INaCs5qnld9wQylaWw',
};

// ---- 実行する関数 ----

// 今ある3つのフォームの中身を差し替える（URLは変わらない）
function updateAllForms() {
  checkSettings_();
  createStudentForm(FORM_IDS.student);
  createCompanyForm(FORM_IDS.company);
  createTeacherForm(FORM_IDS.teacher);
}

// 3つまとめて作る（各関数がURLをログに出す）
function createAllForms() {
  checkSettings_();
  createStudentForm();
  createCompanyForm();
  createTeacherForm();
}

// §4.2 学生版
function createStudentForm(id) {
  const form = baseForm_(id,
    '【SD PBL(3)】「AIに任せてよい部分」と「自分の力で担うべき部分」に関するアンケート（学生向け）',
    '東京都市大学の授業「SD PBL(3)」の課題として、学部・学科混成のチームで行っているアンケートです。\n' +
    '仕事の中で「AIに任せてよい部分」と「自分の力で担うべき部分」の境目について、学生・大学の先生・企業に同じ8つの要素を聞いて、考え方の違いを比べます。\n' +
    'AIをあまり使っていない人も、そのまま答えてください。\n\n' +
    '・所要時間：8分程度\n' +
    '・回答期限：' + DEADLINE + '\n' +
    '・匿名です（名前やメールアドレスは集めません）。\n' +
    '・結果は授業の課題にのみ使い、集計した形でだけ発表します（最終発表会には学外の人も参加する予定です）。\n' +
    '・責任者：' + RESPONSIBLE + '\n' +
    '・お問い合わせ：' + CONTACT
  );

  section_(form, 'あなたについて', null, true);
  form.addMultipleChoiceItem().setTitle('学部').setChoiceValues(FACULTIES).showOtherOption(true).setRequired(true);
  form.addTextItem().setTitle('学科').setHelpText('例：情報科学科').setRequired(true);
  form.addMultipleChoiceItem().setTitle('学年').setChoiceValues(GRADES).setRequired(true);
  form.addMultipleChoiceItem().setTitle('志望する業界（いちばん近いもの）')
    .setChoiceValues(INDUSTRIES.concat(['まだ決めていない'])).showOtherOption(true).setRequired(true);

  section_(form, 'AIの使い方', '生成AI（ChatGPT、Gemini、Copilot、Claude など）について答えてください。');
  form.addMultipleChoiceItem().setTitle('生成AIをどのくらい使いますか').setChoiceValues(FREQ).setRequired(true);
  form.addCheckboxItem().setTitle('主に何に使っていますか（あてはまるものすべて）')
    .setChoiceValues(['調べもの', '授業の内容の質問・解説', 'レポート・文章の作成や手直し', 'プログラミング', '翻訳・語学', 'アイデア出し', '就活（ES・面接対策など）'])
    .showOtherOption(true);

  section_(form, 'あなた自身の考え【新人の仕事として】',
    NEWBIE + 'の新人の仕事として、次の8つの要素はア〜エのどれにあたると、あなた自身は思いますか。\n\n' + ABC_HELP);
  form.addGridItem().setTitle('あなた自身の考え（新人の仕事として）').setHelpText(ABC_HELP)
    .setRows(ELEMENTS).setColumns(ABC_COLUMNS).setRequired(true);

  section_(form, '企業の考えの予想【新人の仕事として】',
    '同じ場面（' + NEWBIE + 'の新人の仕事として）で、企業は次の8つの要素をア〜エのどれだと考えていると思いますか。\n' +
    '（あなた自身の考えではなく、「企業はこう考えていそうだ」という予想を答えてください）\n\n' + ABC_HELP);
  form.addGridItem().setTitle('企業はどれだと考えていると思うか（新人の仕事として）').setHelpText(ABC_HELP)
    .setRows(ELEMENTS).setColumns(ABC_COLUMNS).setRequired(true);

  section_(form, 'あなたの学科の先生の考えの予想【卒業するまでに】',
    '今度は場面が変わります。学生が【卒業するまでに】、あなたの学科の先生は次の8つの要素をア〜エのどれだと考えていると思いますか。\n' +
    '（あなた自身の考えではなく、「先生はこう考えていそうだ」という予想を答えてください）\n\n' + ABC_HELP_TEACHER);
  form.addGridItem().setTitle('あなたの学科の先生はどれだと考えていると思うか（卒業までに）').setHelpText(ABC_HELP_TEACHER)
    .setRows(ELEMENTS).setColumns(ABC_COLUMNS).setRequired(true);

  section_(form, '今の自分の力', '次の8つの要素について、今のあなたはAIなしでどのくらいできますか。');
  form.addGridItem().setTitle('今の自分は、AIなしでできるか')
    .setRows(ELEMENTS).setColumns(['できる', '少しできる', 'できない']).setRequired(true);

  section_(form, '気持ちと見通し', null);
  form.addMultipleChoiceItem().setTitle(Q_FUAN).setChoiceValues(AGREE5).setRequired(true);
  form.addMultipleChoiceItem().setTitle(Q_MAYOI).setChoiceValues(AGREE5).setRequired(true);
  form.addMultipleChoiceItem().setTitle('入社後の仕事で、AIをどのくらい使うと思いますか').setChoiceValues(WORK_AI).setRequired(true);

  form.setConfirmationMessage('ご回答ありがとうございました。');
  return log_(info_(form));
}

// §4.3 企業版
function createCompanyForm(id) {
  const form = baseForm_(id,
    '【東京都市大学 SD PBL(3)】新人の仕事における「AIに任せてよい部分」と「自分の力で担うべき部分」に関するアンケート（企業の方向け）',
    '東京都市大学の授業「SD PBL(3)」で、学部・学科混成の学生チームが「仕事の中で、AIに任せてよい部分と自分の力で担うべき部分の境目」を調べています。\n' +
    '同じ質問を大学生・大学教員・企業の皆さまに伺い、考え方の違いを比べることを目的としています。\n\n' +
    '・所要時間：5分程度\n' +
    '・回答期限：' + DEADLINE + '\n' +
    '・ご回答は授業の課題（発表・レポート）にのみ使用します。最終発表会には学外の方も参加される予定です。\n' +
    '・発表では集計した結果を示し、自由記述はお勤め先やご回答者が特定されない形で引用することがあります。会社の公式見解ではなく、ご回答者個人のお考えとして扱います。\n' +
    '・会社宛てのメールでご依頼した場合は、企業名を出してよいかを最後の設問でお選びいただけます。知り合いの学生を通じてご回答いただいた場合は、企業名は出さず、業界とお立場のみで示します。\n' +
    '・責任者：' + RESPONSIBLE + '\n' +
    '・お問い合わせ：' + CONTACT + '\n\n' +
    'お忙しいところ恐れ入りますが、ご協力をお願いいたします。'
  );

  section_(form, 'お勤め先・ご回答者について', null, true);
  form.addMultipleChoiceItem().setTitle('業界')
    .setChoiceValues(INDUSTRIES)
    .showOtherOption(true).setRequired(true);
  form.addMultipleChoiceItem().setTitle('従業員数')
    .setChoiceValues(['100人未満', '100〜999人', '1,000〜4,999人', '5,000人以上']).setRequired(true);
  form.addMultipleChoiceItem().setTitle('ご回答者のお立場')
    .setChoiceValues(['人事・採用担当', '現場（新人の上司・先輩・指導役）', '経営層']).showOtherOption(true).setRequired(true);
  form.addTextItem().setTitle('想定される新人の職種').setHelpText('例：開発エンジニア、設計、営業、研究開発 など').setRequired(true);

  section_(form, '新人の仕事とAIの役割分担',
    NEWBIE + 'の新人の仕事として、次の8つの要素はア〜エのどれにあたるとお考えですか。\n\n' + ABC_HELP);
  form.addGridItem().setTitle('新人の仕事として、ア〜エのどれにあたるか').setHelpText(ABC_HELP)
    .setRows(ELEMENTS).setColumns(ABC_COLUMNS).setRequired(true);

  section_(form, '現在の業務でのAI利用', null);
  form.addMultipleChoiceItem().setTitle('お勤め先の' + NEWBIE + 'の新人は、現在の業務でAIをどのくらい使っていますか').setChoiceValues(WORK_AI).setRequired(true);
  form.addParagraphTextItem().setTitle('実際に、仕事のどの部分をAIに任せていますか（具体例）')
    .setHelpText('例：議事録の下書き、コードの雛形の作成、資料の要約 など');
  form.addMultipleChoiceItem().setTitle('新卒社員のAIの使い方について、期待とのずれを感じたことはありますか')
    .setChoiceValues(['ある', 'ない', 'わからない']).setRequired(true);
  form.addParagraphTextItem().setTitle('「ある」の場合、どのようなずれでしたか（任せすぎ・任せなさすぎなど）');

  // 経路で分岐：メール経路だけ企業名の扱いを聞き、知り合い経路はここで送信
  section_(form, 'このアンケートの受け取り方', null);
  const route = form.addMultipleChoiceItem().setTitle('このアンケートを、どのように受け取りましたか').setRequired(true);
  const pageCompany = section_(form, '回答の公開範囲', null);
  form.addMultipleChoiceItem().setTitle('発表で、ご回答をどのように示してよいですか')
    .setHelpText('最終発表会には学外の方も参加される予定です。')
    .setChoiceValues(['企業名を出してよい', '業界名のみにしてほしい']).setRequired(true);
  form.addTextItem().setTitle('企業名（任意）').setHelpText('どの企業からご回答いただいたかの確認にのみ使います。公開は上の設問のご希望に従います。');
  route.setChoices([
    route.createChoice('東京都市大学の学生から、会社宛てのメールで', pageCompany),
    route.createChoice('知り合いの学生から、個人的に（企業名は出さず、業界とお立場のみで示します）', FormApp.PageNavigationType.SUBMIT),
  ]);

  form.setConfirmationMessage('ご回答ありがとうございました。結果は授業の発表で、ご希望の範囲で使わせていただきます。');
  return log_(info_(form));
}

// §4.4 教員版
function createTeacherForm(id) {
  const form = baseForm_(id,
    '【SD PBL(3)】卒業までの「AIに任せてよい部分」と「自分の力で担うべき部分」に関するアンケート（教員向け）',
    '授業「SD PBL(3)」で、学部・学科混成の学生チームが「仕事の中で、AIに任せてよい部分と自分の力で担うべき部分の境目」を調べています。\n' +
    '学生・大学の先生・企業に同じ形の質問をして、考え方の違いを比べます。先生方には、場面を「学生が卒業するまでに」としてお答えいただきます。\n\n' +
    '・所要時間：5分程度\n' +
    '・回答期限：' + DEADLINE + '\n' +
    '・ご回答は授業の課題（発表・レポート）にのみ使用します。最終発表会には学外の方も参加される予定です。\n' +
    '・お名前は伺わず、発表でも出しません。職位も発表では出しません。自由記述は先生が特定されない形で引用することがあります。\n' +
    '・学科名を出してよいかは、最後の設問でお選びいただけます。\n' +
    '・責任者：' + RESPONSIBLE + '\n' +
    '・お問い合わせ：' + CONTACT
  );

  section_(form, '先生について', null, true);
  form.addTextItem().setTitle('所属学科').setRequired(true);
  form.addMultipleChoiceItem().setTitle('職位').setChoiceValues(['教授', '准教授', '講師', '助教']).showOtherOption(true).setRequired(true);
  form.addCheckboxItem().setTitle('担当している授業の種類（あてはまるものすべて）')
    .setChoiceValues(['講義', '演習・実験', '研究室（卒業研究など）']).setRequired(true);

  section_(form, '卒業までに身につける力とAIの役割分担',
    '学生が卒業するまでに、次の8つの要素はア〜エのどれにあたるとお考えですか。\n\n' + ABC_HELP_TEACHER);
  form.addGridItem().setTitle('卒業までに、ア〜エのどれにあたるか').setHelpText(ABC_HELP_TEACHER)
    .setRows(ELEMENTS).setColumns(ABC_COLUMNS).setRequired(true);

  section_(form, '授業・研究室でのAIの扱い', null);
  form.addMultipleChoiceItem().setTitle('担当の授業・研究室で、学生のAI利用をどのように扱っていますか')
    .setChoiceValues(['原則禁止', '一部許可', '原則自由', '特に決めていない']).setRequired(true);
  form.addParagraphTextItem().setTitle('学生のAIの使い方で、気になることはありますか')
    .setHelpText('任せすぎ・任せなさすぎの具体例など、自由にお書きください。');

  section_(form, '回答の公開範囲', null);
  form.addMultipleChoiceItem().setTitle('発表で、学科名を出してよいですか')
    .setHelpText('最終発表会には学外の方も参加される予定です。ご回答が少ない学科では、学科名から先生が推測される場合があります。')
    .setChoiceValues(['学科名を出してよい', '学科名は出さないでほしい']).setRequired(true);

  form.setConfirmationMessage('ご協力ありがとうございました。');
  return log_(info_(form));
}

// ---- 補助 ----

// id があればそのフォームの設問をすべて消して使う（URLは変わらない）。なければ新しく作る
function baseForm_(id, title, description) {
  let form;
  if (id) {
    form = FormApp.openById(id);
    Logger.log('差し替え前の回答数（' + title + '）：' + form.getResponses().length);
    form.getItems().forEach(function (item) { form.deleteItem(item); });
    form.setTitle(title);
    try { DriveApp.getFileById(id).setName(title); } catch (e) {}
  } else {
    form = FormApp.create(title);
  }
  form.setDescription(description);
  form.setProgressBar(true);
  form.setAllowResponseEdits(false);
  // 大学のアカウントで作ると「学内の人だけ回答可」になることがあるので外す（企業の方が答えられるように）。
  // 作ったあと、回答用URLをログインしていないシークレットウィンドウで開き、1件送信できるか確かめる（form_urls.md）。
  // Forms の仕様変更で、新しいフォームが「未公開」で作られることがあるので、公開にしておく
  try { form.setPublished(true); } catch (e) {}
  try { form.setRequireLogin(false); } catch (e) {}
  try { form.setCollectEmail(false); } catch (e) {}
  try { form.setLimitOneResponsePerUser(false); } catch (e) {}
  return form;
}

// 最初の節は改ページせず、見出しだけ置く
function section_(form, title, help, first) {
  const item = first ? form.addSectionHeaderItem() : form.addPageBreakItem();
  item.setTitle(title);
  if (help) item.setHelpText(help);
  return item;
}

function info_(form) {
  let published = '不明';
  try { published = form.isPublished() ? '公開' : '未公開（編集画面で「公開」を押す）'; } catch (e) {}
  return { title: form.getTitle(), publishedUrl: form.getPublishedUrl(), editUrl: form.getEditUrl(), published: published };
}

// CONTACT・DEADLINE を書き換え忘れたまま作らないようにする
function checkSettings_() {
  if (CONTACT.indexOf('【') === 0) throw new Error('CONTACT（問い合わせ先）を書き換えてから実行してください');
  if (DEADLINE.indexOf('【') === 0) throw new Error('DEADLINE（回答期限）を書き換えてから実行してください');
  if (RESPONSIBLE.indexOf('【') === 0) throw new Error('RESPONSIBLE（責任者）を書き換えてから実行してください');
}

function log_(r) {
  Logger.log('■ ' + r.title + '\n  状態：' + r.published + '\n  回答用：' + r.publishedUrl + '\n  編集用：' + r.editUrl);
  return r;
}
