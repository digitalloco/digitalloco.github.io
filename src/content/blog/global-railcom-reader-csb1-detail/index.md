---
title: "How the CSB1 global RailCom reader works"
date: 2026-11-10
description: >-
  The principles behind the proof-of-concept RailCom reader on a
  DCC-EX EX-CSB1: the front end, the gates, two UARTs, the measured
  timing, and what the bench run did and did not show.
tags: [bench, command-station, dcc-ex, railcom]
draft: true
---

This is the technical companion to
[a global RailCom reader on a DCC-EX EX-CSB1](/blog/2026/global-railcom-reader-csb1/),
which says why the card was built and what it showed. Here is how
it works, for anyone who wants to check the method. It is a proof
of concept on one bench, not a design to copy onto a working
station.

## The front end

A small sense resistor sits in one of the station's two track
leads. A RailCom decoder replies by drawing current pulses from the
track during the cutout, and those pulses appear as a small voltage
across the resistor, of either polarity depending on which way
round the locomotive stands. A dual comparator watches the
resistor, one half for each polarity. Both thresholds are set above
ground from the station's logic supply, so nothing on the card
needs a negative rail. The two comparator outputs are combined into
one serial signal, so the reply reads the same whichever way the
locomotive faces.

## Gates and data lines

The comparators see more than RailCom: outside the cutout the full
DCC track current flows through the same resistor. The card
therefore lets the serial signal through only while a gate is open,
and the gates come from the station, which knows exactly when each
cutout starts because it makes it. Each RailCom channel has its own
gate, its own data line and its own UART, which is where the four
connections come from: two gates from the station to the card, and
two data lines from the card to the station.

On the card, a few logic gates combine the two comparator outputs
and pass the result to one data line or the other according to
which gate is open. Any inversion the logic needs is undone in the
ESP32's UART, which can invert its input, so the card stays as
simple as possible. The station only ever reads the data lines,
never drives them.

Two UARTs are needed, not one. Channel 1 and Channel 2 are separated
by a gap shorter than one RailCom byte, so a single UART would run
the two channels' bytes together with no way to tell where one ends
and the other begins.

## Making the gates

On the ESP32 the DCC-EX development firmware already uses a hardware
timer to time the cutout. The firmware change uses the same kind of
hardware timer for the two gates, armed for every packet in the
same way as the cutout itself. Once armed they run in hardware, so
they cost the processor nothing until the next packet.

I measured them against the track signal with a PicoScope streaming
capture, eleven traces in all, taking every time from the rising
edge of the packet's end bit:

| Signal | Opens (µs) | Closes (µs) |
| ------ | ---------- | ----------- |
| Cutout | 28.9 | 487.7 |
| Channel 1 gate | 40.8 | 185.8 |
| Channel 2 gate | 185.8 | 470.8 |

The spread from one cutout to the next was about 0.1 microsecond,
and each gate opened once per cutout. The gates are deliberately a
little wider than the reply windows that
[RCN-217](/docs/railcom/standards/) sets for a decoder, so that a
reply at the edge of its window is not cut off.

## Reading the bytes

The UARTs run at RailCom's 250 kbit/s and simply collect bytes into
their hardware buffers while their gates are open. Once both gates
have closed, an interrupt that the cutout timing already provides
copies both buffers into one record, together with the packet that
caused the cutout and any framing-error flags, then clears the
UARTs for the next cutout. Nothing else in the firmware touches the
UARTs, so no byte can drift into the wrong record.

The station keeps a ring of records covering the last few seconds
and serves them, as hex, over its normal network and USB
connections. It does not decode them: decoding happens on the PC,
which is the point of the proof of concept. The station's display
shows the addresses that have answered in Channel 2 in the last
three seconds, which is the only interpretation the station makes.

## The bench run

On the bench a ZIMO MN150 at address 3 ran at a steady speed. Every
record holding bytes belonged to that locomotive's own speed packet.
Channel 1 carried its two address messages on alternate cutouts, and
Channel 2 carried one or two whole reports per cutout, never one
split across two records. The idle packets in between, half of all
cutouts, drew nothing, which is what they should do. Over ten
seconds there were no framing errors and no gaps in the record
numbers. Before the firmware read anything, the scope had already
shown that neither data line went high outside its own gate.

The firmware change also lets the station send a raw DCC packet of
up to 15 data bytes, which is enough for automatic logon
([RCN-218](/docs/railcom/standards/)). With the checksums worked out
on a PC and sent through this interface alone, the station ran the
logon sequence with the MN150: the decoder sent its maker and unique
identity, then its short information block, then confirmed its
assigned address. Each reply arrived in one record with its CRC
correct.

## What has not been tested

I have not measured the comparator thresholds against the limits in
the standard, nor tried the weakest reply a decoder may legally
send. The card has not been on real track, and it has not heard two
locomotives answering at once; with several on the track, Channel 1
will carry collisions, because every decoder sends its address
there. The reader cannot say which block a locomotive is in, and it
does not sense occupancy; that needs a detector per block. The card
also uses socket pins that the EX-MotorShield8874 needs, so on the
CSB1 it currently takes the place of that shield rather than
stacking with it.
