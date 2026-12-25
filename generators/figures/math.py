from math import comb, cos, exp, factorial, log, pi, sin, sqrt

from .common import AXIS, BLUE, GUIDE, INK, PURPLE, PALE, RUST, TEAL, Figure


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


def vectors():
    f = Figure(235, "平面ベクトルの正の成分と負の成分")
    f.axes(89, 56, 17, 214, 381, "x", "y")
    f.text(71, 49, "O", AXIS)
    f.path("M89 188 H309 V56", GUIDE, 1.5, "5 5")
    f.arrow(89, 56, 309, 56, TEAL, 3.5)
    f.arrow(89, 56, 89, 188, RUST, 3.5)
    f.arrow(89, 56, 309, 188, BLUE, 3.5)
    f.text(199, 41, "Aₓ = 5", TEAL)
    f.text(79, 132, "Aᵧ = −3", RUST, "end")
    f.text(213, 111, "A", BLUE)
    f.text(314, 211, "(5, −3)", BLUE)
    f.save("components")

    f = Figure(196, "ベクトルの和を表す平行四辺形")
    f.path("M48 157 L143 47 H368", GUIDE, 2, "5 5")
    f.arrow(48, 157, 273, 157, TEAL)
    f.arrow(273, 157, 368, 47, RUST)
    f.arrow(48, 157, 368, 47, BLUE)
    f.dot(48, 157, INK, 3)
    f.text(160, 181, "A", TEAL)
    f.text(343, 114, "B", RUST)
    f.text(174, 93, "A + B", BLUE)
    f.save("vector-sum")


def calculus():
    f = Figure(238, "上昇と下降で打ち消し合う符号付き面積")
    f.path("M57 40 V115 H207 Z", "none", fill=PALE)
    f.path("M207 115 H357 V190 Z", "none", fill="#fae1cd")
    f.axes(57, 115, 17, 209, 383, "t", "v")
    f.line(57, 40, 357, 190, BLUE, 3)
    f.text(39, 50, "v₀", BLUE)
    f.text(39, 137, "0", AXIS)
    f.text(103, 103, "＋", TEAL)
    f.text(315, 146, "−", RUST)
    f.text(132, 47, "上昇", TEAL)
    f.text(289, 202, "下降", RUST)
    f.text(199, 144, "v₀/g", AXIS)
    f.text(353, 101, "2v₀/g", AXIS)
    f.save("signed-area")

    f = Figure(245, "速さが終端速度に近づくにつれて増える積分の面積")
    f.axes(55, 198, 17, 198, 383, "x", "")
    f.line(345, 25, 345, 198, RUST, 1.8, "5 5")
    f.text(345, 224, "1", RUST)
    f.text(42, 220, "0", AXIS)
    f.text(66, 34, "1 / (1 − x)", BLUE, "start")
    f.text(37, 180, "1", AXIS)
    curve = lambda x: 198 - 22/(1 - (x-55)/290)
    f.plot(55, 287, curve, BLUE, baseline=198)
    f.plot(287, 307, curve, BLUE)
    f.line(287, 88, 287, 198, TEAL, 2)
    f.text(287, 224, "z", TEAL)
    f.text(211, 179, "gt / V", TEAL)
    f.save("separation-area")

    f = Figure(234, "負の実部をもつ複素根と指数関数の包絡線")
    f.axes(45, 124, 28, 217, 385, "t", "x")
    f.text(40, 149, "0", AXIS, "end")
    for sign in [-1, 1]:
        f.plot(45, 369, lambda x: 124 + sign*88*exp(-(x-45)/184), RUST, "6 5")
    f.plot(45, 369, lambda x: 124 - 88*exp(-(x-45)/184)*cos((x-45)*pi/54), BLUE)
    f.text(288, 50, "包絡線", RUST)
    f.arrow(294, 60, 319, 100, RUST, 1.5)
    f.save("envelope")


