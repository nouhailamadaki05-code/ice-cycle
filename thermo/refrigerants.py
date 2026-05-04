# thermo/refrigerants.py
# Métadonnées des réfrigérants (limites de sécurité, couleurs, infos)
# Les vraies propriétés thermodynamiques viennent de CoolProp

REFRIGERANTS = {
    "R134a": {
        "name": "R134a",
        "full": "1,1,1,2-Tétrafluoroéthane",
        "coolprop_name": "R134a",
        "type": "HFC",
        "M": 102.03,
        "Tc": 374.21,   # K — température critique
        "Pc": 40.593,   # bar — pression critique
        "Tmin": -80,    # °C — limite basse sécurité
        "Tmax": 80,     # °C — limite haute sécurité
        "Pmin": 0.5,    # bar
        "Pmax": 39.0,   # bar
        "color": "#40b4dc",
        "GWP": 1430,
        "ODP": 0,
    },
    "R410A": {
        "name": "R410A",
        "full": "Mélange R32/R125 (50/50)",
        "coolprop_name": "R410A",
        "type": "HFC",
        "M": 72.585,
        "Tc": 344.51,
        "Pc": 47.684,
        "Tmin": -80, "Tmax": 60,
        "Pmin": 1.0, "Pmax": 46.0,
        "color": "#0087ff",
        "GWP": 2088, "ODP": 0,
    },
    "R290": {
        "name": "R290",
        "full": "Propane (naturel)",
        "coolprop_name": "Propane",
        "type": "Naturel",
        "M": 44.096,
        "Tc": 369.89,
        "Pc": 42.477,
        "Tmin": -90, "Tmax": 80,
        "Pmin": 0.2, "Pmax": 40.0,
        "color": "#ff6b35",
        "GWP": 3, "ODP": 0,
    },
    "R717": {
        "name": "R717",
        "full": "Ammoniac NH₃",
        "coolprop_name": "Ammonia",
        "type": "Naturel",
        "M": 17.031,
        "Tc": 405.56,
        "Pc": 113.33,
        "Tmin": -70, "Tmax": 90,
        "Pmin": 0.4, "Pmax": 110.0,
        "color": "#aa88ff",
        "GWP": 0, "ODP": 0,
    },
    "R32": {
        "name": "R32",
        "full": "Difluorométhane",
        "coolprop_name": "R32",
        "type": "HFC",
        "M": 52.024,
        "Tc": 351.26,
        "Pc": 57.82,
        "Tmin": -75, "Tmax": 65,
        "Pmin": 0.8, "Pmax": 55.0,
        "color": "#ffaa00",
        "GWP": 675, "ODP": 0,
    },
    "R600a": {
        "name": "R600a",
        "full": "Isobutane (naturel)",
        "coolprop_name": "IsoButane",
        "type": "Naturel",
        "M": 58.122,
        "Tc": 407.81,
        "Pc": 36.29,
        "Tmin": -80, "Tmax": 90,
        "Pmin": 0.1, "Pmax": 34.0,
        "color": "#ff4590",
        "GWP": 3, "ODP": 0,
    },
}

def get_refrigerant(name: str) -> dict:
    if name not in REFRIGERANTS:
        raise ValueError(f"Réfrigérant inconnu : {name}")
    return REFRIGERANTS[name]

def list_refrigerants() -> list:
    return [
        {
            "key": k,
            "name": v["name"],
            "full": v["full"],
            "type": v["type"],
            "M": v["M"],
            "color": v["color"],
            "Tmin": v["Tmin"],
            "Tmax": v["Tmax"],
            "Pmin": v["Pmin"],
            "Pmax": v["Pmax"],
        }
        for k, v in REFRIGERANTS.items()
    ]