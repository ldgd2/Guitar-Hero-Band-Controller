"""
Suite Core - nucleo compartido del Guitar Hero Band Controller.

Capa de dominio comun consumida por la GUI (gui/), el CLI interactivo (cli/)
y los hooks de PlatformIO (tools/pio_hooks/). No depende de rich, pywebview
ni PySide6: solo stdlib + pyserial + platformio (subprocess).
"""
