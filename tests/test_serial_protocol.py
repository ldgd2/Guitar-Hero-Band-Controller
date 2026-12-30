"""Tests del parser del protocolo serial del firmware."""
from suite_core.hardware.protocol import SerialProtocol


def collect():
    events = []
    p = SerialProtocol()
    for name in ("hit", "button", "axis", "config", "log", "connection"):
        p.on(name, lambda *a, _n=name: events.append((_n, a)))
    return p, events


def test_hit_line():
    p, events = collect()
    p.parse_line("HIT:2:100:500")
    assert ("hit", (2, 100, 500)) in events


def test_button_line_states():
    p, events = collect()
    p.parse_line("BTN:GREEN:1")
    p.parse_line("BTN:RED:0")
    p.parse_line("BTN:START:HIGH")
    buttons = [e for e in events if e[0] == "button"]
    assert ("button", ("GREEN", True)) in buttons
    assert ("button", ("RED", False)) in buttons
    assert ("button", ("START", True)) in buttons


def test_axis_line():
    p, events = collect()
    p.parse_line("AXIS:WHAMMY:512")
    assert ("axis", ("WHAMMY", 512)) in events


def test_config_json_line():
    p, events = collect()
    p.parse_line('CFG:{"threshold": 42}')
    assert ("config", ({"threshold": 42},)) in events


def test_dev_mode_transitions():
    p, events = collect()
    assert not p.in_dev_mode
    p.parse_line("DEV_MODE:OK")
    assert p.in_dev_mode
    p.parse_line("DEV_MODE:EXIT")
    assert not p.in_dev_mode


def test_unknown_line_goes_to_log():
    p, events = collect()
    p.parse_line("algo desconocido")
    assert ("log", ("SERIAL: algo desconocido",)) in events


def test_malformed_lines_ignored():
    p, events = collect()
    p.parse_line("HIT:abc")
    p.parse_line("")
    p.parse_line("   ")
    hits = [e for e in events if e[0] == "hit"]
    assert hits == []


def test_build_command():
    p, _ = collect()
    assert p.build_command("DEV_ENTER") == b"CMD:DEV_ENTER\n"
    assert p.build_command("SET_THRESH", 3, 200) == b"CMD:SET_THRESH:3:200\n"
