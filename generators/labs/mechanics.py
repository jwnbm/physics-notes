import json
from itertools import product
from math import cos, hypot, pi, radians, sin, sqrt
from pathlib import Path

from models.mechanics.collision import disk_collision
from models.mechanics.advanced import experiments
from models.mechanics.rotation import central_force_lab, rolling_lab
from models.mechanics.fall import GRAVITY, drag_distances, drag_speeds, free_fall, landing_time, terminal_speeds
from models.mechanics.oscillation import (
    DRIVE_AMPLITUDE, MASS, STIFFNESS, coupled_modes, forced_response, free_response, steady_coefficients,
)


ROOT = Path(__file__).resolve().parents[2]
SAMPLES_PER_SECOND = 100


def two_body_spring() -> dict:
    cases = {}
    for a, b, k in product((1, 2, 3), (1, 2, 3), (3, 6, 12)):
        reduced_mass = a * b / (a + b)
        omega = sqrt(k / reduced_mass)
        cases[f"{a},{b},{k}"] = {
            "period": 2 * pi / omega,
            "momentumFactor": reduced_mass * omega,
        }
    phases = [pi * i / 100 for i in range(401)]
    return {
        "length": 2,
        "cases": cases,
        "wave": [[cos(phase), sin(phase)] for phase in phases],
    }


def flight_times(end: float) -> list[float]:
    times = [step / SAMPLES_PER_SECOND for step in range(round(end * SAMPLES_PER_SECOND))]
    times.append(end)
    return times


def free_fall_case(height: int, velocity: int) -> dict:
    end = landing_time(height, velocity)
    samples = []
    for time in flight_times(end):
        position, vertical_velocity = free_fall(height, velocity, time)
        displacement = max(0, position) - height
        samples.append([time, round(displacement, 6), round(vertical_velocity, 6)])
    return {
        "samples": samples,
        "mass": 1,
        "height": height,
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
        "mass": mass,
        "summary": f"終端速度　比例 {linear:.2f} ／ 二乗 {quadratic:.2f} m/s",
    }


def projectile_case(speed: int, angle: int) -> dict:
    vx = speed * cos(radians(angle))
    vy = speed * sin(radians(angle))
    end = landing_time(0, vy)
    samples = []
    for time in flight_times(end):
        height, velocity = free_fall(0, vy, time)
        state = (vx * time, max(0, height), vx, velocity)
        samples.append([time, *(round(value, 6) for value in state)])
    return {
        "samples": samples,
        "mass": 1,
        "summary": f"飛行時間 {end:.2f} s　到達距離 {vx * end:.2f} m",
    }


def spring_case(stiffness: float, damping: float, frequency: float = 0) -> dict:
    if frequency:
        amplitude = hypot(*steady_coefficients(damping, frequency, stiffness))
        summary = f"定常振幅 {amplitude:.3f} m"
    elif damping:
        critical = 2 * sqrt(MASS * stiffness)
        if damping < critical:
            summary = "不足減衰"
        elif damping == critical:
            summary = "臨界減衰"
        else:
            summary = "過減衰"
    else:
        summary = f"周期 {2 * pi * sqrt(MASS / stiffness):.2f} s"

    samples = []
    for step in range(12 * SAMPLES_PER_SECOND + 1):
        time = step / SAMPLES_PER_SECOND
        if frequency:
            state = forced_response(time, damping, frequency, stiffness)
        else:
            state = free_response(time, stiffness, damping, 1, 0)
        samples.append([time, *(round(value, 6) for value in state)])
    return {"samples": samples, "mass": MASS, "stiffness": stiffness, "summary": summary}


def spring_energy(damping: float) -> list[list[float]]:
    samples = []
    for step in range(6 * SAMPLES_PER_SECOND + 1):
        time = step / SAMPLES_PER_SECOND
        position, velocity = free_response(time, STIFFNESS, damping, 1, 0)
        potential = STIFFNESS * position**2 / 2
        kinetic = MASS * velocity**2 / 2
        samples.append([time, round(position, 7), round(potential, 7), round(kinetic, 7)])
    return samples


