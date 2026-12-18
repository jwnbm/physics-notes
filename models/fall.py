from math import cosh, expm1, log, sqrt, tanh


GRAVITY = 9.81
LINEAR_DRAG = 0.981
QUADRATIC_DRAG = 0.0981


def landing_time(height: float, initial_velocity: float) -> float:
    impact_speed = sqrt(initial_velocity**2 + 2 * GRAVITY * height)
    return (initial_velocity + impact_speed) / GRAVITY


def free_fall(height: float, initial_velocity: float, time: float) -> tuple[float, float]:
    position = height + initial_velocity * time - GRAVITY * time**2 / 2
    velocity = initial_velocity - GRAVITY * time
    return position, velocity


def terminal_speeds(mass: float) -> tuple[float, float]:
    weight = mass * GRAVITY
    return weight / LINEAR_DRAG, sqrt(weight / QUADRATIC_DRAG)


def drag_speeds(mass: float, time: float) -> tuple[float, float]:
    linear, quadratic = terminal_speeds(mass)
    return (
        -linear * expm1(-GRAVITY * time / linear),
        quadratic * tanh(GRAVITY * time / quadratic),
    )


def drag_distances(mass: float, time: float) -> tuple[float, float]:
    linear, quadratic = terminal_speeds(mass)
    return (
        linear * time + linear**2 / GRAVITY * expm1(-GRAVITY * time / linear),
        quadratic**2 / GRAVITY * log(cosh(GRAVITY * time / quadratic)),
    )
