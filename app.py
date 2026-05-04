# app.py  — serveur Flask principal Ice Cycle

from flask import Flask, render_template, request, jsonify
from thermo.refrigerants import list_refrigerants, get_refrigerant
from thermo.cycle import (
    calculate_cycle,
    build_dome,
    build_isotherms,
    build_isoquality,
    build_isentropes,
)

app = Flask(__name__)


@app.route("/")
def landing():
    """Page vitrine (présentation)."""
    return render_template("landing.html")


@app.route("/app")
def simulator():
    """Simulateur log P-h et schéma d’installation."""
    refrigerants = list_refrigerants()
    return render_template("index.html", refrigerants=refrigerants)


@app.route("/api/calculate", methods=["POST"])
def api_calculate():
    """Calcule le cycle et retourne les 4 points + performances."""
    data = request.get_json()
    try:
        result = calculate_cycle(
            ref_key    = data["refrigerant"],
            input_mode = data["input_mode"],       # 'T' ou 'P'
            val1       = float(data["val1"]),       # T_evap ou P_evap
            val2       = float(data["val2"]),       # T_cond ou P_cond
            superheat  = float(data.get("superheat", 0)),
            subcool    = float(data.get("subcool",   0)),
        )
        return jsonify({"ok": True, "data": result})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 400


@app.route("/api/dome/<ref_key>")
def api_dome(ref_key):
    """Retourne la courbe de saturation (cloche) pour le diagramme."""
    try:
        dome = build_dome(ref_key)
        return jsonify({"ok": True, "data": dome})
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 400


@app.route("/api/isolines/<ref_key>")
def api_isolines(ref_key):
    """Retourne toutes les isolignes : isothermes, isentropes, iso-titres."""
    try:
        return jsonify({
            "ok": True,
            "data": {
                "isotherms":  build_isotherms(ref_key),
                "isentropes": build_isentropes(ref_key),
                "isoquality": build_isoquality(ref_key),
            },
        })
    except Exception as e:
        return jsonify({"ok": False, "error": str(e)}), 400


@app.route("/api/refrigerants")
def api_refrigerants():
    return jsonify({"ok": True, "data": list_refrigerants()})


if __name__ == "__main__":
    app.run(debug=True, port=5000)