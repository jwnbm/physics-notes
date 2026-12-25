from math import comb, cos, exp, factorial, log, pi, sin, sqrt

from figure_svg import AXIS, BLUE, GUIDE, INK, PALE, RUST, TEAL, Figure


def steps(a, b, n=160):
    return (a + (b - a) * i / n for i in range(n + 1))


class Chart(Figure):
    def __init__(self, title, xticks, yticks, horizontal="x", legend=(), square=False):
        super().__init__(324 if legend else 287, title)
        self.xmin, self.xmax = xticks[0], xticks[-1]
        self.ymin, self.ymax = yticks[0], yticks[-1]
        self.left, self.right = (108, 312) if square else (61, 392)
        self.text(20, 26, title, INK, "start")
        for x in xticks:
            self.line(self.x(x), 44, self.x(x), 248, AXIS if x == 0 else "#d3e1e6")
            self.text(self.x(x), 271, f"{x:g}", AXIS)
        for y in yticks:
            self.line(self.left, self.y(y), self.right, self.y(y), AXIS if y == 0 else "#d3e1e6")
            self.text(self.left-10, self.y(y)+6, f"{y:g}", AXIS, "end")
        self.text(397, 26, horizontal + " →", AXIS, "end")
        for j, label in enumerate(legend):
            x = 20 + j * 195
            color = (TEAL, RUST)[j]
            self.line(x, 302, x+32, 302, color, 3, "7 4" if j else "")
            self.text(x+42, 308, label, color, "start")

    def x(self, v):
        return self.left + (self.right-self.left)*(v-self.xmin)/(self.xmax-self.xmin)

    def y(self, v):
        return 248 - 204*(v-self.ymin)/(self.ymax-self.ymin)

    def trace(self, points, color=TEAL, dash="", fill="none", width=3):
        coords = " ".join(f"{self.x(x):.2f},{self.y(y):.2f}" for x, y in points)
        self.path("M" + coords, color, width, dash, fill)

    def curve(self, f, a=None, b=None, **style):
        xs = steps(self.xmin if a is None else a, self.xmax if b is None else b, 320)
        self.trace(((x, f(x)) for x in xs), **style)

    def mark(self, x, y, color=RUST, hollow=False):
        self.dot(self.x(x), self.y(y), color, 4, "white" if hollow else color)

    def points(self, pairs, color=TEAL):
        for x, y in pairs:
            self.mark(x, y, color)

    def ellipse(self, a, b, **style):
        self.trace(((a*cos(t), b*sin(t)) for t in steps(0, 2*pi)), **style)


ALT = dict(color=RUST, dash="7 4")
TICKS = [-1, 0, 1]
UNIT = [0, .25, .5, .75, 1]


def algebra_calculus():
    p = Chart("つり合う変位 x₂", [-2, -1, 0, 1, 2], [-1, 0, 1, 2, 3], "x₁", square=True)
    p.curve(lambda x: x+1)
    p.points([(x, x+1) for x in TICKS], RUST)
    p.save("plot-systems")

    p = Chart("周期ごとの位置", [0, 2, 4, 6, 8], [0, 2, 4, 6, 8], "k")
    p.points([(k, k) for k in range(9)])
    p.points([(k, 0) for k in range(9)], RUST)
    p.save("plot-jordan")

    p = Chart("方向による U の違い", TICKS, [-2, -1, 0, 1], legend=("y = 0", "y = −x"))
    p.curve(lambda x: x*x)
    p.curve(lambda x: -2*x*x, **ALT)
    p.save("plot-quadratic")

    p = Chart("単位円の像", [-2, -1, 0, 1, 2], [-2, -1, 0, 1, 2],
              legend=("変換後", "単位円"), square=True)
    p.ellipse(2, .5, fill=PALE)
    p.ellipse(1, 1, **ALT)
    p.points([(2, 0), (0, .5)])
    p.save("plot-factorizations")

    p = Chart("割線と平行な接線", [0, 1, 2], [-1, 0, 1, 2, 3, 4])
    p.curve(lambda x: x*x)
    p.curve(lambda x: 2*x, color=BLUE, width=2)
    p.curve(lambda x: 2*x-1, **ALT)
    p.mark(1, 1)
    p.save("plot-mean-value")

    p = Chart("上端 R までの積分", [1, 5, 10, 15, 20], [0, 1, 2, 3], "R",
              ("1 / x² の積分", "1 / x の積分"))
    p.curve(lambda r: 1-1/r)
    p.curve(log, **ALT)
    p.save("plot-improper")

    p = Chart("温度 T の等高線", [-2, -1, 0, 1, 2], [-2, -1, 0, 1, 2], square=True)
    for a, color in [(2, BLUE), (1, TEAL), (.5, RUST)]:
        p.ellipse(a, a/2, color=color)
    p.save("plot-limits-many")

    p = Chart("円を上下の枝に分ける", TICKS, TICKS, square=True)
    for sign, style in [(1, {}), (-1, ALT)]:
        p.trace(((cos(t), sign*sin(t)) for t in steps(0, pi)), **style)
    p.points([(-1, 0), (1, 0)], BLUE)
    p.save("plot-implicit")

    p = Chart("円に接する等高線", [-2, -1, 0, 1, 2], [-2, -1, 0, 1, 2], square=True)
    p.ellipse(1, 1, fill=PALE)
    p.curve(lambda x: -x, color=BLUE, width=1.5)
    p.curve(lambda x: sqrt(2)-x, sqrt(2)-2, 2, **ALT)
    p.mark(1/sqrt(2), 1/sqrt(2))
    p.save("plot-multipliers")

    p = Chart("同じ三角形を二方向に切る", UNIT, UNIT, square=True)
    p.trace([(0, 0), (1, 0), (1, 1), (0, 0)], fill=PALE)
    p.trace([(.75, 0), (.75, .75)], color=RUST, width=5)
    p.trace([(.25, .25), (1, .25)], color=BLUE, width=5)
    p.save("plot-multiple")

    p = Chart("鞍点を通る断面", TICKS, TICKS, "変位", ("x 軸上", "y 軸上"))
    p.curve(lambda x: x*x)
    p.curve(lambda y: -y*y, **ALT)
    p.save("plot-extrema")


