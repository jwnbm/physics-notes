from math import cos, radians, sin


def disk_collision(angle: int, restitution: float) -> dict:
    nx, ny = cos(radians(angle)), sin(radians(angle))
    impulse = 2 * (1 + restitution) * nx
    px, py = impulse * nx, impulse * ny
    return {
        "normal": [nx, ny],
        "a": [3 - px, -py],
        "b": [px, py],
    }
