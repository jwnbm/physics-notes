from math import cos, exp, sin, sqrt


MASS = 1.0
STIFFNESS = 4.0
DRIVE_AMPLITUDE = 1.0


def free_response(
    time: float, stiffness: float, damping: float, position: float, velocity: float
) -> tuple[float, float]:
    gamma = damping / (2 * MASS)
    delta = stiffness / MASS - gamma**2
    slope = velocity + gamma * position
    if delta < 0:
        root = sqrt(-delta)
        slow = -gamma + root
        fast = -gamma - root
        a = (position + slope / root) / 2
        u = a * exp(slow * time)
        v = (position - a) * exp(fast * time)
        return u + v, slow * u + fast * v

    if delta == 0:
        factor = position + slope * time
        derivative = slope
    else:
        omega = sqrt(delta)
        c, s = cos(omega * time), sin(omega * time)
        factor = position * c + slope * s / omega
        derivative = -position * omega * s + slope * c
    decay = exp(-gamma * time)
    return decay * factor, decay * (derivative - gamma * factor)


def steady_coefficients(
    damping: float, frequency: float, stiffness: float = STIFFNESS
) -> tuple[float, float]:
    elastic = stiffness - MASS * frequency**2
    resistive = damping * frequency
    factor = DRIVE_AMPLITUDE / (elastic**2 + resistive**2)
    return factor * elastic, factor * resistive


def forced_response(
    time: float, damping: float, frequency: float, stiffness: float = STIFFNESS
) -> tuple[float, float, float]:
    a, b = steady_coefficients(damping, frequency, stiffness)
    x, v = free_response(time, stiffness, damping, -a, -frequency * b)
    c, s = cos(frequency * time), sin(frequency * time)
    return x + a * c + b * s, v + frequency * (b * c - a * s), DRIVE_AMPLITUDE * c
