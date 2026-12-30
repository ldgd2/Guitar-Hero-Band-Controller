"""Tests del catalogo de targets y el resolver de entornos PlatformIO."""
from suite_core.targets import (
    TARGET_CATALOG,
    TARGET_ENV_MAP,
    get_catalog_entry,
    get_target_metadata,
    list_pio_envs,
    resolve_target_env,
    validate_targets,
)


def test_catalog_has_12_firmwares():
    assert len(TARGET_CATALOG) == 12


def test_catalog_entries_have_required_fields():
    for key, entry in TARGET_CATALOG.items():
        for field in ("name", "path", "fqbn", "pio_env", "mcu", "family"):
            assert field in entry, f"{key} sin {field}"
        assert entry["path"].endswith(".ino")


def test_catalog_paths_exist():
    for key, entry in TARGET_CATALOG.items():
        resolved = get_catalog_entry(key)
        assert resolved is not None
        assert resolved["path"].exists(), f"{key}: {resolved['path']} no existe"


def test_aliases_resolve_to_real_envs():
    assert validate_targets() == []


def test_resolve_exact_alias():
    assert resolve_target_env("drum_5p_pico") == "drum_pico_usb"
    assert resolve_target_env("guitar_promicro_wireless") == "strings_promicro_wireless"


def test_resolve_heuristics():
    assert resolve_target_env("guitar pico") == "strings_pico_usb"
    assert resolve_target_env("bajo promicro inalambrico") == "strings_promicro_wireless"
    assert resolve_target_env("drum nano") == "drum_nano"


def test_metadata_classification():
    assert get_target_metadata("drum_pico_usb")["is_rp2040"] is True
    assert get_target_metadata("strings_promicro_usb")["is_promicro"] is True
    assert get_target_metadata("drum_nano")["mcu_family"] == "ATmega328P"
    assert get_target_metadata("strings_pico_wireless")["upload_type"] == "uf2_drive"


def test_list_pio_envs_covers_catalog():
    envs = set(list_pio_envs())
    for entry in TARGET_CATALOG.values():
        assert entry["pio_env"] in envs
