"""
Submodule Menu: Strings > Raspberry Pi Pico (RP2040)
"""

from cli.utils.ui import display_menu
from cli.strings.rp2040.usb import menu as usb_menu
from cli.strings.rp2040.wireless import menu as wireless_menu

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["Raspberry Pi Pico (RP2040)"]

    while True:
        options = {
            "1": ("🔌 Modo Cable USB Directo (1000Hz)", "Gamepad USB HID nativo ultra-rápido (< 1ms)"),
            "2": ("📡 Modo Inalámbrico (NRF24L01+)", "Transmisor SPI0 hacia el Dongle Receptor")
        }

        sel = display_menu("GUITARRA/BAJO - RASPBERRY PI PICO (RP2040)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            usb_menu.run_menu(crumbs)
        elif sel == "2":
            wireless_menu.run_menu(crumbs)
