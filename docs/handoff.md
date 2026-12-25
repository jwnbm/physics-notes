# 作業の引き継ぎと検証手順

文章の方針と章のひな形は [執筆ガイド](authoring.md)、環境構築と公開は [README](../README.md) を参照する。以下の記録は作業時点の情報であり、再開時には実ファイルと照合する。

## 再開時の確認

1. リポジトリのルートで次を実行し、直近のコミット、未追跡ファイル、ステージ済みと未ステージの差分を区別する。

   ~~~sh
   git status --short --untracked-files=all
   git log -3 --oneline
   git diff --stat
   git diff --cached --stat
   ~~~

2. [ホーム](../site/index.qmd) → [サイドバー](../site/_quarto.yml) → 対象の編の目次 → 前後の章と参照先、の順に読む。新分野なら [連続体力学の目次](../site/mechanics/continuum/index.qmd) と [弾性波の章](../site/mechanics/continuum/elastic-waves.qmd) が構成例になる。
3. 今回の依頼を一文で整理し、既存の説明、足りない導出、再利用できる図、必要な検算を特定する。過去の案や例を新しい依頼と取り違えない。作業中の変更は残し、無関係な差分をコミットに含めない。

## 分野別構成への移行　2026年12月25日

- 章の順序と所属は [目録](../catalog/)、生成手順は[執筆ガイド](authoring.md)を参照。力学全体は [分野の入口](../site/mechanics/index.qmd)、第Ⅰ編は [ニュートン力学](../site/mechanics/newtonian/index.qmd) にある。
- [旧URL対応表](../catalog/redirects.json) と [転送処理](../generators/redirects.py) で移動前のページと実験へのリンクを維持する。転送元と転送先が重複しないようにし、再移動時は最終URLへ直接向ける。
- 分野をまたぐ読み方は [テーマ一覧](../site/topics/index.qmd) に置く。未公開の編成案は [templates/fields](../templates/fields/) に置く。

## 移行前の記録　2026年12月25日

- 力学を12編132章に再編した。旧87章のURLは維持し、振動・波動、力学系と安定性、対称性と幾何学的力学、非滑らかな力学と拘束系、確率力学と統計力学への接続、力学の逆問題とデータ駆動科学に計45章を新設した。所属変更は[学習マップ](../site/mechanics/map.qmd)、順序は各編の目次と [章順テスト](../tests/website/test_chapter_navigation.py) を参照する。
- [七つの題材](../site/mechanics/themes.qmd)と[数理実験集](../site/mechanics/experiments.qmd)を追加した。新しい六実験は [mechanics-labs.js](../site/mechanics/labs/mechanics-labs.js) に置き、共通プレーヤーより先に読み込む。数式・初期条件と照合するテストは [mechanics-labs.test.cjs](../tests/mechanics/mechanics-labs.test.cjs) にある。
- 全371ページをレンダリングし、改訂中に変更した編と数学のページを再生成した。本文のローカル参照4,729件（節指定638件）を生成HTMLで照合した。Python 61件、Node.js 54件が成功した。Chrome の幅375pxで新設45章の数式544個、幅375pxと1280pxで学習案内と六実験の表示・操作を確認した。外部サイトの到達性と実機のタッチ操作は未確認。

## 以前の記録　2026年12月24日

- [物理数学](../site/math/index.qmd)を16分野185項目に拡充した。全項目に解答付きの練習問題がある。特殊関数12項目と波動・熱拡散の比較に操作実験を追加した。力学6編87章、運動の例19件、計算物理学13章の構成は維持した。
- 物理数学の目次で「操作実験」38項目と「図解」63項目を区別した。ベッセル関数は両方を含み、合計100項目に図か実験がある。追加した53枚の図は [math_figures.py](../generators/figures/math.py) で定義し、共通の描画処理は [figure_svg.py](../generators/figures/common.py) に置いた。再生成には従来どおり以下の手順で [build_figures.py](../build_figures.py) を実行する。
- 物理数学の全185項目に定義と、定理・命題・補題のいずれかを置き、各結果に証明を続けた。目次に読み方を、執筆ガイドに Quarto の書式を記載した。証明の範囲を限定した箇所では、一般の主張と区別して読む。
- 物理数学186ページの再ビルドと Python 55件、Node.js 39件のテストが成功した。定義と証明の配置は [test_math_navigation.py](../tests/mathematics/test_math_navigation.py) で確認する。
- 新分野の着手順は未決定。以前のメモにあった仮の章番号や例番号は予約されていない。新設時は現行の目次とリンクを基準にする。

