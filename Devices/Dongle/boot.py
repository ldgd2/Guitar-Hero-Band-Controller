"""
============================================================================
BOOT.PY - USB HID Profile Configuration for Raspberry Pi Pico Dongle
============================================================================
Configures the Dongle Receiver as a native USB HID instrument controller.
Dynamically applies console profiles (PlayStation 2/3 GH, PS3/PS4 RB, PC/XBOX, Switch, Universal)
stored in 'dongle_config.json' or cycled by holding GP15 (PAIR button) on plug-in.
============================================================================
"""

import json
import usb_hid

# 1. Check if PAIR button (GP15) is held at boot to cycle console mode
button_held = False
try:
    import board
    import digitalio
    btn = digitalio.DigitalInOut(board.GP15)
    btn.direction = digitalio.Direction.INPUT
    btn.pull = digitalio.Pull.UP
    button_held = not btn.value
    btn.deinit()
except Exception:
    try:
        from machine import Pin
        btn = Pin(15, Pin.IN, Pin.PULL_UP)
        button_held = (btn.value() == 0)
    except Exception:
        button_held = False

PROFILES = ["ps3_gh", "ps4_rb", "xinput", "switch", "universal"]

# 2. Read console profile from dongle_config.json
active_profile = "ps3_gh"  # Default: PlayStation 3 & PS2 Guitar Hero Mode
config = {}
try:
    with open("dongle_config.json", "r") as f:
        config = json.load(f)
        active_profile = config.get("profile", "ps3_gh")
except Exception:
    pass

if button_held:
    # Cycle to next console profile
    try:
        idx = PROFILES.index(active_profile)
        active_profile = PROFILES[(idx + 1) % len(PROFILES)]
    except ValueError:
        active_profile = PROFILES[0]
    config["profile"] = active_profile
    try:
        with open("dongle_config.json", "w") as f:
            json.dump(config, f)
    except Exception:
        pass
    print(f"[Dongle Boot] Shortcut held! Profile cycled to: {active_profile}")
else:
    print(f"[Dongle Boot] Active profile: {active_profile}")

# --- HID REPORT DESCRIPTORS ---

# 1. Authentic PlayStation 3 / PlayStation 2 Guitar Hero HID Descriptor (RedOctane standard)
PS3_GH_REPORT_DESCRIPTOR = bytes([
    0x05, 0x01,        # Usage Page (Generic Desktop)
    0x09, 0x05,        # Usage (Gamepad)
    0xA1, 0x01,        # Collection (Application)
    0x15, 0x00,        #   Logical Minimum (0)
    0x25, 0x01,        #   Logical Maximum (1)
    0x35, 0x00,        #   Physical Minimum (0)
    0x45, 0x01,        #   Physical Maximum (1)
    0x75, 0x01,        #   Report Size (1)
    0x95, 0x10,        #   Report Count (16)
    0x05, 0x09,        #   Usage Page (Button)
    0x19, 0x01,        #   Usage Minimum (Button 1)
    0x29, 0x10,        #   Usage Maximum (Button 16)
    0x81, 0x02,        #   Input (Data,Var,Abs)
    0x05, 0x01,        #   Usage Page (Generic Desktop)
    0x09, 0x39,        #   Usage (Hat switch)
    0x15, 0x00,        #   Logical Minimum (0)
    0x25, 0x07,        #   Logical Maximum (7)
    0x35, 0x00,        #   Physical Minimum (0)
    0x46, 0x3B, 0x01,  #   Physical Maximum (315)
    0x65, 0x14,        #   Unit (Eng Rot:Degrees)
    0x75, 0x04,        #   Report Size (4)
    0x95, 0x01,        #   Report Count (1)
    0x81, 0x42,        #   Input (Data,Var,Abs,Null)
    0x75, 0x04,        #   Report Size (4) - Padding
    0x95, 0x01,        #   Report Count (1)
    0x81, 0x01,        #   Input (Const,Array,Abs)
    0x05, 0x01,        #   Usage Page (Generic Desktop)
    0x09, 0x30,        #   Usage (X - Left Stick X)
    0x09, 0x31,        #   Usage (Y - Left Stick Y)
    0x09, 0x32,        #   Usage (Z - Whammy Bar)
    0x09, 0x35,        #   Usage (Rz - Tilt)
    0x15, 0x00,        #   Logical Minimum (0)
    0x26, 0xFF, 0x00,  #   Logical Maximum (255)
    0x75, 0x08,        #   Report Size (8)
    0x95, 0x04,        #   Report Count (4)
    0x81, 0x02,        #   Input (Data,Var,Abs)
    0xC0               # End Collection
])

