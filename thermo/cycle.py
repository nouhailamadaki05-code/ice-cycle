# thermo/cycle.py
# Calcul complet du cycle de réfrigération via CoolProp

import CoolProp.CoolProp as CP
from .refrigerants import get_refrigerant


def props(fluid: str, in1: str, v1: float, in2: str, v2: float, out: str) -> float:
    """Wrapper CoolProp.PropsSI avec unités SI."""
    return CP.PropsSI(out, in1, v1, in2, v2, fluid)


def calculate_cycle(
    ref_key: str,
    input_mode: str,   # 'T' ou 'P'
    val1: float,       # T_evap (°C) ou P_evap (bar)
    val2: float,       # T_cond (°C) ou P_cond (bar)
    superheat: float,  # K
    subcool: float,    # K
) -> dict:
    """
    Calcule les 4 points du cycle de réfrigération.

    Cycle standard (vapeur-compression) :
      1 → Vapeur surchauffée à basse pression  (sortie évaporateur)
      2 → Vapeur surchauffée à haute pression  (sortie compresseur)
      3 → Liquide sous-refroidi à haute pression (sortie condenseur)
      4 → Mélange biphase à basse pression     (sortie détendeur)
    """
    ref = get_refrigerant(ref_key)
    fluid = ref["coolprop_name"]

    # ── Pressions de saturation ──────────────────────────────────────
    if input_mode == "T":
        T_evap_K = val1 + 273.15
        T_cond_K = val2 + 273.15
        P_evap = props(fluid, "T", T_evap_K, "Q", 0, "P")   # Pa
        P_cond = props(fluid, "T", T_cond_K, "Q", 0, "P")   # Pa
    else:
        P_evap = val1 * 1e5   # bar → Pa
        P_cond = val2 * 1e5
        T_evap_K = props(fluid, "P", P_evap, "Q", 0, "T")
        T_cond_K = props(fluid, "P", P_cond, "Q", 0, "T")

    T_evap_C = T_evap_K - 273.15
    T_cond_C = T_cond_K - 273.15

    # ── POINT 1 : Vapeur + surchauffe à P_evap ──────────────────────
    T1_K = T_evap_K + superheat
    h1 = props(fluid, "T", T1_K, "P", P_evap, "H")   # J/kg
    s1 = props(fluid, "T", T1_K, "P", P_evap, "S")   # J/kg·K

    # ── POINT 2 : Compression isentropique (s2=s1) à P_cond ─────────
    h2s = props(fluid, "P", P_cond, "S", s1, "H")     # compression idéale
    # Températures et autres propriétés au point 2
    T2_K = props(fluid, "P", P_cond, "S", s1, "T")
    s2 = s1   # isentropique
    h2 = h2s  # η_isentropique = 100% (compresseur idéal)

    # ── POINT 3 : Liquide + sous-refroidissement à P_cond ───────────
    T3_K = T_cond_K - subcool
    h3 = props(fluid, "T", T3_K, "P", P_cond, "H")
    s3 = props(fluid, "T", T3_K, "P", P_cond, "S")

    # ── POINT 4 : Détente isenthalpique à P_evap ────────────────────
    h4 = h3   # isenthalpique
    T4_K = T_evap_K
    # Titre de vapeur
    try:
        x4 = props(fluid, "P", P_evap, "H", h4, "Q")
        x4 = max(0.0, min(1.0, x4))
    except Exception:
        x4 = 0.0
    s4 = props(fluid, "P", P_evap, "H", h4, "S")

    # ── Performances du cycle ────────────────────────────────────────
    W_comp  = (h2 - h1) / 1000   # kJ/kg
    Q_evap  = (h1 - h4) / 1000   # kJ/kg
    Q_cond  = (h2 - h3) / 1000   # kJ/kg
    COP     = Q_evap / W_comp if W_comp > 0 else 0

    # ── Formatage de la réponse ──────────────────────────────────────
    def pt(n, desc, T_K, P_Pa, h_J, s_J, x):
        return {
            "n": n,
            "desc": desc,
            "T": round(T_K - 273.15, 2),      # °C
            "P": round(P_Pa / 1e5, 4),          # bar
            "h": round(h_J / 1000, 2),          # kJ/kg
            "s": round(s_J / 1000, 4),          # kJ/kg·K
            "x": round(x, 4) if x is not None else None,
        }

    return {
        "refrigerant": ref_key,
        "T_evap": round(T_evap_C, 2),
        "T_cond": round(T_cond_C, 2),
        "P_evap": round(P_evap / 1e5, 4),
        "P_cond": round(P_cond / 1e5, 4),
        "points": [
            pt(1, "Sortie évaporateur", T1_K,  P_evap, h1, s1, None),
            pt(2, "Sortie compresseur", T2_K,  P_cond, h2, s2, None),
            pt(3, "Sortie condenseur",  T3_K,  P_cond, h3, s3, None),
            pt(4, "Sortie détendeur",   T4_K,  P_evap, h4, s4, x4),
        ],
        "performance": {
            "COP":    round(COP, 3),
            "W_comp": round(W_comp, 2),
            "Q_evap": round(Q_evap, 2),
            "Q_cond": round(Q_cond, 2),
            "x4":     round(x4, 4),
        },
    }


