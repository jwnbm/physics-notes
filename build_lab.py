import json
from itertools import product
from pathlib import Path

from models.fall import GRAVITY, drag_distances, drag_speeds, free_fall, landing_time, terminal_speeds


ROOT = Path(__file__).resolve().parent
SAMPLES_PER_SECOND = 100


def free_fall_case(height: int, velocity: int) -> dict:
    end = landing_time(height, velocity)
    times = [step / SAMPLES_PER_SECOND for step in range(round(end * SAMPLES_PER_SECOND))]
    times.append(end)
    samples = []
    for time in times:
        position, vertical_velocity = free_fall(height, velocity, time)
        displacement = max(0, position) - height
        samples.append([time, round(displacement, 6), round(vertical_velocity, 6)])
    return {
        "samples": samples,
        "summary": f"着地 {end:.2f} s　加速度 −{GRAVITY} m/s²",
    }


def drag_case(mass: float) -> dict:
    linear, quadratic = terminal_speeds(mass)
    samples = []
    for step in range(6 * SAMPLES_PER_SECOND + 1):
        time = step / SAMPLES_PER_SECOND
        distances = drag_distances(mass, time)
        velocities = drag_speeds(mass, time)
        samples.append([time, *(round(value, 6) for value in (*distances, *velocities))])
    return {
        "samples": samples,
        "summary": f"終端速度　比例 {linear:.2f} ／ 二乗 {quadratic:.2f} m/s",
    }


def build(root: Path = ROOT) -> None:
    template = (root / "templates/fall.html.in").read_text(encoding="utf-8")
    heights = [20, 40]
    velocities = [0, 5, -5]
    masses = [1, 0.5, 2]
    labs = {
        "free-fall": {
            "title": "落下運動と速度・変位の時間変化",
            "controls": {"初期高さ (m)": heights, "初速度 (m/s)": velocities},
            "cases": {
                f"{height},{velocity}": free_fall_case(height, velocity)
                for height, velocity in product(heights, velocities)
            },
        },
        "drag": {
            "title": "空気抵抗を受ける落下運動と速度・変位の時間変化",
            "controls": {"質量 (kg)": masses},
            "cases": {str(mass): drag_case(mass) for mass in masses},
        },
    }
    output = root / "site/labs"
    output.mkdir(parents=True, exist_ok=True)
    for name, lab in labs.items():
        lab["samplesPerSecond"] = SAMPLES_PER_SECOND
        lab["hasDrag"] = name == "drag"
        data = json.dumps(lab, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        html = template.replace("{{TITLE}}", lab["title"]).replace("{{DATA}}", data)
        (output / f"{name}.html").write_text(html, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    build()
