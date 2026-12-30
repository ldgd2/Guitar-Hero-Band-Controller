"""
============================================================================
 GUITAR HERO - DEDICATED DONGLE RECEIVER (1 CONTROL : 1 DONGLE)
============================================================================
MCU: Raspberry Pi Pico (RP2040)
Radio: NRF24L01+ with voltage adapter
Display: OLED SSD1306 0.96" 128x64 I2C
IRQ: Connected to GP21 for interrupt-driven ultra-fast reception

ARCHITECTURE:
- 1:1 Dedicated Architecture 
- Universal Marriage: Can bind to any instrument (Guitar, Bass, Drums, Keys)
- Remembers married controller across power cycles (dongle_config.json)
- Dynamic Re-Pairing: Press PAIR to marry any new controller on demand
- Dedicated 1000Hz USB Gamepad polling

Author: Guitar Hero DIY Project
License: MIT
============================================================================
"""

import time
import struct
import json
import _thread
from machine import Pin, SPI, I2C
from micropython import const
import gc

# ============================================================================
# CONFIGURATION
# ============================================================================
RF_CHANNEL = const(108)

# Payload sizes
PAYLOAD_INPUT = const(2)    # 2-byte ultra-light packets
PAYLOAD_PAIRING = const(4)  # 4-byte pairing request
PAYLOAD_ACK = const(2)      # ACK payload size

# Pairing Pipe (Public discovery channel, LSB first for NRF24: 0xE8E8PAIR00)
PAIRING_PIPE = bytes([0x00, 0x49, 0x41, 0x50, 0xE8])

# Private Pipe Prefix: 0xE8E8D0 + DeviceID (16-bit)
def get_private_pipe(device_id):
    """Calculates unique 40-bit private pipe for married device (LSB first)"""
    return bytes([device_id & 0xFF, (device_id >> 8) & 0xFF, 0xD0, 0xE8, 0xE8])

# Instrument Types
INST_UNKNOWN = const(0x00)
INST_GUITAR  = const(0x01)
INST_BASS    = const(0x02)
INST_DRUM    = const(0x03)
INST_MIC     = const(0x04)
INST_KEYS    = const(0x05)

INSTRUMENT_NAMES = {
    INST_GUITAR: "GUITAR",
    INST_BASS:   "BASS",
    INST_DRUM:   "DRUM KIT",
    INST_MIC:    "MICROPHONE",
    INST_KEYS:   "KEYBOARD",
}

INSTRUMENT_DEFAULT_COLORS = {
    INST_GUITAR: 1,  # Red
    INST_BASS:   2,  # Blue
    INST_DRUM:   4,  # Magenta
    INST_MIC:    0,  # White
    INST_KEYS:   3,  # Green
}

# Timing
PAIR_HOLD_MS = const(3000)
PAIR_TIMEOUT_MS = const(30000)
DEVICE_TIMEOUT_MS = const(2500)
DISPLAY_UPDATE_MS = const(60)

# GPIO Pins
PIN_CE = const(17)
PIN_CSN = const(20)
PIN_SCK = const(18)
PIN_MOSI = const(19)
PIN_MISO = const(16)
PIN_IRQ = const(21)

PIN_SDA = const(4)
PIN_SCL = const(5)

PIN_PAIR_BTN = const(15)
PIN_LED = const(25)

# ============================================================================
# NRF24L01 REGISTERS & COMMANDS
# ============================================================================
CONFIG = const(0x00)
EN_AA = const(0x01)
EN_RXADDR = const(0x02)
SETUP_AW = const(0x03)
SETUP_RETR = const(0x04)
RF_CH = const(0x05)
RF_SETUP = const(0x06)
STATUS = const(0x07)
OBSERVE_TX = const(0x08)
RX_ADDR_P0 = const(0x0A)
RX_ADDR_P1 = const(0x0B)
TX_ADDR = const(0x10)
RX_PW_P0 = const(0x11)
FIFO_STATUS = const(0x17)
DYNPD = const(0x1C)
FEATURE = const(0x1D)

R_RX_PAYLOAD = const(0x61)
W_TX_PAYLOAD = const(0xA0)
W_ACK_PAYLOAD = const(0xA8)
FLUSH_TX = const(0xE1)
FLUSH_RX = const(0xE2)

