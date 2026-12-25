# 物理ノート

[公開サイトで物理ノートを読む](https://jwnbm.github.io/physics-notes/)

教材を追加・改訂する方は [執筆ガイド](docs/authoring.md) と [作業の引き継ぎ・検証手順](docs/handoff.md) を参照してください。

物理の基本法則から具体的な現象を導く日本語の講義ノートです。力学は基礎力学、力学の数学的構造、個別の物理系、力学の発展に分かれ、全12編132章です。[学習マップ](site/mechanics/map.qmd)で前提を調べ、[七つの題材](site/mechanics/themes.qmd)から同じ現象を異なる理論で読み比べられます。

[19件の運動の例](site/mechanics/examples/index.qmd)と[数理実験集](site/mechanics/experiments.qmd)では式の予測を確認できます。[物理数学](site/math/index.qmd)は16分野185項目、[計算物理学](site/computational/index.qmd)は全13章です。

[振り子と不変トーラス](site/mechanics/integrable/pendula.qmd)では、位相円筒やトーラス上の軌跡で振り子の運動を追います。[対称性と保存則](site/mechanics/analytical/noether.qmd)では、回転するポテンシャルを例にネーターの定理を確かめます。

## 教材の構成

[ホーム](site/index.qmd)から[学習マップ](site/map.qmd)、[分野横断テーマ](site/topics/index.qmd)、[数理実験室](site/experiments/index.qmd)を選べます。力学は[分野の入口](site/mechanics/index.qmd)から各編へ進みます。共通の[用語集](site/glossary/index.qmd)、[研究案内](site/research/index.qmd)、[文献案内](site/references/index.qmd)もあります。

原稿は `site/分野/編/章.qmd`、図と実験は各分野の figures と labs、共通の表示処理は site/assets にあります。電磁気学と量子力学の編成案は [執筆用のひな形](templates/fields/) に置いています。

## 初回起動

[Python 3.12](https://www.python.org/downloads/) と [Quarto CLI](https://quarto.org/docs/get-started/) を用意し、ターミナルで `python --version` と `quarto --version` を確認します。Quarto は 1.8.27 で確認しています。Python は標準ライブラリだけを使います。

リポジトリのルートで `python -m venv .venv` を実行して、プロジェクト内に仮想環境を作成します。Windows PowerShell では `.\.venv\Scripts\Activate.ps1`、macOS や Linux の Bash では `source .venv/bin/activate` で有効化します。

仮想環境を有効化した状態で次のコマンドを実行します。

~~~sh
python -m unittest discover -s tests -v
python build_lab.py
python build_figures.py
quarto render site
quarto preview site
~~~

端末に表示されるローカル URL を開き、トップページまたはサイドバーの「力学」から記事に移動します。プレビューの終了は Ctrl+C です。

Python を [uv](https://docs.astral.sh/uv/) で管理する場合は、`uv python install 3.12` と `uv venv --python 3.12 .venv` で同じ場所に仮想環境を作成できます。Quarto をポータブル ZIP で用意した場合は、`quarto` の代わりに展開先の `bin/quarto`（Windows では `bin/quarto.exe`）を指定できます。

Windows の検証環境ではツールを作業フォルダー内の `.cache/` に配置し、PowerShell で次のように実行しました。通常のインストールで上のコマンドが使える環境ではこの設定は不要です。

~~~powershell
$env:LOCALAPPDATA = Join-Path $PWD '.cache\quarto-local'
$env:APPDATA = Join-Path $PWD '.cache\quarto-roaming'
& '.venv\Scripts\python.exe' -m unittest discover -s tests -v
& '.venv\Scripts\python.exe' build_lab.py
& '.venv\Scripts\python.exe' build_figures.py
& '.cache\quarto\bin\quarto.exe' render site
& '.cache\quarto\bin\quarto.exe' preview site --no-browser --host 127.0.0.1 --port 4310
~~~

## 実験の操作とオフライン利用

本文の等速円運動、仕事と力の向き、割線と接線、力積と運動量、力のモーメント、回転するおもりの図は、再生ボタンとスライダーで操作できます。スライダーを選んで矢印キーを押すと、角度や時間間隔を少しずつ変えられます。

第8章の円板の衝突では、接触角と反発係数を変え、「直前」「直後」で運動量の矢印と成分表を比較できます。計算は `models/mechanics/collision.py`、表示は `templates/mechanics/collision.html.in` にあります。

再生または時刻のスライダーで、物体の位置と時間グラフが連動します。第5章のエネルギー図と運動の例1〜6では「数値を表示」で各時刻の値を確認できます。例7では各グラフの下に数値を常時表示します。

棒の左側は運動エネルギー、右側は位置エネルギーです。空気抵抗を受ける落下では、重力の仕事を運動エネルギーと抵抗による損失に分け、二つの抵抗モデルを同じ縮尺で表示します。棒の縮尺は再生中は一定で、条件を変更すると表示期間中の最大値に合わせて変わります。

- 自由落下では上向きを正とします。空気抵抗の実験では下向きを正とし、質量を変えて比例抵抗と二乗抵抗を比べます。
- 放物運動では初速と投射角を選び、水平成分と鉛直成分を比べます。落下運動と放物運動の軌道上の点は0.2秒ごとの位置です。
- 単振動ではばね定数、減衰振動では抵抗係数、強制振動では駆動角振動数を選びます。変位は平衡位置を原点とし、右向きが正です。
- 例7では2物体の質量、ばね定数、初期伸び、重心速度を選べます。地上と重心系を切り替えて、同じ瞬間の運動量、位置、エネルギーを比較できます。
- 例8では同じ斜面を下る滑走体、球、円板、輪の到着時刻とエネルギーの配分を比較します。拡大図では各物体の速度と力の矢印を切り替えられます。
- 例9では離心率を変え、近点と遠点から等しい時間に掃く面積を比較します。速度を半径方向と接線方向に分けて表示できます。
- 強制振動の共振曲線では、γ = ω₀/√2 の前後と境界上で最大値の位置を比較できます。グラフ上の位置を指定するかスライダーを動かすと、同じ ω/ω₀ での Aω₀/F₀ を3種類の k/ω₀ について読み取れます。
- 第5章のエネルギー図では、抵抗係数を切り替えて、ばねの位置エネルギーと運動エネルギーの和が時間とともにどう変わるかを比較できます。

`site/mechanics/labs/` 内の各 HTML はブラウザで直接開くとオフラインで動作します。記事に埋め込む実験も同じファイルです。本文の全文検索には HTTP での表示（Quarto プレビューなど）を使います。既定の数式表示では MathJax を CDN から読み込むため、本文の数式を初回から整形表示するにはネット接続が必要です。

## 再生成と検算

例10〜19では、画面上部で初期条件などを選び、再生または「1/4 進む」で表示期間の一部を観察します。物理的な経過時間は画面の時計に表示します。例16・17は視点を90°ずつ変更できます。

計算は `models/mechanics/advanced.py`、共通画面は `templates/mechanics/experiment.html.in`、各例の描画は `templates/mechanics/scenes/`、三次元からの投影は `templates/mechanics/axes.js` にあります。各条件で時間を360等分し、大振幅の振り子と自由回転には各区間をさらに6分割した4次のルンゲ・クッタ法を使います。生成物にデータと描画処理が含まれるため、単独の HTML でも操作できます。

第14章の実験では、例9と同じ `models/mechanics/rotation.py` の軌道データを使い、`templates/mechanics/runge-lenz.html.in` で各時刻の離心率ベクトルを計算します。軌道の回転と離心率を変更し、ベクトルの差と速度空間の円を比較できます。

第12章の連成振動は `models/mechanics/oscillation.py` の `coupled_modes` と `templates/mechanics/coupled.html.in` で生成します。初めの変位と中央のばね定数を選び、二つの質点の変位と基準座標を同じ時刻で比較できます。再生操作には例8・9と同じテンプレートを使います。

例8と例9の運動は `models/mechanics/rotation.py`、画面は `templates/mechanics/rolling.html.in` と `templates/mechanics/central-force.html.in`、共通の再生操作は `templates/mechanics/rotation-controls.html.in` にあります。例9では1周期を720等分し、各時刻の位置と速度を求めます。

- 本文の静止図とグラフは `python build_figures.py` で `site/<分野>/figures/` に再生成します。物理数学のグラフと図解は [生成処理](generators/figures/math.py) に、共通の SVG 描画処理は [共通モジュール](generators/figures/common.py) にあります。本文中で操作できる力学の図は `site/assets/js/diagrams.js` にあります。
- 物理計算は `models/mechanics/fall.py` と `models/mechanics/oscillation.py`、運動の再生画面は `templates/mechanics/fall.html.in`、共振曲線は `templates/mechanics/resonance.html.in`、エネルギー図は `templates/mechanics/energy.html.in` にあります。棒グラフと数値表示の切り替えは `templates/mechanics/energy-bar.html.in` にまとめています。
- モデルや画面を変更したら、`python build_lab.py` で実験 HTML を再生成します。例1〜6では解析解を 0.01 秒刻みで計算し、自由落下と放物運動では着地の瞬間も含めます。例7では `generators/labs/mechanics.py` の `two_body_spring` と `templates/mechanics/two-body.html.in` で1周期を200等分して2周期分を描きます。生成元と生成物を一緒に管理します。
- `python -m unittest discover -s tests -v` で、着地条件、終端速度、運動方程式、振動の初期条件と記事の数値を検証します。
- `quarto render site` の出力は `site/_site/` です。プレビューでも、条件の変更、時刻指定、別タブ、検索、数式と式参照を PC 幅とスマートフォン幅で確認します。

## 次の記事を追加する

新しい用語を導入する箇所には、テンプレートの定義枠を置きます。見出しに用語名を書き、本文に対象・条件・意味と、必要に応じて定義式をまとめます。物理法則やモデルの仮定、導出、具体例は枠の外で述べます。

定義の識別子は `#def-term` を `#def-velocity` のように内容に合わせて変更します。Quarto が記事ごとに「定義 1」から番号を付けます。同じ記事からは `@def-velocity`、同じフォルダーの別記事からは `[速度の定義](kinematics.qmd#def-velocity)` で参照できます。

1. `templates/topic.qmd` をコピーし、対象分野のフォルダーに未使用のファイル名で保存します。法則と基本量の定義から始め、物理的な原理、モデルの仮定、数学的な扱いを区別して書き、導いた式を応用例に適用します。一般的な数学の解説は `site/math/` に置きます。
2. [目録](catalog/) に編・章を登録し、`python build_navigation.py` で目次、章末リンク、サイドバーを更新します。生成範囲と分野追加の手順は[執筆ガイド](docs/authoring.md)を参照してください。
3. `quarto preview site` を実行し、サイドバーから開けること、式ラベルと本文中の参照が一致すること、図表が狭い画面で読めることを確認します。

## 公開前の確認

目次の更新漏れは `python build_navigation.py --check`、操作実験は Node.js 24 で `node --test tests/*/*.test.cjs` を実行して検査します。ビルド後に `python generators/check_output.py` で本文のリンクと旧URLの転送を検査できます。Quarto のビルド時に [旧URLの対応表](catalog/redirects.json) から転送ページが生成されます。

- リポジトリの公開範囲とライセンスを決めます。公開リポジトリでは、サイト外の追跡ファイルや過去の Git 履歴も閲覧できます。現在の追跡対象と履歴を確認し、個人メモや認証情報が含まれていないことを確かめます。`private/`、仮想環境、キャッシュ、Quarto のビルド出力は Git の対象外です。
- テスト、再生成、ビルドを順に実行し、`site/_site/` にトップページ、記事、検索データ、実験 HTML がそろっていることを確認します。記事内の相対リンクはリポジトリ名を含むサブパスからも開ける構成です。
- 公開する場合は GitHub の **Settings → Pages → Source** に **GitHub Actions** を指定します。公開するブランチを選び、**Actions → GitHub Pages に公開 → Run workflow** で手動実行します。テスト、生成、ビルドに成功した場合に `site/_site/` のみが Pages に配布されます。公開後は実際の Pages URL で表示を確認します。

設定の詳細は [Quarto の GitHub Pages ガイド](https://quarto.org/docs/publishing/github-pages.html) と [GitHub Pages のカスタムワークフロー](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) を参照できます。