def line_integral():
    f = Figure(200, "単位ベクトルへの正射影")
    f.line(57, 145, 390, 145, AXIS)
    f.line(271, 32, 271, 145, AXIS, 1.5, "4 4")
    f.path("M257 145 v-14 h14", AXIS, 1.5)
    f.arrow(57, 145, 271, 32, BLUE)
    f.arrow(57, 145, 120, 145, RUST)
    f.path("M144 145 A87 87 0 0 0 134 104", AXIS)
    f.text(162, 126, "θ")
    f.text(187, 61, "a", BLUE)
    f.text(110, 141, "e", RUST)
    f.path("M57 156 v8 H271 v-8", TEAL)
    f.text(164, 188, "a · e = |a| cos θ", TEAL)
    f.save("projection")

    f = Figure(258, "場 (y, 0) の中で直線と折れ線をたどる")
    f.axes(57, 212, 20, 212, 382, "x", "y")
    for row in range(1, 5):
        y = 212 - 42*row
        for x in range(71, 363, 60):
            f.arrow(x, y, x + 11*row, y, GUIDE, 1.6)
    f.arrow(57, 212, 225, 44, BLUE, 3.5)
    f.arrow(57, 212, 225, 212, RUST, 3.5)
    f.arrow(225, 212, 225, 44, RUST, 3.5)
    f.dot(57, 212, INK, 4)
    f.dot(225, 44, INK, 4)
    f.text(49, 240, "(0, 0)")
    f.text(225, 240, "(1, 0)")
    f.text(225, 27, "(1, 1)")
    f.text(312, 117, "F = (y, 0)", AXIS)
    f.text(94, 119, "直線", BLUE)
    f.text(272, 199, "折れ線", RUST)
    f.save("paths")

    f = Figure(252, "同心円の等高線と勾配")
    for r in [34, 68, 102]:
        f.dot(150, 126, GUIDE, r, "none")
    f.dot(150, 126, INK, 3)
    f.text(137, 150, "O")
    f.line(218, 61, 218, 191, AXIS, 1.5, "4 4")
    f.path("M218 114 h12 v12", AXIS, 1.5)
    f.arrow(218, 126, 360, 126, TEAL, 3.5)
    f.arrow(218, 126, 76, 126, RUST, 3.5)
    f.dot(218, 126, INK, 4)
    f.text(207, 112, "P", INK, "end")
    f.text(327, 110, "勾配 ∇U", TEAL)
    f.text(47, 105, "−∇U", RUST)
    f.line(50, 110, 75, 121, RUST)
    f.text(316, 197, "等高線", AXIS)
    f.line(279, 186, 232, 187, AXIS)
    f.save("gradient")


def math_geometry():
    f = Figure(242, "直交射影と残差")
    f.line(24, 204, 394, 204, AXIS)
    f.path("M274 204 v-16 h16", AXIS)
    f.arrow(48, 204, 290, 48, BLUE)
    f.arrow(48, 204, 290, 204, TEAL, 4)
    f.arrow(290, 204, 290, 48, RUST)
    f.text(149, 113, "y", BLUE)
    f.text(323, 126, "残差 r", RUST)
    f.text(167, 230, "射影 Py", TEAL)
    f.text(375, 193, "W")
    f.text(36, 227, "O")
    f.save("math-projection")

    f = Figure(280, "実軸をはさんだ共役複素数")
    f.axes(80, 140, 16, 264, 360, "実部", "虚部")
    f.line(260, 50, 260, 230, GUIDE, 2, "5 5")
    for sign, label, color in [(1, "2 + i", TEAL), (-1, "2 − i", RUST)]:
        y = 140 - 90*sign
        f.arrow(80, 140, 260, y, color)
        f.line(80, y, 260, y, GUIDE, 1, "4 5")
        f.text(295, y+5, label, color)
        f.text(61, y+5, str(sign))
    f.text(269, 161, "2")
    f.text(64, 161, "0")
    f.save("math-conjugate")

    f = Figure(242, "ヤコビ行列の列と平行四辺形")
    f.path("M62 208 L230 166 L314 40 L146 82 Z", GUIDE, 2, fill=PALE)
    f.arrow(62, 208, 230, 166, TEAL)
    f.arrow(62, 208, 146, 82, RUST)
    f.text(67, 116, "(2, 3)", RUST)
    f.text(186, 214, "(4, 1)", TEAL)
    f.text(317, 26, "(6, 4)")
    f.text(43, 223, "O")
    f.text(192, 130, "面積 10")
    f.save("math-jacobian")

    f = Figure(288, "円の接ベクトルと主法線")
    f.dot(177, 150, GUIDE, 116, "none")
    f.line(177, 150, 269.8, 80.4, GUIDE, 2, "4 4")
    f.arrow(269.8, 80.4, 333.8, 32.4, TEAL)
    f.arrow(269.8, 80.4, 221.8, 16.4, BLUE)
    f.arrow(269.8, 80.4, 205.8, 128.4, RUST)
    f.dot(269.8, 80.4, INK, 3)
    f.dot(177, 150, INK, 3)
    f.text(162, 171, "O")
    f.text(202, 22, "T", BLUE)
    f.text(188, 117, "N", RUST)
    f.text(361, 34, "外向き", TEAL)
    f.save("math-frenet")

    f = Figure(262, "移流の特性線を初期時刻までたどる")
    f.axes(52, 212, 16, 227, 382, "x", "t")
    for x in [76, 124, 172, 220]:
        f.arrow(x, 212, x+144, 32, TEAL if x == 124 else GUIDE, 3)
    f.line(52, 92, 220, 92, AXIS, 1, "5 4")
    f.line(220, 92, 220, 212, AXIS, 1, "5 4")
    f.dot(220, 92, RUST)
    f.dot(124, 212, RUST)
    f.text(35, 98, "t₁")
    f.text(124, 243, "x₁ − ct₁")
    f.text(220, 243, "x₁")
    f.text(228, 78, "P", RUST, "end")
    f.save("math-characteristics")


def build():
    vectors()
    calculus()
    line_integral()
    math_geometry()
    math_charts()
