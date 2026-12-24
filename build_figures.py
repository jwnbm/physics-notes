from html import escape
from math import cos, exp, hypot, pi, sin, sqrt
from pathlib import Path

from models.oscillation import STIFFNESS, free_response


OUTPUT = Path(__file__).parent / "site" / "figures"
INK = "#193442"
AXIS = "#516d7b"
GUIDE = "#93adb8"
BLUE = "#175e91"
TEAL = "#006f67"
RUST = "#ae4619"
PURPLE = "#594b9b"
PALE = "#d9efeb"


class Figure:
    def __init__(self, height, title):
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 {height}" '
            f'width="420" height="{height}" fill="none" stroke-linejoin="round" '
            'stroke-linecap="round" font-family="system-ui, sans-serif" font-size="18">',
            f"<title>{escape(title)}</title>",
        ]

    def save(self, name):
        (OUTPUT / f"{name}.svg").write_text(
            "\n".join([*self.parts, "</svg>", ""]), encoding="utf-8", newline="\n"
        )

    def text(self, x, y, label, color=INK, anchor="middle"):
        self.parts.append(
            f'<text x="{x}" y="{y}" fill="{color}" text-anchor="{anchor}">'
            f'{escape(str(label))}</text>'
        )

    def path(self, d, color=INK, width=2, dash="", fill="none"):
        pattern = f' stroke-dasharray="{dash}"' if dash else ""
        self.parts.append(
            f'<path d="{d}" stroke="{color}" stroke-width="{width}"{pattern} fill="{fill}"/>'
        )

    def line(self, x, y, u, v, color=GUIDE, width=1.5, dash=""):
        self.path(f"M{x} {y} L{u} {v}", color, width, dash)

    def arrow(self, x, y, u, v, color=TEAL, width=3):
        length = hypot(u - x, v - y)
        dx, dy = (u - x) / length, (v - y) / length
        head = 6 + width * 1.5
        a, b = u - head * dx, v - head * dy
        self.line(x, y, round(a, 2), round(b, 2), color, width)
        self.path(
            f"M{u} {v} L{a-0.44*head*dy:.2f} {b+0.44*head*dx:.2f} "
            f"L{a+0.44*head*dy:.2f} {b-0.44*head*dx:.2f} Z", color, 1, fill=color
        )

    def dot(self, x, y, color=BLUE, radius=5, fill=None):
        self.parts.append(
            f'<circle cx="{x}" cy="{y}" r="{radius}" stroke="{color}" '
            f'stroke-width="2" fill="{fill or color}"/>'
        )

    def axes(self, x, y, top, bottom, right, horizontal, vertical):
        self.arrow(x, bottom, x, top, AXIS, 1.6)
        self.arrow(x, y, right, y, AXIS, 1.6)
        self.text(x - 10, top + 9, vertical, AXIS, "end")
        self.text(right + 10, y + 6, horizontal, AXIS, "start")

    def plot(self, left, right, y, color, dash="", baseline=None):
        points = " ".join(f"{x},{y(x):.2f}" for x in range(left, right + 1, 2))
        if baseline is not None:
            self.path(f"M{points} L{right} {baseline} H{left} Z", "none", fill=PALE)
        self.path(f"M{points}", color, 3, dash)