# 2. Nintendo Switch Gamepad Descriptor
SWITCH_REPORT_DESCRIPTOR = bytes([
    0x05, 0x01,        # Usage Page (Generic Desktop)
    0x09, 0x05,        # Usage (Gamepad)
    0xA1, 0x01,        # Collection (Application)
    0x15, 0x00,        #   Logical Minimum (0)
    0x25, 0x01,        #   Logical Maximum (1)
    0x35, 0x00,        #   Physical Minimum (0)
    0x45, 0x01,        #   Physical Maximum (1)
    0x75, 0x01,        #   Report Size (1)
    0x95, 0x10,        #   Report Count (16)
    0x05, 0x09,        #   Usage Page (Button)
    0x19, 0x01,        #   Usage Minimum (Button 1)
    0x29, 0x10,        #   Usage Maximum (Button 16)
    0x81, 0x02,        #   Input (Data,Var,Abs)
    0x05, 0x01,        #   Usage Page (Generic Desktop)
    0x09, 0x39,        #   Usage (Hat switch)
    0x15, 0x00,        #   Logical Minimum (0)
    0x25, 0x07,        #   Logical Maximum (7)
    0x35, 0x00,        #   Physical Minimum (0)
    0x46, 0x3B, 0x01,  #   Physical Maximum (315)
    0x65, 0x14,        #   Unit (Eng Rot:Degrees)
    0x75, 0x04,        #   Report Size (4)
    0x95, 0x01,        #   Report Count (1)
    0x81, 0x42,        #   Input (Data,Var,Abs,Null)
    0x75, 0x04,        #   Report Size (4) - Padding
    0x95, 0x01,        #   Report Count (1)
    0x81, 0x01,        #   Input (Const,Array,Abs)
    0x05, 0x01,        #   Usage Page (Generic Desktop)
    0x09, 0x30,        #   Usage (X)
    0x09, 0x31,        #   Usage (Y)
    0x09, 0x32,        #   Usage (Z)
    0x09, 0x35,        #   Usage (Rz)
    0x15, 0x00,        #   Logical Minimum (0)
    0x26, 0xFF, 0x00,  #   Logical Maximum (255)
    0x75, 0x08,        #   Report Size (8)
    0x95, 0x04,        #   Report Count (4)
    0x81, 0x02,        #   Input (Data,Var,Abs)
    0xC0               # End Collection
])

# 3. Universal Gamepad Descriptor (PC / Clone Hero / DirectInput / XInput)
UNIVERSAL_GAMEPAD_DESCRIPTOR = bytes([
    0x05, 0x01,        # Usage Page (Generic Desktop)
    0x09, 0x05,        # Usage (Gamepad)
    0xA1, 0x01,        # Collection (Application)
    0x85, 0x01,        #   Report ID (1)
    0x05, 0x09,        #   Usage Page (Button)
    0x19, 0x01,        #   Usage Minimum (Button 1)
    0x29, 0x10,        #   Usage Maximum (Button 16)
    0x15, 0x00,        #   Logical Minimum (0)
    0x25, 0x01,        #   Logical Maximum (1)
    0x75, 0x01,        #   Report Size (1)
    0x95, 0x10,        #   Report Count (16)
    0x81, 0x02,        #   Input (Data,Var,Abs)
    0x05, 0x01,        #   Usage Page (Generic Desktop)
    0x09, 0x30,        #   Usage (X - Whammy)
    0x15, 0x00,        #   Logical Minimum (0)
    0x26, 0xFF, 0x00,  #   Logical Maximum (255)
    0x75, 0x08,        #   Report Size (8)
    0x95, 0x01,        #   Report Count (1)
    0x81, 0x02,        #   Input (Data,Var,Abs)
    0x09, 0x31,        #   Usage (Y)
    0x81, 0x02,        #   Input (Data,Var,Abs)
    0xC0               # End Collection
])

# Configure device based on active profile
if active_profile in ("ps3_gh", "ps4_rb", "ps3_rb", "ps2", "console"):
    gamepad = usb_hid.Device(
        report_descriptor=PS3_GH_REPORT_DESCRIPTOR,
        usage_page=0x01,
        usage=0x05,
        report_ids=(0,),
        in_report_lengths=(7,),
        out_report_lengths=(0,),
    )
elif active_profile == "switch":
    gamepad = usb_hid.Device(
        report_descriptor=SWITCH_REPORT_DESCRIPTOR,
        usage_page=0x01,
        usage=0x05,
        report_ids=(0,),
        in_report_lengths=(7,),
        out_report_lengths=(0,),
    )
else:
    # xinput / universal / pc
    gamepad = usb_hid.Device(
        report_descriptor=UNIVERSAL_GAMEPAD_DESCRIPTOR,
        usage_page=0x01,
        usage=0x05,
        report_ids=(1,),
        in_report_lengths=(5,),
        out_report_lengths=(0,),
    )

usb_hid.enable((gamepad,))
print(f"[Dongle Boot] USB Profile active: {active_profile}")