def build_dome(ref_key: str, n_points: int = 80) -> dict:
    """Génère les points de la courbe de saturation (cloche) pour le diagramme."""
    ref = get_refrigerant(ref_key)
    fluid = ref["coolprop_name"]

    T_triple = CP.PropsSI("Ttriple", fluid) + 5   # K
    T_crit   = CP.PropsSI("Tcrit",   fluid) - 0.5  # K

    liquid_h, liquid_P = [], []
    vapor_h,  vapor_P  = [], []

    for i in range(n_points + 1):
        T = T_triple + (T_crit - T_triple) * i / n_points
        try:
            hL = props(fluid, "T", T, "Q", 0, "H") / 1000
            hV = props(fluid, "T", T, "Q", 1, "H") / 1000
            P  = props(fluid, "T", T, "Q", 0, "P") / 1e5
            if P <= 0 or P > ref["Pc"] * 1.05:
                continue
            liquid_h.append(hL); liquid_P.append(P)
            vapor_h.append(hV);  vapor_P.append(P)
        except Exception:
            continue

    return {
        "liquidH": liquid_h, "liquidP": liquid_P,
        "vaporH":  vapor_h,  "vaporP":  vapor_P,
    }


def build_isotherms(ref_key: str, n_lines: int = 8) -> list:
    """Génère les isothermes sur le diagramme P-h."""
    ref = get_refrigerant(ref_key)
    fluid = ref["coolprop_name"]
    T_min = ref["Tmin"] + 273.15
    T_max = CP.PropsSI("Tcrit", fluid) - 5
    lines = []

    for i in range(n_lines):
        T = T_min + (T_max - T_min) * i / (n_lines - 1)
        T_C = round(T - 273.15, 0)
        try:
            P_sat = props(fluid, "T", T, "Q", 0, "P")
            hL = props(fluid, "T", T, "Q", 0, "H") / 1000
            hV = props(fluid, "T", T, "Q", 1, "H") / 1000
            P_bar = P_sat / 1e5
            lines.append({
                "T": T_C,
                "points": [
                    {"h": hL - 10, "P": P_bar},
                    {"h": hL,      "P": P_bar},
                    {"h": hV,      "P": P_bar},
                    {"h": hV + 20, "P": P_bar * 0.88},
                ],
            })
        except Exception:
            continue
    return lines


def build_isoquality(ref_key: str, qualities=None) -> list:
    """Génère les iso-titres (lignes à x constant dans la cloche)."""
    if qualities is None:
        qualities = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9]
    ref = get_refrigerant(ref_key)
    fluid = ref["coolprop_name"]
    T_min = ref["Tmin"] + 273.15
    T_max = CP.PropsSI("Tcrit", fluid) - 2
    lines = []

    for x in qualities:
        pts = []
        for i in range(31):
            T = T_min + (T_max - T_min) * i / 30
            try:
                h = props(fluid, "T", T, "Q", x, "H") / 1000
                P = props(fluid, "T", T, "Q", x, "P") / 1e5
                pts.append({"h": h, "P": P})
            except Exception:
                continue
        lines.append({"x": x, "pts": pts})
    return lines


def build_isentropes(ref_key: str, n_lines: int = 5) -> list:
    """Génère les isentropes dans la zone vapeur surchauffée."""
    ref = get_refrigerant(ref_key)
    fluid = ref["coolprop_name"]
    T_min = ref["Tmin"] + 273.15
    T_max = ref["Tmax"] + 273.15
    P_max = ref["Pmax"] * 1e5
    lines = []

    for i in range(n_lines):
        T0 = T_min + (T_max - T_min) * (i + 1) / (n_lines + 1)
        try:
            P0 = props(fluid, "T", T0, "Q", 1, "P")
            s0 = props(fluid, "T", T0, "Q", 1, "S")
            pts = []
            for j in range(16):
                P = P0 * (1.1 ** j)
                if P > P_max:
                    break
                try:
                    h = props(fluid, "P", P, "S", s0, "H") / 1000
                    pts.append({"h": h, "P": P / 1e5})
                except Exception:
                    break
            if len(pts) > 1:
                lines.append(pts)
        except Exception:
            continue
    return lines