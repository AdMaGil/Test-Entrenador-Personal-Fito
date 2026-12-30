"""
Comprueba si el FIT original de una actividad de Intervals.icu trae ejercicios por serie.

IMPORTANTE: repositorio público => logs públicos. Solo se imprimen nombres de
tipos de mensaje FIT, nombres de campos y recuentos. Nunca valores personales.
"""
import gzip
import io
import json
import os
import zipfile
from collections import Counter

import requests
from fitparse import FitFile

BASE = "https://intervals.icu/api/v1"
ATHLETE = os.environ.get("INTERVALS_ATHLETE_ID") or "0"
AUTH = ("API_KEY", os.environ["INTERVALS_API_KEY"])
HEADERS = {"User-Agent": "Mozilla/5.0 (adolfo-training fit inspector)"}
DAY = os.environ.get("DAY", "2026-12-23")
FROM = os.environ.get("FROM") or DAY


def notice(title, payload):
    print(f"::notice title={title}::" + json.dumps(payload, ensure_ascii=False, separators=(",", ":")))


def get(path, **params):
    return requests.get(f"{BASE}{path}", params=params, auth=AUTH, headers=HEADERS, timeout=60)


def to_fit_bytes(raw):
    if raw[:2] == b"\x1f\x8b":
        raw = gzip.decompress(raw)
    if raw[:2] == b"PK":
        z = zipfile.ZipFile(io.BytesIO(raw))
        raw = z.read(z.namelist()[0])
    return raw


def main():
    r = get(f"/athlete/{ATHLETE}/activities", oldest=FROM, newest=DAY)
    notice("activities_http", {"status": r.status_code})
    acts = r.json() if r.ok else []
    notice("tipos_del_dia", dict(Counter(a.get("type") for a in acts)))
    wanted = [a for a in acts if str(a.get("type")) in ("HIIT", "WeightTraining", "Workout", "Crossfit")] or acts
    for a in wanted[:12]:
        aid = a["id"]
        raw = None
        for path in (f"/activity/{aid}/file", f"/activity/{aid}/fit-file"):
            resp = get(path)
            notice("descarga", {"endpoint": path.split("/")[-1], "status": resp.status_code, "bytes": len(resp.content)})
            if resp.ok and resp.content:
                raw = resp.content
                break
        if not raw:
            continue
        try:
            fit = FitFile(io.BytesIO(to_fit_bytes(raw)))
            msgs = Counter()
            fields = {}
            for m in fit.get_messages():
                msgs[m.name] += 1
                if m.name in ("set", "exercise_title", "workout_step", "split", "lap") and m.name not in fields:
                    fields[m.name] = sorted(f.name for f in m if f.value is not None and not f.name.startswith("unknown"))
            notice("mensajes_fit", dict(msgs.most_common()))
            notice("campos_con_dato", fields)
            sess = list(fit.get_messages("session"))
            if sess:
                notice("session_te", {n: sess[0].get_value(n) for n in
                                      ("total_training_effect", "total_anaerobic_training_effect") })
                notice("session_campos_te", sorted(f.name for f in sess[0] if "effect" in f.name or "muscle" in f.name))
            sets = [m for m in fit.get_messages("set")]
            if sets:
                kinds = Counter(str(m.get_value("set_type")) for m in sets)
                notice("categorias", dict(Counter(f"{m.get_value('category')}/{m.get_value('category_subtype')}" for m in sets)))
                notice("sets", {"total": len(sets), "por_tipo": dict(kinds),
                                "con_category": sum(1 for m in sets if m.get_value("category") is not None),
                                "con_repeticiones": sum(1 for m in sets if m.get_value("repetitions") is not None)})
        except Exception as e:  # noqa: BLE001
            notice("error_parse", {"tipo": type(e).__name__})


if __name__ == "__main__":
    main()