def newton():
    f = Figure(178, "等時間ごとの位置と速度")
    for y, label in [(50, "静止"), (132, "等速運動")]:
        f.text(54, y + 6, label)
        f.line(110, y, 396, y)
    f.dot(136, 50, BLUE, 8)
    f.text(167, 40, "v = 0", BLUE, "start")
    for i in range(4):
        x = 136 + i * 70
        f.arrow(x, 132, x + 44, 132)
        f.dot(x, 132, BLUE, 6)
        f.text(x, 161, ["0", "Δt", "2Δt", "3Δt"][i], AXIS)
    f.text(250, 108, "一定の速度 v", TEAL)
    f.save("inertia")

    f = Figure(142, "接触して押し合う二つの球")
    for x, end, label, force, color, fill in [
        (182, 45, "A", "B が A を押す力", BLUE, "#daeaf6"),
        (238, 375, "B", "A が B を押す力", RUST, "#fae6d8"),
    ]:
        f.dot(x, 84, color, 28, fill)
        f.text(x, 90, label, color)
        f.arrow(x + (30 if x > 210 else -30), 84, end, 84, color, 4)
        f.text(105 if x < 210 else 315, 34, force, color)
    f.save("action-reaction")

    f = Figure(222, "軌道と二つの位置ベクトルの差")
    f.path("M99 100 C155 -34 269 158 353 52", AXIS, 2.5, "5 5")
    f.text(174, 32, "軌道", AXIS)
    f.arrow(44, 190, 99, 100, BLUE)
    f.arrow(44, 190, 353, 52, BLUE)
    f.arrow(99, 100, 353, 52, RUST)
    for x, y in [(44, 190), (99, 100), (353, 52)]:
        f.dot(x, y, INK, 3)
    f.text(28, 203, "O")
    f.text(77, 93, "始点", INK, "end")
    f.text(365, 43, "終点", INK, "start")
    f.text(43, 140, "r(t₁)", BLUE)
    f.text(226, 144, "r(t₂)", BLUE)
    f.text(272, 52, "変位 Δr", RUST)
    f.save("displacement")


def equation():
    f = Figure(215, "水平な面上で物体を引くときの力")
    f.path("M27 143 H393 V156 H27 Z", "none", fill="#dfe9ed")
    f.line(27, 143, 393, 143, AXIS, 2)
    f.path("M150 77 H250 V143 H150 Z", BLUE, 2, fill="#daeaf6")
    f.arrow(200, 110, 200, 24, TEAL)
    f.arrow(200, 110, 200, 196, TEAL)
    f.arrow(200, 110, 369, 110, RUST)
    f.arrow(200, 110, 91, 110, PURPLE)
    f.dot(200, 110, INK, 4)
    f.text(215, 38, "垂直抗力", TEAL, "start")
    f.text(215, 191, "重力", TEAL, "start")
    f.text(82, 94, "動摩擦力", PURPLE)
    f.text(315, 94, "引く力", RUST)
    f.save("forces")

    f = Figure(246, "同じ高さから初速度を変えたときの運動")
    f.axes(53, 207, 22, 207, 380, "t", "y")
    f.text(33, 83, "h", AXIS)
    f.text(36, 229, "0", AXIS)
    f.line(53, 77, 378, 77, GUIDE, 1.5, "4 5")
    for v, color, label, x, y in [
        (1, TEAL, "v₀ > 0", 313, 62),
        (0, BLUE, "v₀ = 0", 234, 121),
        (-1, RUST, "v₀ < 0", 104, 172),
    ]:
        duration = (v + sqrt(v*v + 4)) / 2
        end = round(190 * duration)
        f.path(f"M53 77 q{end/2} {-65*v*duration:.2f} {end} 130", color, 3)
        f.text(x, y, label, color)
    f.dot(53, 77, INK, 4)
    f.save("initial-velocity")