def resonance_curves(damping: float) -> dict:
    step = 0.005
    curves = []
    boundary = 1 / sqrt(2)
    for ratio in (0.25, boundary, 0.9):
        parameter = damping / (2 * ratio)
        omega_0 = parameter / MASS
        stiffness = parameter * omega_0
        response = []
        for i in range(round(2 / step) + 1):
            omega = i * step * omega_0
            amplitude = hypot(*steady_coefficients(damping, omega, stiffness))
            response.append(round(amplitude * omega_0 / DRIVE_AMPLITUDE, 11))
        curves.append({
            "kOverOmega0": parameter,
            "gammaOverOmega0": ratio,
            "peak": sqrt(1 - 2 * ratio**2) if ratio < boundary else None,
            "response": response,
        })
    return {"step": step, "curves": curves, "damping": damping}


def build(root: Path = ROOT) -> None:
    energy_bar = (root / "templates/mechanics/energy-bar.html.in").read_text(encoding="utf-8")
    template = (root / "templates/mechanics/fall.html.in").read_text(encoding="utf-8").replace("{{ENERGY_BAR}}", energy_bar)
    heights = [20, 40]
    velocities = [0, 5, -5]
    masses = [1, 0.5, 2]
    speeds = [20, 10, 15]
    angles = [45, 30, 60]
    stiffnesses = [4, 1, 9]
    damping_values = [0.5, 2, 4, 6]
    frequencies = [2, 1, 1.87, 3]
    drive_damping = 1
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
        "projectile": {
            "title": "放物運動",
            "controls": {"初速 (m/s)": speeds, "角度 (°)": angles},
            "cases": {
                f"{speed},{angle}": projectile_case(speed, angle)
                for speed, angle in product(speeds, angles)
            },
        },
        "harmonic": {
            "title": "単振動",
            "controls": {"ばね定数 (N/m)": stiffnesses},
            "cases": {str(k): spring_case(k, 0) for k in stiffnesses},
        },
        "damped": {
            "title": "減衰振動",
            "controls": {"抵抗係数 (kg/s)": damping_values},
            "cases": {str(b): spring_case(STIFFNESS, b) for b in damping_values},
        },
        "forced": {
            "title": "強制振動",
            "controls": {"駆動角振動数 (rad/s)": frequencies},
            "cases": {str(w): spring_case(STIFFNESS, drive_damping, w) for w in frequencies},
        },
    }
    output = root / "site/mechanics/labs"
    output.mkdir(parents=True, exist_ok=True)
    for name, lab in labs.items():
        lab["samplesPerSecond"] = SAMPLES_PER_SECOND
        lab["gravity"] = GRAVITY
        lab["kind"] = name
        data = json.dumps(lab, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        html = template.replace("{{TITLE}}", lab["title"]).replace("{{DATA}}", data)
        (output / f"{name}.html").write_text(html, encoding="utf-8", newline="\n")

    orbits = central_force_lab()
    charts = {
        "runge-lenz": orbits,
        "coupled": coupled_modes(),
        "rolling": rolling_lab(),
        "central-force": orbits,
        "two-body": two_body_spring(),
        "collision": {
            f"{angle},{step}": disk_collision(angle, step / 10)
            for angle in range(-60, 61, 5) for step in range(11)
        },
        "resonance": resonance_curves(drive_damping),
        "energy": {
            "stiffness": STIFFNESS,
            "samplesPerSecond": SAMPLES_PER_SECOND,
            "cases": {str(b): spring_energy(b) for b in (0, 0.5)},
        },
    }
    controls = (root / "templates/mechanics/rotation-controls.html.in").read_text(encoding="utf-8")
    advanced = (root / "templates/mechanics/experiment.html.in").read_text(encoding="utf-8")
    projection = (root / "templates/mechanics/axes.js").read_text(encoding="utf-8")
    for name, lab in experiments().items():
        scene = (root / f"templates/mechanics/scenes/{name}.js").read_text(encoding="utf-8")
        if name in ("precession", "intermediate-axis"):
            scene = projection + "\n" + scene
        data = json.dumps(lab, ensure_ascii=False, separators=(",", ":"), allow_nan=False)
        html = advanced.replace("{{CONTROLS}}", controls).replace("{{TITLE}}", lab["title"])
        html = html.replace("{{SCENE}}", scene).replace("{{DATA}}", data)
        (output / f"{name}.html").write_text(html, encoding="utf-8", newline="\n")
    for name, chart in charts.items():
        template = (root / f"templates/mechanics/{name}.html.in").read_text(encoding="utf-8")
        template = template.replace("{{ROTATION_CONTROLS}}", controls)
        data = json.dumps(chart, separators=(",", ":"), allow_nan=False)
        html = template.replace("{{ENERGY_BAR}}", energy_bar).replace("{{DATA}}", data)
        (output / f"{name}.html").write_text(html, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    build()
