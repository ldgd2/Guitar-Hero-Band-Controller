"""
Submodule Menu: Strings > Arduino Pro Micro
"""

from cli.utils.ui import display_menu
from cli.strings.arduino_promicro.usb import menu as usb_menu
from cli.strings.arduino_promicro.wireless import menu as wireless_menu

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["Arduino Pro Micro"]

    while True:
        options = {
            "1": ("🔌 Modo Cable USB Directo", "Gamepad USB HID nativo con latencia < 1ms"),
            "2": ("📡 Modo Inalámbrico (NRF24L01+)", "Transmisor 2Mbps emparejado al Dongle USB")
        }

        sel = display_menu("GUITARRA/BAJO - PRO MICRO (ATmega32U4)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            usb_menu.run_menu(crumbs)
        elif sel == "2":
            wireless_menu.run_menu(crumbs)