def gravity():
    f = Figure(212, "鉛直投げ上げの三つの瞬間")
    for x, y, state, v in [(70, 125, "上昇中", -1), (210, 62, "最高点", 0), (350, 125, "下降中", 1)]:
        f.text(x, 28, state)
        f.dot(x, y, BLUE, 9, "#daeaf6")
        f.arrow(x + 14, y, x + 14, y + 58, RUST)
        f.text(x + 29, y + 45, "g", RUST)
        if v:
            f.arrow(x - 14, y, x - 14, y + v * 56, TEAL)
            f.text(x - 31, y + v * 40, "v", TEAL)
        else:
            f.text(x - 19, y + 6, "v = 0", TEAL, "end")
    f.line(133, 46, 133, 192, "#cedde3")
    f.line(287, 46, 287, 192, "#cedde3")
    f.save("vertical-throw")

    f = Figure(254, "落下中の速さと重力・抵抗力のつり合い")
    for x, size, speed, state in [(72, 31, "v < V", "下向きに加速"),
                                  (210, 63, "v = V", "等速"),
                                  (348, 90, "v > V", "上向きに加速")]:
        f.text(x, 27, speed)
        f.arrow(x, 135, x, 135 - size, TEAL)
        f.arrow(x, 135, x, 198, RUST)
        f.dot(x, 135, BLUE, 8, "#daeaf6")
        f.text(x + 12, 127 - size / 2, "D", TEAL, "start")
        f.text(x + 12, 183, "mg", RUST, "start")
        f.text(x, 235, state)
    f.save("terminal-speed")

    f = Figure(262, "質量1 kgの場合の速さと抵抗の大きさ")
    f.axes(55, 212, 24, 212, 383, "v", "D")
    f.line(55, 116, 368, 116, AXIS, 1.8, "5 5")
    f.text(43, 121, "mg", AXIS, "end")
    f.text(40, 234, "0", AXIS)
    f.line(275, 116, 275, 212, GUIDE, 1.5, "4 4")
    for speed in [5, 10]:
        x = 55 + 22*speed
        f.line(x, 212, x, 218, AXIS)
        f.text(x, 240, speed, AXIS)
    f.text(358, 240, "(m/s)", AXIS)
    f.plot(55, 359, lambda x: 212 - 96*(x-55)/220, BLUE)
    f.plot(55, 359, lambda x: 212 - 96*((x-55)/220)**2, RUST, "7 4")
    f.text(292, 40, "二乗抵抗", RUST)
    f.text(155, 147, "比例抵抗", BLUE)
    f.dot(275, 116, INK, 5)
    f.save("drag-laws")

    f = Figure(254, "初速が同じで投射角が異なる二つの軌道")
    f.axes(40, 202, 22, 202, 382, "x", "y")
    f.text(25, 223, "O", AXIS)
    f.text(360, 227, "R", AXIS)
    f.line(200, 63.44, 200, 119, GUIDE, 1.5, "5 4")
    f.line(200, 156, 200, 202, GUIDE, 1.5, "5 4")
    for angle, color, label_y in [(60, BLUE, 45), (30, RUST, 140)]:
        slope = sqrt(3) if angle == 60 else 1 / sqrt(3)
        f.path(f"M40 202 Q200 {202-160*slope:.2f} 360 202", color, 3)
        f.dot(200, round(202 - 80 * slope, 2), color, 4)
        f.text(200, label_y, f"{angle}°", color)
    f.dot(40, 202, INK, 4)
    f.dot(360, 202, INK, 4)
    f.save("launch-angles")


def oscillations():
    f = Figure(250, "圧縮・自然長・伸長と復元力の向き")
    f.line(210, 29, 210, 240, GUIDE, 1.5, "5 4")
    f.text(210, 22, "平衡位置", AXIS)
    for x, y, label in [(145, 65, "圧縮"), (210, 135, "自然長"), (275, 205, "伸長")]:
        f.line(29, y - 23, 29, y + 20, AXIS, 4)
        f.line(29, y + 19, 310, y + 19)
        coils = " ".join(f"{43 + (x-75)*i/15:.1f},{y+10*(-1)**i}" for i in range(16))
        f.path(f"M29 {y} H38 L{coils} L{x-25} {y} H{x-18}", BLUE, 2.3)
        f.path(f"M{x-18} {y-18} h36 v36 h-36 Z", BLUE, fill="#daeaf6")
        if x == 210:
            f.text(270, y + 6, "F = 0", RUST)
        else:
            f.arrow(x, y - 15, 210, y - 15, RUST)
            f.text((x+210)/2, y - 21, "F", RUST)
        f.text(360, y + 6, label)
    f.save("restoring-force")

    f = Figure(275, "同じ初期条件での三種類の減衰")
    f.axes(51, 152, 46, 239, 386, "t", "")
    f.text(68, 51, "x", AXIS)
    for i, label in enumerate(["1", "0", "−1"]):
        f.text(35, 73 + 85*i, label, AXIS, "end")
        if i != 1:
            f.line(51, 67 + 85*i, 371, 67 + 85*i, "#c9dbe1", 1, "4 4")
    for t in range(7):
        x = 51 + 52*t
        f.text(x, 263, t, AXIS)
        f.line(x, 232, x, 242)
    for i, (b, label, color, dash) in enumerate([
        (0.5, "不足減衰", BLUE, ""), (4, "臨界減衰", RUST, "8 5"),
        (6, "過減衰", TEAL, "2 5"),
    ]):
        x = 19 + 137*i
        f.line(x, 24, x + 32, 24, color, 3, dash)
        f.text(x + 40, 30, label, color, "start")
        f.plot(51, 363, lambda x: 152 - 85*free_response(
            (x-51)/52, STIFFNESS, b, 1, 0
        )[0], color, dash)
    f.save("damping")

    f = Figure(236, "駆動角振動数が固有角振動数に等しいときの位相差")
    f.line(35, 22, 72, 22, RUST, 3, "7 5")
    f.text(82, 28, "外力 / F₀", RUST, "start")
    f.line(232, 22, 269, 22, BLUE, 3)
    f.text(279, 28, "定常変位 / A", BLUE, "start")
    f.axes(46, 139, 55, 205, 385, "t", "")
    for i, label in enumerate(["0", "T/4", "T/2", "3T/4", "T"]):
        x = 46 + 80*i
        f.text(x, 227, label, AXIS)
        if i:
            f.line(x, 76, x, 200, GUIDE, 1, "3 5")
    f.plot(46, 366, lambda x: 139 - 61*cos((x-46)*pi/160), RUST, "7 5")
    f.plot(46, 366, lambda x: 139 - 61*sin((x-46)*pi/160), BLUE)
    f.dot(46, 78, RUST, 4)
    f.dot(126, 78, BLUE, 4)
    f.arrow(46, 57, 126, 57, PURPLE, 2)
    f.text(139, 63, "遅れ T/4", PURPLE, "start")
    f.save("phase-lag")


