from html import escape
from math import hypot
from pathlib import Path


OUTPUT = Path(__file__).resolve().parents[2] / "site"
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

    def save(self, name, directory="math/figures"):
        folder = OUTPUT / directory
        folder.mkdir(parents=True, exist_ok=True)
        (folder / f"{name}.svg").write_text(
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
