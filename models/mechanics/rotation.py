from math import cos, pi, radians, sin, sqrt

from models.mechanics.fall import GRAVITY


SLOPE_LENGTH = 3
INERTIA_FACTORS = (0, 2/5, 1/2, 1)
SEMI_MAJOR = 4
FIELD_STRENGTH = 16
ORBIT_STEPS = 720


def descent(angle, factor):
    acceleration = GRAVITY * sin(radians(angle)) / (1 + factor)
    return {
        "factor": factor,
        "acceleration": acceleration,
        "arrival": sqrt(2 * SLOPE_LENGTH / acceleration),
    }


def rolling_lab():
    return {
        "length": SLOPE_LENGTH,
        "gravity": GRAVITY,
        "cases": {
            angle: [descent(angle, factor) for factor in INERTIA_FACTORS]
            for angle in (10, 20, 30)
        },
    }


def orbit_state(e, mean_anomaly):
    anomaly = mean_anomaly
    for _ in range(12):
        correction = (anomaly - e * sin(anomaly) - mean_anomaly) / (1 - e * cos(anomaly))
        anomaly -= correction
        if abs(correction) < 1e-14:
            break
    a = SEMI_MAJOR
    b = a * sqrt(1 - e**2)
    rate = sqrt(FIELD_STRENGTH / a**3) / (1 - e * cos(anomaly))
    return [a * (cos(anomaly) - e), b * sin(anomaly),
            -a * sin(anomaly) * rate, b * cos(anomaly) * rate]


def central_force_lab():
    return {
        "axis": SEMI_MAJOR,
        "strength": FIELD_STRENGTH,
        "period": 2 * pi * sqrt(SEMI_MAJOR**3 / FIELD_STRENGTH),
        "cases": {
            str(e): [orbit_state(e, 2 * pi * i / ORBIT_STEPS) for i in range(ORBIT_STEPS + 1)]
            for e in (0, 0.3, 0.6, 0.75)
        },
    }