def analysis():
    p = Chart("調和級数の部分和", [1, 4, 8, 16, 24, 32], [0, 1, 2, 3, 4.5], "項数")
    total = 0
    for k in range(1, 33):
        total += 1/k
        p.mark(k, total, RUST if k & (k-1) == 0 else TEAL)
    p.save("plot-series")

    p = Chart("交代調和級数の部分和", [1, 4, 8, 12, 16], [.5, .6, .7, .8, .9, 1], "項数")
    p.curve(lambda _: log(2), **ALT)
    total = 0
    for k in range(1, 17):
        total += (-1)**(k-1)/k
        p.mark(k, total, TEAL if k % 2 else BLUE)
    p.save("plot-absolute")

    p = Chart("面積を保って縮む区間", UNIT, [0, 1, 2, 3, 4], legend=("n = 2", "n = 4"))
    for n, style in [(2, {}), (4, ALT)]:
        p.trace([(0, 0), (0, n), (1/n, n), (1/n, 0)], **style)
    p.save("plot-convergence")

    p = Chart("等比級数の部分和", [-.9, -.5, 0, .5, .9], [0, 2, 4, 6, 8, 10],
              legend=("10 項", "無限和"))
    p.curve(lambda x: (1-x**10)/(1-x))
    p.curve(lambda x: 1/(1-x), **ALT)
    p.save("plot-power-series")

    p = Chart("定常振幅 |Z|", [0, .5, 1, 1.5, 2], [0, 1, 2, 3, 4, 5.5], "Ω",
              ("b = 0.2", "b = 0.6"))
    for b, style in [(.2, {}), (.6, ALT)]:
        p.curve(lambda w: 1/sqrt((1-w*w)**2+(b*w)**2), **style)
    p.save("plot-complex")

    p = Chart("偏角の主値 / π", [0, .5, 1, 1.5, 2], TICKS, "θ / π")
    p.trace([(0, 0), (1, 1)])
    p.trace([(1, -1), (2, 0)])
    p.mark(1, 1, hollow=True)
    p.mark(1, -1, hollow=True)
    p.save("plot-branches")

    p = Chart("展開の境界", [-2, -1, 0, 1, 2], [-2, -1, 0, 1, 2], "実部", square=True)
    p.ellipse(1, 1, fill=PALE, dash="5 4")
    p.mark(1, 0)
    p.text(210, 137, "|z| < 1", TEAL)
    p.text(262, 68, "|z| > 1", BLUE)
    p.save("plot-laurent")

    p = Chart("上半平面で閉じる積分路", [-2, -1, 0, 1, 2], [-2, -1, 0, 1, 2], "実部", square=True)
    p.trace([(2*cos(t), 2*sin(t)) for t in steps(0, pi)] + [(2, 0)], fill=PALE)
    p.arrow(187, 146, 238, 146)
    p.arrow(224, 45, 196, 45)
    for s in [-1, 1]:
        p.mark(0, s)
        p.text(223, p.y(s)+5, "i" if s == 1 else "−i", RUST, "start")
    p.save("plot-residues")

    p = Chart("原点を回る閉曲線", [-2, -1, 0, 1, 2], [-2, -1, 0, 1, 2], "実部", square=True)
    p.ellipse(1.5, 1.5)
    p.arrow(223, 70, 196, 70)
    p.mark(0, 0, RUST, True)
    p.trace([(0, 0), (.9, 1.2)], color=BLUE)
    p.arrow(p.x(.9), p.y(1.2), p.x(.1), p.y(1.8), RUST)
    p.save("plot-contour")