コミットや引き継ぎの際はこの節を短く更新する。完了した履歴の詳細は Git に残す。

## どこを編集するか

| 変更 | 主な編集先と注意点 |
|---|---|
| 新しい分野・編 | 目録と原稿、ナビゲーションのひな形を更新し、目次を生成する。ホームと README の導線・件数を確認する |
| 目次と章末 | 目次では `.book-start` に読み始める場所、`.chapter-list` に章名と問いを並べる。章末は `.reading-links` で編の目次と前後へつなぐ。章の追加時には隣の章のリンクも更新する |
| 章の分割・移動 | 旧URL、手動の節ID・式ID、本文中の章番号、実験への直リンクを検索する。新しい内部リンクは直接移動先へ向け、外部からの旧リンクには必要に応じて転送を残す。[運動量の章](../site/mechanics/newtonian/momentum.qmd) の末尾が例 |
| 数学・計算法 | [物理数学](../site/math/index.qmd) と [計算物理学](../site/computational/index.qmd) の該当分類に置き、物理の利用箇所との間を相互にリンクする |
| 表示と図 | 共通の色、余白、狭い画面の表示は [style.css](../site/assets/css/style.css)。生成する図の変更は [build_figures.py](../build_figures.py) から追う |
| 本文内の操作実験 | [共通の操作部](../site/assets/js/analytical-labs.js) と [実験の定義例](../site/mechanics/labs/dynamics-labs.js) を確認する。章の `data-analytical` と実験名を合わせ、定義スクリプトを共通の操作部より先に読み込む。新しい配布ファイルは Quarto の resources も確認する |
| 単体HTMLの実験 | `models/mechanics/` の計算と `templates/mechanics/` の表示を編集し、[build_lab.py](../build_lab.py) で再生成する。埋め込みと単体表示で同じ結果になることを確かめる |
| テストと文献 | [章間リンクと文献の検査](../tests/website/test_chapter_navigation.py)、[実験の検算例](../tests/mechanics/dynamics-labs.test.cjs) を参照する。現在の章数や研究案内の検査は力学向けなので、新分野の構成に応じて対象を拡張する |

配布先は `site/_site/`。生成されたページへの直接編集は次のビルドで消える。原稿、モデル、テンプレート、生成スクリプトのいずれかを修正する。作業記録やローカル環境の情報は配布物に入れない。

## 変更後に何を確認するか

ルートで Python 仮想環境を有効化して実行する。Node.js のテストには `node --test` が使える環境を用いる。生成元を変更したときは、レンダリング前に対応する生成コマンドを実行する。

~~~sh
python -m unittest discover -s tests -v
python build_navigation.py --check
node --test tests/*/*.test.cjs
python build_lab.py
python build_figures.py
quarto render site
python generators/check_output.py
git diff --check
git status --short
~~~

- **プレビューと一括ビルド**　同じ原稿を同時に変換すると、一時 HTML の移動で競合する場合がある。プレビューを続けたまま一括検証するときは別の作業ディレクトリに site、generators、catalog を同じ配置で用意する。生成済みの _site、.quarto、site_libs はコピーから除く。
- **文章・導出**　冒頭の問いに答えているか、記号は初出で定義したか、仮定と適用限界が分かるか、演習の答えを独立に検算できるかを確認する。
- **サイト**　`quarto preview site` でホーム、編の目次、サイドバー、検索、前後の章、式と図の参照、文献への往復を確認する。配布先のサブパスを考慮して相対リンクを使う。MathJax の読み込み後に未変換の式や横幅のはみ出しを調べる。
- **実験**　初期値、最小値、最大値、理論上の境界の前後で試す。再生、停止、リセット、時刻変更、グラフとの同期を確認する。画面幅320〜360px、タブレット、デスクトップが確認の目安。単体HTMLと本文ではオフラインで利用できる範囲が異なる。
- **再現性**　検証したコマンドと結果、未検証の範囲、近似・制約を記録する。ローカルの `.cache/` にしかない補助スクリプトには依存しない。プレビューと全体ビルドが競合する場合は同時実行を避ける。
- **公開**　[Pages ワークフロー](../.github/workflows/pages.yml) は手動実行。ローカルでの編集・コミット・公開は別の操作として扱う。

## 次のセッションに渡すメモのひな形

~~~markdown
### 引き継ぎ　YYYY-MM-DD

- 目的と対象読者
- 決定事項と理由（採用済み／提案段階）
- 変更した原稿・図・テストと関連リンク
- 最終コミットと未コミットの変更
- 実行した検証と結果、未確認事項
- 次に取り組む問い、最初に開くファイル
~~~