# ============================================================================
# NRF24L01 DEDICATED DRIVER
# ============================================================================
class NRF24L01Dedicated:
    def __init__(self, spi, cs, ce, irq_pin):
        self.spi = spi
        self.cs = cs
        self.ce = ce
        self.irq = irq_pin
        self.cs.value(1)
        self.ce.value(0)
        time.sleep_ms(5)
        self._init_radio()

    def _init_radio(self):
        self._write_reg(CONFIG, 0x08)
        time.sleep_ms(5)
        self._write_reg(RF_CH, RF_CHANNEL)
        self._write_reg(RF_SETUP, 0x0F) # 2Mbps, high power
        self._write_reg(SETUP_AW, 0x03)  # 5-byte addresses
        self._write_reg(SETUP_RETR, 0x05) # 250us delay, 5 retries
        self._write_reg(EN_AA, 0x3F)     # Enable Auto-ACK
        self._write_reg(FEATURE, 0x06)   # Enable Dynamic Payload & ACK Payloads
        self._write_reg(DYNPD, 0x3F)
        self._flush_tx()
        self._flush_rx()
        self._write_reg(STATUS, 0x70)    # Clear interrupts
        # Power Up in RX mode
        self._write_reg(CONFIG, 0x0F)
        time.sleep_ms(2)

    def _write_reg(self, reg, val):
        self.cs.value(0)
        self.spi.write(bytes([0x20 | (reg & 0x1F), val]))
        self.cs.value(1)

    def _read_reg(self, reg):
        self.cs.value(0)
        self.spi.write(bytes([reg & 0x1F]))
        val = self.spi.read(1)[0]
        self.cs.value(1)
        return val

    def _write_buf(self, reg, buf):
        self.cs.value(0)
        self.spi.write(bytes([0x20 | (reg & 0x1F)]) + buf)
        self.cs.value(1)

    def _flush_tx(self):
        self.cs.value(0)
        self.spi.write(bytes([FLUSH_TX]))
        self.cs.value(1)

    def _flush_rx(self):
        self.cs.value(0)
        self.spi.write(bytes([FLUSH_RX]))
        self.cs.value(1)

    def set_rx_pipe(self, pipe, addr):
        if pipe == 0:
            self._write_buf(RX_ADDR_P0, addr)
        elif pipe == 1:
            self._write_buf(RX_ADDR_P1, addr)
        
        # Enable pipe
        en = self._read_reg(EN_RXADDR)
        self._write_reg(EN_RXADDR, en | (1 << pipe))

    def write_ack_payload(self, pipe, data):
        self.cs.value(0)
        self.spi.write(bytes([W_ACK_PAYLOAD | (pipe & 0x07)]) + data)
        self.cs.value(1)

    def start_listening(self):
        self.ce.value(1)
        time.sleep_us(130)

    def stop_listening(self):
        self.ce.value(0)

    def available(self):
        status = self._read_reg(STATUS)
        return bool(status & 0x40)

    def get_pipe_number(self):
        status = self._read_reg(STATUS)
        return (status >> 1) & 0x07

    def read_payload(self):
        self.cs.value(0)
        self.spi.write(bytes([0x60])) # Read RX payload width
        length = self.spi.read(1)[0]
        self.cs.value(1)

        if length > 32 or length == 0:
            self._flush_rx()
            self._write_reg(STATUS, 0x40)
            return None

        self.cs.value(0)
        self.spi.write(bytes([R_RX_PAYLOAD]))
        data = self.spi.read(length)
        self.cs.value(1)

        self._write_reg(STATUS, 0x40) # Clear RX interrupt
        return data