def waves():
    p = Chart("二つのモードの積", UNIT, TICKS, "x / L")
    for a, b, color, fill in [(0, .5, TEAL, PALE), (.5, 1, RUST, "#f9e1d2")]:
        p.trace([(x, sin(pi*x)*sin(2*pi*x)) for x in steps(a, b)], color, fill=fill)
    p.save("plot-orthogonality")

    p = Chart("規格化した変換の振幅", [-4, -2, 0, 2, 4], UNIT, "k",
              ("a = 0.5", "a = 2"))
    for a, style in [(.5, {}), (2, ALT)]:
        p.curve(lambda k: a*a/(a*a+k*k), **style)
    p.save("plot-transform")

    p = Chart("二つの矩形の重なり幅", [0, .5, 1, 1.5, 2], UNIT, "t")
    p.trace([(0, 0), (1, 1), (2, 0)], fill=PALE)
    p.trace([(.5, 0), (.5, .5)], **ALT)
    p.mark(.5, .5)
    p.save("plot-spectra")

    p = Chart("面積 1 の矩形パルス", [-1, -.5, 0, .5, 1], [0, 1, 2, 3, 4], "t",
              ("ε = 0.5", "ε = 0.125"))
    for a, style in [(.5, {}), (.125, ALT)]:
        p.trace([(-a, 0), (-a, .5/a), (a, .5/a), (a, 0)], **style)
    p.save("plot-delta")

    p = Chart("単位衝撃に対する変位", [-3, 0, 3, 6, 9, 12], [-.6, 0, .4, .8, 1], "t")
    p.curve(lambda t: 0, -3, 0)
    p.curve(lambda t: exp(-.15*t)*sin(t), 0, 12)
    p.mark(0, 0)
    p.save("plot-response")

    f = Figure(274, "円形膜の軸対称な第2モード")
    r = 106
    node = r * 2.4048255577 / 5.5200781103
    f.dot(150, 137, AXIS, r, "#f9e1d2")
    f.dot(150, 137, TEAL, round(node, 3), PALE)
    f.text(150, 144, "＋", TEAL)
    f.text(150, 65, "−", RUST)
    f.line(150+node, 137, 290, 137, TEAL, 2)
    f.text(300, 143, "節の円", TEAL, "start")
    f.line(225, 212, 290, 212, AXIS, 2)
    f.text(300, 218, "固定端", AXIS, "start")
    f.save("plot-bessel")

    f = Figure(290, "最速降下曲線と直線")
    f.arrow(55, 32, 377, 32, AXIS, 1.6)
    f.arrow(55, 32, 55, 252, AXIS, 1.6)
    f.text(394, 38, "x")
    f.text(36, 256, "y")
    f.line(55, 32, 55+95*pi, 222, RUST, 2.5, "6 5")
    points = [(55+95*(t-sin(t)), 32+95*(1-cos(t))) for t in steps(0, pi)]
    f.path("M" + " ".join(f"{x:.2f},{y:.2f}" for x, y in points), TEAL, 3)
    f.dot(55, 32)
    f.dot(round(55+95*pi, 2), 222)
    f.text(88, 25, "始点")
    f.text(348, 251, "終点")
    f.text(231, 107, "直線", RUST)
    f.text(186, 248, "サイクロイド", TEAL)
    f.save("plot-variation")

    p = Chart("第二変分の無次元量", [.75, 1, 1.5, 2, 2.5], [-1, 0, 2, 4, 6.5],
              "ωT / π", ("n = 1", "n = 2"))
    for n, style in [(1, {}), (2, ALT)]:
        p.curve(lambda x: (n/x)**2-1, **style)
        p.mark(n, 0)
    p.save("plot-second-variation")


