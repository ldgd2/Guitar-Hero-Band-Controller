#include "AnalogMux.h"

void AnalogMux::begin(uint8_t s0, uint8_t s1, uint8_t s2, uint8_t s3, uint8_t sig) {
  _s0 = s0; _s1 = s1; _s2 = s2; _s3 = s3; _sig = sig;

  pinMode(_s0, OUTPUT);
  pinMode(_s1, OUTPUT);
  pinMode(_s2, OUTPUT);
  pinMode(_s3, OUTPUT);
  selectChannel(0);
}

void AnalogMux::selectChannel(uint8_t channel) {
  digitalWrite(_s0, channel & 0x01);
  digitalWrite(_s1, (channel >> 1) & 0x01);
  digitalWrite(_s2, (channel >> 2) & 0x01);
  digitalWrite(_s3, (channel >> 3) & 0x01);
}

uint16_t AnalogMux::readChannel(uint8_t channel) {
  selectChannel(channel & 0x0F);
  delayMicroseconds(2);          // CMOS channel switching settling time
  (void)analogRead(_sig);        // Dummy read: discharges residual capacitance
  return analogRead(_sig);       // Real reading
}