# ============================================================================
# OLED DISPLAY (SSD1306)
# ============================================================================
class SSD1306:
    def __init__(self, i2c, addr=0x3C):
        self.i2c = i2c
        self.addr = addr
        self.width = 128
        self.height = 64
        self.buffer = bytearray(self.width * self.height // 8)
        self._init()

    def _init(self):
        for cmd in [0xAE, 0xD5, 0x80, 0xA8, 0x3F, 0xD3, 0x00, 0x40,
                    0x8D, 0x14, 0x20, 0x00, 0xA1, 0xC8, 0xDA, 0x12,
                    0x81, 0xCF, 0xD9, 0xF1, 0xDB, 0x40, 0xA4, 0xA6, 0xAF]:
            self.i2c.writeto(self.addr, bytes([0x00, cmd]))

    def clear(self):
        for i in range(len(self.buffer)):
            self.buffer[i] = 0

    def text(self, s, x, y, c=1):
        import framebuf
        fb = framebuf.FrameBuffer(self.buffer, self.width, self.height, framebuf.MONO_VLSB)
        fb.text(s, x, y, c)

    def hline(self, x, y, w, c=1):
        import framebuf
        fb = framebuf.FrameBuffer(self.buffer, self.width, self.height, framebuf.MONO_VLSB)
        fb.hline(x, y, w, c)

    def show(self):
        self.i2c.writeto(self.addr, bytes([0x00, 0x21, 0, 127]))
        self.i2c.writeto(self.addr, bytes([0x00, 0x22, 0, 7]))
        for i in range(0, len(self.buffer), 32):
            self.i2c.writeto(self.addr, bytes([0x40]) + self.buffer[i:i+32])

class DisplayManager:
    def __init__(self, i2c):
        try:
            self.oled = SSD1306(i2c)
            self.available = True
        except:
            self.available = False
            print("OLED display not detected")
        self.frame = 0

    def show_startup(self):
        if not self.available: return
        self.oled.clear()
        self.oled.text("GUITAR HERO", 20, 6)
        self.oled.text("DEDICATED DONGLE", 0, 20)
        self.oled.hline(0, 36, 128)
        self.oled.text("1:1 Fast Link", 12, 46)
        self.oled.show()

    def show_status(self, is_married, device_id, inst_type, is_connected, packet_count, profile="ps3_gh"):
        if not self.available: return
        self.oled.clear()

        if not is_married:
            self.oled.text("UNPAIRED DONGLE", 6, 2)
            self.oled.hline(0, 14, 128)
            self.oled.text("Hold PAIR 3s", 16, 26)
            self.oled.text("to marry a", 24, 38)
            self.oled.text("controller", 22, 50)
            self.oled.show()
            return

        name = INSTRUMENT_NAMES.get(inst_type, "UNKNOWN")
        profile_names = {
            "ps3_gh": "PS2/PS3 GH",
            "ps4_rb": "PS3/PS4 RB",
            "xinput": "PC/XBOX",
            "switch": "SWITCH",
            "universal": "UNIVERSAL PC",
        }
        prof_label = profile_names.get(profile, "UNIVERSAL")
        self.oled.text(f"[{name}]", 4, 2)
        self.oled.text(prof_label, 60, 2)
        self.oled.hline(0, 14, 128)

        id_str = f"ID: 0x{device_id:04X}"
        self.oled.text(id_str, 0, 20)

        if is_connected:
            self.oled.text("LINK: CONECTADO", 0, 34)
            self.oled.text(f"MODO: {prof_label}", 0, 48)
        else:
            self.oled.text("LINK: BUSCANDO..", 0, 34)
            self.oled.text(f"MODO: {prof_label}", 0, 48)

        self.oled.show()

    def show_pairing(self, remaining_sec):
        if not self.available: return
        self.oled.clear()
        self.oled.text("PAIRING MODE", 16, 2)
        self.oled.hline(0, 14, 128)

        self.frame = (self.frame + 1) % 4
        dots = "." * (self.frame + 1)
        self.oled.text(f"Searching{dots}", 8, 24)
        self.oled.text("Hold PAIR on", 8, 38)
        self.oled.text(f"instrument ({remaining_sec}s)", 8, 50)
        self.oled.show()

    def show_married(self, inst_type, device_id):
        if not self.available: return
        self.oled.clear()
        self.oled.text("** MARRIED! **", 12, 4)
        self.oled.hline(0, 16, 128)
        name = INSTRUMENT_NAMES.get(inst_type, "CONTROLLER")
        self.oled.text(name, 16, 26)
        self.oled.text(f"ID: 0x{device_id:04X}", 16, 42)
        self.oled.show()

# ============================================================================
# MARRIED DEVICE PERSISTENCE
# ============================================================================
class MarriageManager:
    CONFIG_FILE = "/dongle_config.json"

    def __init__(self):
        self.is_married = False
        self.device_id = 0
        self.instrument_type = INST_UNKNOWN
        self.color_code = 1
        self.load()

    def load(self):
        self.profile = "ps3_gh"
        try:
            with open(self.CONFIG_FILE, "r") as f:
                data = json.load(f)
                self.is_married = data.get("is_married", False)
                self.device_id = data.get("device_id", 0)
                self.instrument_type = data.get("instrument_type", INST_UNKNOWN)
                self.color_code = data.get("color_code", 1)
                self.profile = data.get("profile", "ps3_gh")
        except:
            self.is_married = False

    def marry(self, device_id, instrument_type, color_code=None):
        self.is_married = True
        self.device_id = device_id
        self.instrument_type = instrument_type
        if color_code is not None:
            self.color_code = color_code
        else:
            self.color_code = INSTRUMENT_DEFAULT_COLORS.get(instrument_type, 1)

        try:
            with open(self.CONFIG_FILE, "w") as f:
                json.dump({
                    "is_married": True,
                    "device_id": self.device_id,
                    "instrument_type": self.instrument_type,
                    "color_code": self.color_code,
                    "profile": self.profile
                }, f)
        except Exception as e:
            print("Save error:", e)

    def unmarry(self):
        self.is_married = False
        try:
            with open(self.CONFIG_FILE, "w") as f:
                json.dump({"is_married": False, "profile": self.profile}, f)
        except:
            pass

# ============================================================================
# USB HID GAMEPAD & CONSOLE EMULATION
# ============================================================================
class GamepadHID:
    def __init__(self, profile="ps3_gh"):
        self.device = None
        self.profile = profile
        self._last_report = None
        try:
            import usb_hid
            for dev in usb_hid.devices:
                if hasattr(dev, 'send_report'):
                    self.device = dev
                    break
        except:
            pass

    def send_input(self, byte0, byte1=127, inst_type=INST_GUITAR):
        if not self.device:
            return

        if self.profile in ("ps3_gh", "ps4_rb", "ps3_rb", "ps2", "console"):
            # PlayStation 2, 3 & 4 Guitar Hero / Rock Band packet
            # Format: [btn_lo, btn_hi, hat, lx, ly, rx, ry]
            buttons = 0
            hat = 8  # 8 = centered

            if inst_type == INST_DRUM:
                # DRUMS (PS2/PS3/PS4 standard)
                # byte0: [Kick|Cymbal|Tom3|Tom2|Tom1|Snare|Extra|Extra]
                if byte0 & (1 << 2): buttons |= 0x2000  # Snare (Circle)
                if byte0 & (1 << 3): buttons |= 0x1000  # Tom 1 (Triangle)
                if byte0 & (1 << 4): buttons |= 0x8000  # Tom 2 (Square)
                if byte0 & (1 << 5): buttons |= 0x0400  # Tom 3 (L1)
                if byte0 & (1 << 6): buttons |= 0x4000  # Cymbal (Cross)
                if byte0 & (1 << 7): buttons |= 0x0100  # Kick Pedal (L2)
                lx, ly, rx, ry = 128, 128, 128, 128
            else:
                # GUITAR / BASS (PS2/PS3/PS4 standard)
                # byte0: [Start|Orange|Blue|Yellow|Red|Green|StrumDn|StrumUp]
                strum_up = (byte0 & 0x01)
                strum_dn = (byte0 & 0x02)
                if strum_up and not strum_dn:
                    hat = 0  # Hat UP
                    buttons |= 0x0010
                elif strum_dn and not strum_up:
                    hat = 4  # Hat DOWN
                    buttons |= 0x0040

                if byte0 & (1 << 2): buttons |= 0x4000  # Green -> Cross
                if byte0 & (1 << 3): buttons |= 0x2000  # Red -> Circle
                if byte0 & (1 << 4): buttons |= 0x1000  # Yellow -> Triangle
                if byte0 & (1 << 5): buttons |= 0x8000  # Blue -> Square
                if byte0 & (1 << 6): buttons |= 0x0400  # Orange -> L1
                if byte0 & (1 << 7): buttons |= 0x0008  # Start -> Start
                lx, ly = 128, 128
                rx = byte1  # Whammy bar directly on Right Stick X
                ry = 128

            btn_lo = buttons & 0xFF
            btn_hi = (buttons >> 8) & 0xFF
            report = bytes([btn_lo, btn_hi, hat, lx, ly, rx, ry])
        elif self.profile == "switch":
            # Nintendo Switch report: [btn_lo, btn_hi, hat, lx, ly, rx, ry]
            buttons = 0
            hat = 8
            if inst_type == INST_DRUM:
                if byte0 & (1 << 2): buttons |= 0x0004  # Snare -> A
                if byte0 & (1 << 3): buttons |= 0x0008  # Tom 1 -> X
                if byte0 & (1 << 4): buttons |= 0x0001  # Tom 2 -> Y
                if byte0 & (1 << 5): buttons |= 0x0010  # Tom 3 -> L
                if byte0 & (1 << 6): buttons |= 0x0002  # Cymbal -> B
                if byte0 & (1 << 7): buttons |= 0x0040  # Kick -> ZL
                lx, ly, rx, ry = 128, 128, 128, 128
            else:
                strum_up = (byte0 & 0x01)
                strum_dn = (byte0 & 0x02)
                if strum_up and not strum_dn:
                    hat = 0
                elif strum_dn and not strum_up:
                    hat = 4

                if byte0 & (1 << 2): buttons |= 0x0002  # Green -> B
                if byte0 & (1 << 3): buttons |= 0x0004  # Red -> A
                if byte0 & (1 << 4): buttons |= 0x0008  # Yellow -> X
                if byte0 & (1 << 5): buttons |= 0x0001  # Blue -> Y
                if byte0 & (1 << 6): buttons |= 0x0010  # Orange -> L
                if byte0 & (1 << 7): buttons |= 0x0200  # Start -> Plus
                lx, ly = 128, 128
                rx = byte1
                ry = 128

            btn_lo = buttons & 0xFF
            btn_hi = (buttons >> 8) & 0xFF
            report = bytes([btn_lo, btn_hi, hat, lx, ly, rx, ry])
        else:
            # Universal PC / DirectInput / XInput layout (Report ID 1)
            report = bytes([
                0x01,          # Report ID
                byte0,         # Buttons 1-8
                0x00,          # Buttons 9-16
                byte1,         # X Axis (Whammy: 0-255)
                127            # Y Axis (Centered)
            ])

        if report != self._last_report:
            try:
                self.device.send_report(report)
                self._last_report = report
            except:
                pass

# ============================================================================
# MAIN DEDICATED RECEIVER
# ============================================================================
class DedicatedDongle:
    def __init__(self):
        print("Starting Dedicated 1:1 Dongle...")

        self.led = Pin(PIN_LED, Pin.OUT)
        self.pair_btn = Pin(PIN_PAIR_BTN, Pin.IN, Pin.PULL_UP)
        self.irq = Pin(PIN_IRQ, Pin.IN)

        self.spi = SPI(0, baudrate=8_000_000, polarity=0, phase=0,
                       sck=Pin(PIN_SCK), mosi=Pin(PIN_MOSI), miso=Pin(PIN_MISO))
        self.cs = Pin(PIN_CSN, Pin.OUT)
        self.ce = Pin(PIN_CE, Pin.OUT)
        self.i2c = I2C(0, sda=Pin(PIN_SDA), scl=Pin(PIN_SCL), freq=400_000)

        self.radio = NRF24L01Dedicated(self.spi, self.cs, self.ce, self.irq)
        self.display = DisplayManager(self.i2c)
        self.marriage = MarriageManager()
        self.gamepad = GamepadHID(profile=self.marriage.profile)

        self.is_pairing = False
        self.pairing_start = 0
        self.pair_btn_start = 0
        self.last_packet_time = 0
        self.packet_count = 0
        self.running = True

        self._rx_queue = []
        self._queue_lock = _thread.allocate_lock()

        self.display.show_startup()
        time.sleep_ms(800)

        self.setup_listening_mode()

    def setup_listening_mode(self):
        """Configure radio: private pipe if married, else pairing pipe"""
        self.radio.stop_listening()

        if self.marriage.is_married:
            # Listen on private 1:1 pipe (0xE8E8D0 + device_id)
            private_pipe = get_private_pipe(self.marriage.device_id)
            self.radio.set_rx_pipe(1, private_pipe)

            # Preload ACK with SOLID animation + instrument color
            color = self.marriage.color_code
            ack_data = bytes([0x40 | (color & 0x0F), 0x00])
            self.radio.write_ack_payload(1, ack_data)
            print(f"Listening on private pipe for device 0x{self.marriage.device_id:04X}")
        else:
            # If not married, automatically start in pairing mode
            self.radio.set_rx_pipe(0, PAIRING_PIPE)
            print("Dongle not married. Ready for pairing.")

        self.radio.start_listening()

    def enter_pairing_mode(self):
        print("Entering pairing mode...")
        self.is_pairing = True
        self.pairing_start = time.ticks_ms()

        self.radio.stop_listening()
        self.radio.set_rx_pipe(0, PAIRING_PIPE)
        self.radio.start_listening()

    def exit_pairing_mode(self):
        print("Exiting pairing mode...")
        self.is_pairing = False
        self.setup_listening_mode()

    def _rf_task(self):
        """Ultra-fast RF Core 1 task"""
        while self.running:
            if self.radio.available():
                pipe = self.radio.get_pipe_number()
                data = self.radio.read_payload()

                if data:
                    with self._queue_lock:
                        if len(self._rx_queue) < 16:
                            self._rx_queue.append((pipe, bytes(data)))

                # Reload ACK payload for private link
                if pipe == 1 and self.marriage.is_married:
                    color = self.marriage.color_code
                    ack_data = bytes([0x40 | (color & 0x0F), 0x00])
                    self.radio.write_ack_payload(1, ack_data)

            time.sleep_us(10)

    def process_pairing_packet(self, data):
        """Handle 4-byte pairing request packet"""
        if len(data) < 4:
            return

        magic, inst_type, id_lo, id_hi = data[0], data[1], data[2], data[3]
        if magic != 0xAA:
            return

        device_id = id_lo | (id_hi << 8)
        print(f"Discovered controller: Type={inst_type}, ID=0x{device_id:04X}")

        # Choose color based on instrument type
        color_code = INSTRUMENT_DEFAULT_COLORS.get(inst_type, 1)

        # ACK response packet: [paired=1, color=color_code]
        ack_resp = bytes([0x01, color_code])
        self.radio.write_ack_payload(0, ack_resp)

        # Marry the controller!
        self.marriage.marry(device_id, inst_type, color_code)
        self.display.show_married(inst_type, device_id)
        time.sleep_ms(1200)

        # Transition to private link
        self.exit_pairing_mode()

    def process_input_packet(self, data):
        """Process 2-byte competitive input packet"""
        if len(data) < 2:
            return

        b0 = data[0]
        b1 = data[1] if len(data) > 1 else 127

        self.last_packet_time = time.ticks_ms()
        self.packet_count += 1

        # Direct 1:1 USB HID Gamepad update
        self.gamepad.send_input(b0, b1, self.marriage.instrument_type)
        self.led.toggle()

    def check_pair_button(self):
        pressed = (self.pair_btn.value() == 0)

        if pressed:
            if self.pair_btn_start == 0:
                self.pair_btn_start = time.ticks_ms()
            elif time.ticks_diff(time.ticks_ms(), self.pair_btn_start) >= PAIR_HOLD_MS:
                if not self.is_pairing:
                    self.enter_pairing_mode()
                else:
                    self.exit_pairing_mode()
                self.pair_btn_start = 0
                time.sleep_ms(400)
        else:
            self.pair_btn_start = 0

    def run(self):
        _thread.start_new_thread(self._rf_task, ())
        print("Dedicated Dongle Running!")
        last_display = 0

        while True:
            now = time.ticks_ms()

            # Check pair button
            self.check_pair_button()

            # Check pairing timeout
            if self.is_pairing:
                if time.ticks_diff(now, self.pairing_start) >= PAIR_TIMEOUT_MS:
                    self.exit_pairing_mode()

            # Process queued packets from Core 1
            with self._queue_lock:
                packets = self._rx_queue[:]
                self._rx_queue.clear()

            for pipe, data in packets:
                if pipe == 0 and self.is_pairing:
                    self.process_pairing_packet(data)
                elif pipe == 1 and self.marriage.is_married:
                    self.process_input_packet(data)

            # Update display
            if time.ticks_diff(now, last_display) >= DISPLAY_UPDATE_MS:
                is_connected = (time.ticks_diff(now, self.last_packet_time) <= DEVICE_TIMEOUT_MS) if self.last_packet_time > 0 else False
                if self.is_pairing:
                    rem = max(0, (PAIR_TIMEOUT_MS - time.ticks_diff(now, self.pairing_start)) // 1000)
                    self.display.show_pairing(rem)
                else:
                    self.display.show_status(
                        self.marriage.is_married,
                        self.marriage.device_id,
                        self.marriage.instrument_type,
                        is_connected,
                        self.packet_count,
                        self.marriage.profile
                    )
                last_display = now

            time.sleep_ms(1)
            gc.collect()

if __name__ == "__main__":
    dongle = DedicatedDongle()
    dongle.run()