def equations():
    p = Chart("終端速度への接近", [0, 1, 2, 3, 4, 5], [0, .5, 1, 1.5, 2], "t",
              ("初速 0", "初速 2"))
    p.curve(lambda t: 1-exp(-t))
    p.curve(lambda t: 1+exp(-t), **ALT)
    p.save("plot-integrating-factor")

    for key, title, end, limit, envelope, wave in [
        ("particular", "共振による振幅の成長", 20, 10, lambda t: t/2, sin),
        ("scales", "遅く変わる包絡線", 40, 1, lambda t: exp(-.06*t), cos),
    ]:
        p = Chart(title, [0, end/4, end/2, 3*end/4, end], [-limit, 0, limit], "t")
        for sign in [-1, 1]:
            p.curve(lambda t: sign*envelope(t), **ALT)
        p.curve(lambda t: envelope(t)*wave(t))
        p.save("plot-" + key)

    p = Chart("臨界減衰と指数減衰", [0, 1, 2, 3, 4, 5, 6], [0, .5, 1], "t",
              ("(1 + t) exp(−t)", "exp(−t)"))
    p.curve(lambda t: (1+t)*exp(-t))
    p.curve(lambda t: exp(-t), **ALT)
    p.save("plot-exponential")

    p = Chart("端での値と傾き", UNIT, [0, .5, 1], "x / L", ("両端で値 0", "両端で傾き 0"))
    p.curve(lambda x: sin(pi*x))
    p.curve(lambda x: .5+.3*cos(pi*x), **ALT)
    p.save("plot-pde")

    p = Chart("固定端の固有関数", UNIT, TICKS, "x / L", ("第 1 モード", "第 3 モード"))
    p.curve(lambda x: sin(pi*x))
    p.curve(lambda x: sin(3*pi*x), **ALT)
    p.points([(1/3, 0), (2/3, 0)], RUST)
    p.save("plot-sturm")

    p = Chart("点源の位置で折れる解", UNIT, [0, .1, .2, .25], legend=("ξ = 0.5", "ξ = 0.25"))
    for a, style in [(.5, {}), (.25, ALT)]:
        p.trace([(0, 0), (a, a*(1-a)), (1, 0)], **style)
        p.mark(a, a*(1-a))
    p.save("plot-green-boundary")

    p = Chart("調和関数の境界値", [-1, -.5, 0, .5, 1], TICKS, "x", ("円周上の上半分", "直径上"))
    p.curve(lambda x: 2*x*x-1)
    p.curve(lambda x: x*x, **ALT)
    p.mark(0, -1)
    p.save("plot-laplace-equation")


def geometry():
    p = Chart("二重井戸と許される位置", [-1.5, -1, 0, 1, 1.5], [0, .5, 1, 1.6])
    p.curve(lambda x: (x*x-1)**2)
    p.curve(lambda _: .5, **ALT)
    for s in [-1, 1]:
        p.trace([(s*sqrt(1+d*sqrt(.5)), 0) for d in [-1, 1]], color=BLUE, width=6)
    p.save("plot-connected")

    p = Chart("三つの単位球の境界", TICKS, TICKS, square=True)
    p.trace([(-1, -1), (-1, 1), (1, 1), (1, -1), (-1, -1)], color=BLUE)
    p.ellipse(1, 1)
    p.trace([(1, 0), (0, 1), (-1, 0), (0, -1), (1, 0)], **ALT)
    p.save("plot-metric-spaces")

    f = Figure(280, "極座標で同じ角度を動く")
    for t in [0, pi/4]:
        f.line(55, 238, round(55+300*cos(t), 2), round(238-300*sin(t), 2), AXIS)
    for r, color, label in [(112, TEAL, "r"), (224, RUST, "2r")]:
        end = r/sqrt(2)
        f.path(f"M{55+r} 238 A{r} {r} 0 0 0 {55+end:.2f} {238-end:.2f}", color, 5)
        f.text(55+r, 264, label, color)
    f.text(37, 259, "O")
    f.text(115, 222, "π/4", AXIS)
    f.text(299, 137, "長い弧", RUST, "start")
    f.save("plot-metric")

    p = Chart("位相平面で面積を保つ", [-2, -1, 0, 1, 2], [-2, -1, 0, 1, 2], "q",
              ("変換後", "変換前"), square=True)
    for a, style in [(2, dict(fill=PALE)), (1, ALT)]:
        p.trace([(a*x, y/a) for x, y in [(-1,-1), (1,-1), (1,1), (-1,1), (-1,-1)]], **style)
    p.save("plot-symplectic")

    f = Figure(280, "正方形の頂点の軌道")
    f.path("M115 45 H305 V235 H115 Z", TEAL, 3, fill=PALE)
    f.line(87, 17, 333, 263, RUST, 2, "5 5")
    for x, y, dx, dy, label in [(115,45,-24,6,"A"), (305,45,23,6,"B"),
                                (305,235,24,6,"C"), (115,235,-24,6,"D")]:
        f.dot(x, y, RUST if label == "A" else BLUE, 6)
        f.text(x+dx, y+dy, label)
    f.dot(210, 140, AXIS, 3)
    f.path("M252 140 A42 42 0 0 0 210 98", BLUE, 3)
    f.arrow(220, 98, 207, 98, BLUE)
    f.save("plot-actions")

    p = Chart("回転後の実部", [0, 1, 2, 3, 4], TICKS, "θ / π", ("スピノル上成分", "平面の x 成分"))
    p.curve(lambda x: cos(pi*x/2))
    p.curve(lambda x: cos(pi*x), **ALT)
    p.mark(2, -1)
    p.save("plot-spinors")