def energy():
    f = Figure(244, "位置エネルギーの傾きと力の向き")
    f.arrow(210, 194, 210, 23, AXIS, 1.6)
    f.arrow(25, 194, 393, 194, AXIS, 1.6)
    f.text(193, 31, "U", AXIS)
    f.text(397, 218, "x", AXIS)
    f.text(210, 220, "0", AXIS)
    f.plot(30, 390, lambda x: 194 - (x-210)**2 / 200, BLUE)
    for sign, label in [(-1, "右下がり"), (1, "右上がり")]:
        x = 210 + sign * 120
        f.line(x - 40, 122 + sign*48, x + 40, 122 - sign*48, PURPLE, 2, "5 4")
        f.dot(x, 122, BLUE, 4)
        f.text(210 + sign*79, 67, label, PURPLE)
        f.arrow(x, 194, x - sign*72, 194, RUST, 4)
        f.text(x - sign*36, 222, "F", RUST)
    f.save("potential-slope")

    f = Figure(218, "両端の高さが等しい二つの斜面")
    f.line(30, 49, 368, 49, GUIDE, 1.5, "5 4")
    f.line(30, 173, 385, 173, GUIDE, 1.5, "5 4")
    f.line(39, 49, 39, 173, AXIS)
    f.line(33, 49, 45, 49, AXIS)
    f.line(33, 173, 45, 173, AXIS)
    f.text(21, 117, "h", AXIS)
    f.line(83, 49, 355, 173, BLUE, 3)
    f.path("M83 49 Q135 173 355 173", TEAL, 3)
    f.dot(83, 49, INK, 5)
    f.dot(355, 173, INK, 5)
    f.text(83, 30, "A")
    f.text(355, 201, "B")
    f.text(275, 100, "直線の斜面", BLUE)
    f.text(128, 201, "曲がった斜面", TEAL)
    f.save("slopes")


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


