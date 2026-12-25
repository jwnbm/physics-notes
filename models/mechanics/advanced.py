from math import cos, pi, radians, sin, sqrt

from models.mechanics.fall import GRAVITY as G


STEPS = 360


def integrate(rhs, initial, duration, subdivisions=6):
    dt = duration / (STEPS * subdivisions)
    y = initial

    def advance(slope, step):
        return [value + step * d for value, d in zip(y, slope)]

    yield y
    for _ in range(STEPS):
        for _ in range(subdivisions):
            a = rhs(y)
            b = rhs(advance(a, dt/2))
            c = rhs(advance(b, dt/2))
            d = rhs(advance(c, dt))
            y = advance([(i+2*j+2*k+l)/6 for i, j, k, l in zip(a, b, c, d)], dt)
        yield y


def sample(duration, func):
    return [func(duration*i/STEPS) for i in range(STEPS+1)]


def experiment(title, control, labels, unit, cases):
    return dict(title=title, control=control, labels=labels, unit=unit, cases=cases)


def case(name, duration, rows, note):
    return dict(name=name, duration=duration, rows=rows, note=note)


def projection(omega):
    t = 4*pi/omega
    return case(f"{omega} rad/s", t, sample(t, lambda s: [cos(omega*s), sin(omega*s)]),
                f"半径 1 m　周期 {t/2:.2f} s")


def pendulum(angle):
    a = radians(angle)
    w = sqrt(G)
    t = 8*pi/w
    exact = list(integrate(lambda y: [y[1], -G*sin(y[0])], [a, 0], t))
    i = next(i for i, (q, _) in enumerate(exact) if q <= 0)
    before, after = exact[i-1][0], exact[i][0]
    period = 4*(i-1+before/(before-after))*t/STEPS
    rows = [[q*180/pi, angle*cos(w*t*i/STEPS)] for i, (q, _) in enumerate(exact)]
    return case(f"{angle}°", t, rows, f"周期　非線形 {period:.3f} s　小角近似 {t/4:.3f} s")


def tunnel(offset):
    radius = 6_371_000
    w = sqrt(G/radius)
    half = sqrt(1-offset**2)
    duration = 2*pi/w
    rows = sample(duration, lambda t: [half*cos(w*t), -half*sin(w*t)])
    return case(f"{offset:g} R", duration, rows,
                f"片道 {duration/120:.1f} 分　最大速さ {half*w*radius/1000:.2f} km/s")


def turntable(omega):
    rows = sample(2, lambda t: [t*cos(omega*t), -t*sin(omega*t), omega*t])
    return case(f"{omega:g} rad/s", 2, rows, "半径 2 m　地上から見た速さ 1 m/s")


def elevator(acc):
    def motion(t):
        if t < 1:
            return [acc, acc*t, acc*t*t/2]
        if t < 3:
            return [0, acc, acc*(t-.5)]
        if t < 4:
            return [-acc, acc*(4-t), 3*acc-acc*(4-t)**2/2]
        return [0, 0, 3*acc]

    return case(f"{acc:+g} m/s²", 5, sample(5, motion),
                "質量 50 kg　静止時の垂直抗力 490.5 N")


def rod(d):
    period = 2*pi*sqrt((1/12+d*d)/(G*d))
    rows = sample(5, lambda t: [10*cos(2*pi*t/period), 10*cos(t*sqrt(G*sqrt(3)))])
    return case(f"{d:.3f} m", 5, rows, f"周期 {period:.3f} s　相当単振り子の長さ {d+1/(12*d):.3f} m")


def precession(spin):
    theta = pi/4
    rate = 2/(spin+sqrt(spin**2-4*cos(theta)))
    duration = 2*pi/rate
    def state(t):
        phi = rate*t
        lean = spin-rate*cos(theta)
        return [lean*sin(theta)*cos(phi), lean*sin(theta)*sin(phi), phi,
                (spin/.6-rate*cos(theta))*t, rate+lean*cos(theta)]
    return case(f"{spin} kg·m²/s", duration, sample(duration, state),
                f"歳差角速度 {rate:.3f} rad/s　高速近似 {1/spin:.3f} rad/s")