def statistics():
    p = Chart("回数ごとの確率", [0, 2, 4, 6, 8], [0, .1, .2, .3, .4], "回数")
    for k in range(9):
        a = comb(10, k)*.2**k*.8**(10-k)
        b = exp(-2)*2**k/factorial(k)
        p.trace([(k, 0), (k, a)], width=7)
        p.mark(k, b, RUST, True)
    p.save("plot-counts")

    p = Chart("平均 0 の確率密度", [-4, -2, 0, 2, 4], [0, .2, .4, .6, .8], legend=("σ = 0.5", "σ = 1"))
    for s, style in [(.5, {}), (1, ALT)]:
        p.curve(lambda x: exp(-.5*(x/s)**2)/(s*sqrt(2*pi)), **style)
    p.save("plot-normal")

    p = Chart("状態 1 の確率", [0, 2, 4, 6, 8, 10], UNIT, "歩数")
    p.curve(lambda _: .5, color=AXIS, dash="4 4", width=1.5)
    for a, color in [(.2, TEAL), (.8, RUST)]:
        p.points([(n, .5+.5*(1-2*a)**n) for n in range(11)], color)
    p.save("plot-markov")

    p = Chart("最大値で割った尤度", [0, 1, 2, 3, 4, 5], UNIT, "率 r")
    p.curve(lambda r: (r/2)**6*exp(6-3*r))
    p.mark(2, 1)
    p.save("plot-likelihood")

    p = Chart("標準不確かさ（ms）", [1, 10, 20, 30, 40, 50], [0, 5, 10, 15, 20, 25], "回数 n")
    for n in range(1, 51):
        p.dot(p.x(n), p.y(sqrt(400/n+75)), TEAL, 1.6)
        p.dot(p.x(n), p.y(20/sqrt(n)), RUST, 2, "white")
    p.curve(lambda _: sqrt(75), color=AXIS, dash="4 4", width=1.5)
    p.save("plot-uncertainty")

    p = Chart("力 F（N）と残差", [0, .5, 1, 1.5, 2], [0, 1, 2, 3, 4, 5, 6], "伸び（cm）")
    p.curve(lambda x: 2.4*x)
    for x, y in [(1, 2), (2, 5)]:
        p.trace([(x, y), (x, 2.4*x)], color=RUST, width=4)
        p.mark(x, y)
    p.save("plot-propagation")


def operators_asymptotics():
    p = Chart("関数と導関数のノルム", [1, 2, 4, 6, 8], [0, 1, 2, 4, 6, 8], "次数 n")
    for n in range(1, 9):
        p.mark(n, 1, TEAL)
        p.mark(n, n, RUST, True)
    p.save("plot-bounded")

    p = Chart("射影後のノルムの二乗", [0, 30, 60, 90], UNIT, "角度（度）")
    p.curve(lambda a: cos(a*pi/180)**2)
    p.mark(45, .5)
    p.save("plot-projectors")

    p = Chart("位相差の一次近似", [0, 5, 10, 15, 20], [-2, -1, 0, 1, 2], "t",
              ("周波数を補正", "固定時刻で展開"))
    p.curve(lambda t: cos(1.075*t))
    p.curve(lambda t: cos(t)-.075*t*sin(t), **ALT)
    p.save("plot-secular")

    p = Chart("平均した振幅の変化率", [0, 1, 2, 3], [-2, -1, 0, .5], "振幅 r")
    p.curve(lambda r: r/2*(1-r*r/4))
    p.mark(2, 0)
    p.save("plot-average")

    p = Chart("WKB 近似の実部", [.25, 1, 2, 3, 4], [-1.5, 0, 1.5])
    for s in [-1, 1]:
        p.curve(lambda x: s*x**(-.25), **ALT)
    p.curve(lambda x: x**(-.25)*cos(2*x**1.5/.3))
    p.save("plot-wkb")


def math_charts():
    algebra_calculus()
    analysis()
    waves()
    equations()
    geometry()
    statistics()
    operators_asymptotics()