def momentum():
    f = Figure(250, "台車 B が受ける力と力積")
    f.path("M70 190 L210 46 L350 190 Z", TEAL, 2, fill=PALE)
    f.line(70, 46, 210, 46, AXIS, 1.5, "4 4")
    f.line(70, 118, 350, 118, RUST, 2, "6 4")
    f.text(313, 107, "平均の力", RUST)
    f.text(210, 162, "4 N·s", TEAL)
    f.arrow(70, 200, 70, 18, AXIS, 1.6)
    f.arrow(57, 190, 398, 190, AXIS, 1.6)
    f.text(85, 24, "力 (N)", AXIS, "start")
    for force in (0, 200, 400):
        f.text(55, 196 - 0.36 * force, force, AXIS, "end")
    for time in (0, 10, 20):
        x = 70 + 14 * time
        f.line(x, 190, x, 197, AXIS)
        f.text(x, 217, time, AXIS)
    f.text(210, 242, "時間 (ms)", AXIS)
    f.save("impulse")

    f = Figure(290, "系を選び直すと同じ力が外力から内力に変わる")
    for y, left, title in [(90, 215, "B だけが系"), (228, 47, "A と B が系")]:
        f.text(20, y - 62, title, INK, "start")
        f.path(f"M{left} {y-48} H373 v96 H{left} Z", TEAL, 2, "6 5", PALE)
        for x, name, color in [(181, "A", BLUE), (239, "B", TEAL)]:
            f.dot(x, y, color, 22, "white")
            f.text(x, y + 6, name, color)
        if left == 47:
            f.arrow(158, y, 75, y, BLUE)
            f.text(115, y - 12, "内力", BLUE)
        f.arrow(262, y, 345, y, TEAL)
        f.text(305, y - 12, "外力" if left == 215 else "内力", TEAL)
    f.save("system-boundary")

    f = Figure(164, "重心は二つの質点を結ぶ線分を質量の逆比に分ける")
    f.line(48, 77, 372, 77, AXIS, 2)
    for x, name, radius, color in [(48, "A  1 kg", 17, BLUE), (372, "B  2 kg", 24, TEAL)]:
        f.dot(x, 77, color, radius)
        f.text(x, 33, name, color)
    f.text(264, 33, "重心", RUST)
    f.path("M264 77 l-10 -18 h20 Z", RUST, fill=RUST)
    for x in (48, 264, 372):
        f.line(x, 105, x, 124, AXIS)
    f.line(48, 115, 372, 115, AXIS)
    f.text(156, 146, "2 m", BLUE)
    f.text(318, 146, "1 m", TEAL)
    f.save("center-of-mass")

    f = Figure(273, "正面衝突後の運動エネルギーと反発係数")
    f.path("M65 162 H365 V225 H65 Z", PALE, fill=PALE)
    for k in (0, 1.5, 3, 4.5):
        y = 225 - 42*k
        f.line(65, y, 365, y, GUIDE, 1, "4 4")
        f.text(51, y+6, k, AXIS, "end")
    f.arrow(65, 225, 390, 225, AXIS, 1.6)
    f.arrow(65, 225, 65, 16, AXIS, 1.6)
    f.text(80, 24, "運動エネルギー (J)", AXIS, "start")
    f.text(394, 251, "e", AXIS)
    f.text(213, 201, "重心の運動", TEAL)
    f.path("M65 162 Q215 162 365 36", BLUE, 3)
    for e in (0, 0.5, 1):
        x = 65 + 300*e
        f.dot(x, 162 - 126*e**2, BLUE)
        f.text(x, 252, e, AXIS)
    f.text(205, 106, "2.25 J", BLUE)
    f.save("collision-energy")


def rotation():
    f = Figure(230, "直線運動する質点の角運動量")
    f.line(20, 55, 400, 55, AXIS, 1.6, "6 5")
    f.line(105, 183, 105, 55, RUST, 3)
    f.path("M105 70 h15 v-15", RUST)
    f.text(88, 126, "b", RUST)
    for x in (50, 255):
        f.arrow(105, 183, x, 55, BLUE)
        f.arrow(x, 55, x+110, 55, TEAL)
        f.dot(x, 55, BLUE, 6)
        f.text(x+55, 36, "p", TEAL)
    f.dot(105, 183, INK)
    f.text(105, 211, "O")
    f.text(201, 128, "r", BLUE)
    f.text(298, 188, "Lz = −bp", RUST)
    f.save("angular-momentum")

    f = Figure(236, "固定軸をもつ円板と接線方向から入射する小球")
    f.dot(270, 134, TEAL, 84, PALE)
    f.line(30, 50, 377, 50, AXIS, 1.5, "5 5")
    f.dot(53, 50, BLUE, 10)
    f.arrow(65, 50, 165, 50, BLUE)
    f.text(111, 34, "mv", BLUE)
    f.line(270, 134, 270, 50, RUST, 3)
    f.path("M256 50 v14 h14", RUST)
    f.text(288, 101, "R", RUST)
    f.dot(270, 134, INK, 6)
    f.text(250, 142, "O")
    f.dot(270, 50, BLUE, 5)
    f.text(270, 30, "付着点", BLUE)
    f.path("M310 125 A41 41 0 0 1 270 175", TEAL, 3)
    f.arrow(282, 175, 260, 175, TEAL)
    f.text(99, 143, "時計回り", TEAL)
    f.save("disk-impact")