INERTIA = (2, 3, 4)


def euler_rhs(state):
    x, y, z, w, a, b, c = state
    i, j, k = INERTIA
    return [(j-k)*y*z/i, (k-i)*z*x/j, (i-j)*x*y/k,
            -(a*x+b*y+c*z)/2, (w*x+b*z-c*y)/2,
            (w*y+c*x-a*z)/2, (w*z+a*y-b*x)/2]


def free_body(axis):
    initial = [.03, .04, .05]
    initial[axis] = 3
    rows = list(integrate(euler_rhs, initial+[1, 0, 0, 0], 12))
    return case(["最小軸", "中間軸", "最大軸"][axis], 12, rows,
                "主慣性モーメント 2・3・4 kg·m²　外力のモーメント 0")


def descent(end):
    x, y = end-sin(end), 1-cos(end)
    curve_time = end/sqrt(G)
    line_time = sqrt(2*(x*x+y*y)/(G*y))
    def state(t):
        u = min(end, t*sqrt(G))
        ratio = min(1, t/line_time)
        return [1-cos(u), y*ratio**2, u-sin(u), x*ratio**2]
    return case(f"{end:.2f} rad", line_time, sample(line_time, state),
                f"到着　曲線 {curve_time:.3f} s　直線 {line_time:.3f} s")


def chain(mode):
    n = 16
    def basis(j, p):
        return sin(pi*j*p/n)

    def value(j, t):
        if mode:
            return basis(j, mode)*cos(20*sin(pi*mode/(2*n))*t)
        return 2/n*sum(basis(4, p)*basis(j, p)*cos(20*sin(pi*p/(2*n))*t)
                       for p in range(1, n))

    def state(t):
        values = [value(j, t) for j in range(n+1)]
        return [values[4], values[10], *values]
    label = f"モード {mode}" if mode else "点 4 を放す"
    note = f"角振動数 {20*sin(pi*mode/(2*n)):.2f} rad/s" if mode else "初速度は全点でゼロ"
    return case(label, 3.2, sample(3.2, state), note)


def experiments():
    return {
        "projection": experiment("等速円運動と単振動", "角速度", ["x", "y"], "m",
                                 [projection(w) for w in (2, 1, 4)]),
        "pendulum": experiment("大振幅の単振り子", "初期角", ["非線形", "小角近似"], "°",
                               [pendulum(a) for a in (60, 5, 30, 90)]),
        "tunnel": experiment("地球を貫くトンネル", "中心からの距離", ["位置 / R", "速度 / √(gR)"], "",
                            [tunnel(b) for b in (0, .5, .8)]),
        "turntable": experiment("回転円盤上のボール", "角速度", ["回転系 x", "回転系 y"], "m",
                               [turntable(w) for w in (2, -2, 0, 1)]),
        "elevator": experiment("エレベーターと体重計", "最初の加速度", ["加速度", "速度"], "m/s²・m/s",
                              [elevator(a) for a in (2, -2, 1)]),
        "physical-pendulum": experiment("物理振り子", "支点と重心の距離", ["棒", "最短周期の棒"], "°",
                                       [rod(d) for d in (.5, .1, 1/sqrt(12), .4)]),
        "precession": experiment("コマの歳差運動", "軸方向の角運動量", ["Lx", "Ly"], "kg·m²/s",
                                [precession(s) for s in (3, 2, 5)]),
        "intermediate-axis": experiment("中間軸のまわりの回転", "主な回転軸", ["ω₁", "ω₂", "ω₃"], "rad/s",
                                       [free_body(i) for i in (1, 0, 2)]),
        "brachistochrone": experiment("最速降下曲線", "終点の媒介変数", ["曲線の落差", "直線の落差"], "m",
                                     [descent(u) for u in (pi, 2.4, 4)]),
        "chain": experiment("多数のばねと質点", "初期変位", ["点 4", "点 10"], "cm",
                           [chain(p) for p in (0, 1, 2, 5)]),
    }
