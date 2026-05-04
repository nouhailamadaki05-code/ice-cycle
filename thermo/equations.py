# thermo/equations.py
# Équations de Peng-Robinson (pour la théorie/rapport)
# En pratique, CoolProp les calcule automatiquement

import math

R = 8.314472  # J/(mol·K)


# ─── PENG-ROBINSON EOS ───────────────────────────────────────────────
# P = RT/(v-b) - a(T)/[v(v+b) + b(v-b)]

def pr_constants(Tc_K: float, Pc_Pa: float, omega: float):
    """Calcule les constantes a_c, b et kappa de Peng-Robinson."""
    kappa = 0.37464 + 1.54226 * omega - 0.26992 * omega**2
    a_c = 0.45724 * R**2 * Tc_K**2 / Pc_Pa
    b   = 0.07780 * R * Tc_K / Pc_Pa
    return kappa, a_c, b


def pr_alpha(T_K: float, Tc_K: float, kappa: float) -> float:
    """Fonction alpha de température de Peng-Robinson."""
    Tr = T_K / Tc_K
    return (1 + kappa * (1 - math.sqrt(Tr)))**2


def pr_pressure(T_K: float, v_molar: float,
                Tc_K: float, Pc_Pa: float, omega: float) -> float:
    """Pression calculée par Peng-Robinson (Pa)."""
    kappa, a_c, b = pr_constants(Tc_K, Pc_Pa, omega)
    alpha = pr_alpha(T_K, Tc_K, kappa)
    a = a_c * alpha
    return R * T_K / (v_molar - b) - a / (v_molar * (v_molar + b) + b * (v_molar - b))


def solve_cubic(a: float, b: float, c: float, d: float) -> list:
    """Résolution de az³ + bz² + cz + d = 0 (méthode de Cardano)."""
    p = (3*a*c - b**2) / (3*a**2)
    q = (2*b**3 - 9*a*b*c + 27*a**2*d) / (27*a**3)
    disc = q**2/4 + p**3/27
    roots = []
    if disc > 1e-10:
        A = ((-q/2) + math.sqrt(disc))**(1/3) if (-q/2 + math.sqrt(disc)) >= 0 \
            else -(( q/2 - math.sqrt(disc))**(1/3))
        B = ((-q/2) - math.sqrt(disc))**(1/3) if (-q/2 - math.sqrt(disc)) >= 0 \
            else -((q/2 + math.sqrt(disc))**(1/3))
        roots.append(A + B - b/(3*a))
    elif disc < -1e-10:
        m = 2 * math.sqrt(-p/3)
        cos_arg = max(-1, min(1, 3*q * math.sqrt(-3/p) / (2*p)))
        theta = math.acos(cos_arg) / 3
        for k in range(3):
            roots.append(m * math.cos(theta - 2*math.pi*k/3) - b/(3*a))
    else:
        roots.append(-2 * (-q/2)**(1/3) - b/(3*a))
        roots.append((-q/2)**(1/3) - b/(3*a))
    return roots


def pr_z_factors(T_K: float, P_Pa: float,
                 Tc_K: float, Pc_Pa: float, omega: float) -> list:
    """Facteurs de compressibilité Z (racines physiques de l'EOS PR)."""
    kappa, a_c, b = pr_constants(Tc_K, Pc_Pa, omega)
    alpha = pr_alpha(T_K, Tc_K, kappa)
    a = a_c * alpha
    A = a * P_Pa / (R**2 * T_K**2)
    B = b * P_Pa / (R * T_K)
    coeffs_p = -(1 - B)
    coeffs_q =  A - 3*B**2 - 2*B
    coeffs_r = -(A*B - B**2 - B**3)
    roots = solve_cubic(1, coeffs_p, coeffs_q, coeffs_r)
    return sorted([z for z in roots if z > B and z > 0])