def equilibrium():
    f = Figure(252, "位置エネルギーの谷と山での力の向き")
    f.arrow(19, 199, 399, 199, AXIS, 1.5)
    f.text(404, 221, "x", AXIS)
    f.text(23, 25, "U", AXIS)
    f.line(210, 50, 210, 199, GUIDE, 1.5, "4 4")
    points = []
    for i in range(-150, 151):
        u = i / 100
        points.append(f"{210+116*u:.2f},{199-104*(u*u-1)**2:.2f}")
    f.path("M" + " L".join(points), BLUE, 3)
    for x, name in [(94, "−a"), (210, "0"), (326, "a")]:
        f.dot(x, 95 if x == 210 else 199, BLUE)
        f.text(x, 224, name)
    for x, dx in [(47, 33), (145, -33), (193, -29), (227, 29), (275, 33), (373, -33)]:
        f.arrow(x, 73 if abs(x-210) < 30 else 133, x+dx,
                73 if abs(x-210) < 30 else 133, RUST)
    f.text(210, 38, "不安定", RUST)
    for x in (94, 326):
        f.text(x, 111, "安定", TEAL)
    f.save("equilibrium")


def gravitation():
    f = Figure(306, "質量比が二対一の二天体の重心系での軌道")
    for scale, color in [(-1, BLUE), (2, TEAL)]:
        points = []
        for i in range(181):
            u = pi * i / 90
            x = 261 + scale * 70 * (cos(u) - 0.6)
            y = 149 - scale * 56 * sin(u)
            points.append(f"{x:.2f},{y:.2f}")
        f.path("M" + " L".join(points), color, 2.5)
    f.line(40, 149, 390, 149, GUIDE, 1.5, "4 5")
    f.arrow(303, 205, 177, 37, RUST)
    f.dot(303, 205, BLUE, 10)
    f.dot(177, 37, TEAL, 7)
    f.dot(261, 149, INK, 5)
    f.text(329, 235, "天体 1", BLUE)
    f.text(137, 25, "天体 2", TEAL)
    f.text(214, 164, "重心", INK)
    f.text(268, 95, "r", RUST)
    f.text(210, 292, "重心からの距離の比は 1 対 2", AXIS)
    f.save("binary-orbits")

    f = Figure(336, "同じ近点から接線方向に異なる速さで出発する軌道")
    f.line(22, 166, 296, 166, GUIDE, 1.5, "4 5")
    for e, color, label in [(0, PURPLE, "円"), (0.5, BLUE, "楕円"),
                            (1, TEAL, "放物線"), (1.5, RUST, "双曲線")]:
        points = []
        for i in range(-600, 601):
            angle = pi*i/600
            denominator = 1 + e*cos(angle)
            if denominator <= 0:
                continue
            radius = 56*(1+e)/denominator
            x, y = 200+radius*cos(angle), 166-radius*sin(angle)
            if 14 <= y <= 318:
                points.append(f"{x:.2f},{y:.2f}")
        f.path("M" + " L".join(points), color, 2.5)
        y = 90 + e*108
        f.line(301, y, 321, y, color, 3)
        f.text(333, y+6, label, color, "start")
    f.dot(200, 166, INK, 5)
    f.text(189, 189, "O")
    f.dot(256, 166, INK, 5)
    f.text(273, 191, "P")
    f.save("orbit-types")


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


if __name__ == "__main__":
    OUTPUT.mkdir(parents=True, exist_ok=True)
    newton()
    equation()
    gravity()
    oscillations()
    energy()
    momentum()
    rotation()
    equilibrium()
    gravitation()
    vectors()
    calculus()
    line_integral()
    math_geometry()
