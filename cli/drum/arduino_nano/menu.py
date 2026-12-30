"""
Submodule Menu: Drum > Arduino Nano
"""

from cli.utils.ui import display_menu
from cli.drum.arduino_nano.lgt8f328p import menu as lgt8f_menu
from cli.drum.arduino_nano.atmega import menu as atmega_menu

def run_menu(breadcrumbs=None):
    if breadcrumbs is None:
        breadcrumbs = []
    crumbs = breadcrumbs + ["Arduino Nano"]

    while True:
        options = {
            "1": ("🚀 LGT8F328P (32MHz / 12-bit ADC)", "Configuración y firmware para Arduboard de alta velocidad"),
            "2": ("⚡ ATmega328PB / ATmega32U4 (16MHz)", "Firmware para Nano tradicional y clones AVR clásicos")
        }

        sel = display_menu("BATERÍA - ARDUINO NANO (SELECCIÓN DE CHIP)", options, crumbs)

        if sel == "0":
            break
        elif sel == "1":
            lgt8f_menu.run_menu(crumbs)
        elif sel == "2":
            atmega_menu.run_menu(crumbs)
