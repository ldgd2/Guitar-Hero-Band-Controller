"""Tests de configuracion de banda y perfiles de consola."""
import json

from suite_core.config import DEFAULT_CONFIG, generate_band_config_header
from suite_core.profiles.console_profiles import (
    active_profile_header,
    get_console_profiles_list,
    get_profile_info,
)


def test_default_config_has_all_domains():
    for domain in ("radio", "drum", "strings", "dongle"):
        assert domain in DEFAULT_CONFIG


def test_header_reflects_config_values():
    cfg = json.loads(json.dumps(DEFAULT_CONFIG))
    cfg["radio"]["rf_channel"] = 42
    cfg["radio"]["auto_ack_gameplay"] = True
    header = generate_band_config_header(cfg)
    assert "#define CONFIG_RF_CHANNEL         42" in header
    assert "#define CONFIG_AUTO_ACK_GAMEPLAY  1" in header


def test_header_uses_defaults_for_missing_keys():
    header = generate_band_config_header({})
    assert "#define CONFIG_RF_CHANNEL         108" in header


def test_profiles_list_and_info():
    profiles = get_console_profiles_list()
    assert len(profiles) >= 4
    assert any(p["recommended"] for p in profiles)
    info = get_profile_info("ps3_gh")
    assert info["enum"] == "PROFILE_PS3_PS2_GH"
    assert "vid" in info


def test_profile_info_fallback():
    info = get_profile_info("nonexistent_profile")
    assert info  # cae al default ps3_gh


def test_active_profile_header_contains_enum():
    header = active_profile_header(get_profile_info("xinput"))
    assert "ACTIVE_CONSOLE_PROFILE" in header
    assert "#ifndef ACTIVE_PROFILE_H" in header
