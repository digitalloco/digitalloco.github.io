---
title: A global RailCom reader for the DCC-EX EX-CSB1
---

<!-- NOTES, NOT A PAGE. Facts saved on 12 November 2026 for a page to
     be written later. No route points at this file, so the site does
     not build or publish it. Every TODO is prose for Phil to write.
     Images are beside this file. -->

**Status: proof of concept, 12 November 2026.** This is a bench
experiment, not a product and not part of DCC-EX. It is currently a
hobby project and nothing here is for sale.

TODO: two or three sentences. What this is, who it is for, and that
it is published for information.

## What it does

TODO: one paragraph. A small card in the station's track output and
two optional firmware changes let the EX-CSB1's own ESP32 read the
raw RailCom bytes of both channels after every DCC packet, and serve
them to a PC. A global reader: it hears every decoder on the output
and does not say where on the layout a reply came from.

## The two firmware changes

Both are branches of a fork of CommandStation-EX, licensed GPL-3.0
like DCC-EX itself. Each is behind its own build switches and does
nothing unless switched on.

| Branch | What it adds |
| ------ | ------------ |
| [railcom-gates](https://github.com/digitalloco/CommandStation-EX/tree/railcom-gates) | Two outputs from the cutout timer, one per RailCom channel, each active only during that channel's window |
| [railcom-uart-reader](https://github.com/digitalloco/CommandStation-EX/tree/railcom-uart-reader) | Reads the bytes of each channel from two ESP32 UARTs, keeps them with the packet the cutout followed, and serves them over the command port |

The reader branch is built on the gates branch, and the gates branch
on [pull request 573](https://github.com/DCC-EX/CommandStation-EX/pull/573),
which fixes the timing of the cutout itself. To try all three, merge
`railcom-uart-reader` into the DCC-EX `devel` branch.

TODO: one paragraph on why two branches: the gates serve any outside
receiver; the reader serves any hardware that puts RailCom bytes on
a pin.

### Build switches

```c
#define RAILCOM_GATE_CH1 17       // GPIO: Channel 1 gate
#define RAILCOM_GATE_CH2 18       // GPIO: Channel 2 gate
#define RAILCOM_GATE_ACTIVE_LOW   // gate is low during its window
#define RAILCOM_UART_CH1 39       // GPIO: Channel 1 serial in
#define RAILCOM_UART_CH2 36       // GPIO: Channel 2 serial in
```

### Pins on the EX-CSB1

| Signal | Header pin | GPIO |
| ------ | ---------- | ---- |
| Channel 1 gate | A5 | 17 |
| Channel 1 serial in | A1 | 39 |
| Channel 2 gate | A4 | 18 |
| Channel 2 serial in | A0 | 36 |

TODO: note that these pins are used by a stacked EX-MotorShield8874,
so the card is for a bare CSB1.

### Commands

| Command | Reply |
| ------- | ----- |
| `<J RC>` | Summary line only |
| `<J RC n>` | Records from cutout number n, then the summary line |
| `<J RC n a>` | The same, only for packets to address a |
| `<C RC EMPTY ON>` / `OFF` | Include or leave out cutouts with no bytes |

A record is `<jRC seq pkt ch1 ch2 flags>`, all in hex: the cutout
number, the DCC packet, the bytes of each channel, and error flags.
The command names are provisional and not agreed with DCC-EX.

```text
<jRC 89552 033F95A9 99A5 5A99AC59A5D2 0>
<jRC 89554 033F95A9 A3AC 5A99AC5A745C 0>
```

TODO: one sentence each. The station does not decode: the bytes are
raw 4-of-8 codes for a client to decode. Poll faster than once a
second with a running locomotive, or records are lost.

## The card

TODO: describe the card. No processor; a comparator behind a sense
resistor in the track output; two gate lines in, two serial lines
out. Link to the schematic or say when it will be published.

![The hand-wired reader card, the EX-CSB1 it plugs onto, and the
station's display](../blog/global-railcom-reader-csb1/prototype-a.jpg)

## What the bench shows

The station was an EX-CSB1 running DCC-EX `devel` 5.9.22 with the
two branches merged. The decoder was a ZIMO MN150 at address 3,
running at speed step 20.

![One RailCom cutout: the rail voltage, the Channel 1 gate and data,
and the Channel 2 gate and data](./one-cutout-both-channels.png)

TODO: caption detail. Top trace is one rail to ground. Zero on the
time axis is where the Channel 1 gate closes and the Channel 2 gate
opens, not the end of the packet.

![Two cutouts 6 ms apart: one after a packet to the locomotive, with
replies, and one after an idle packet, with none](./two-cutouts.png)

### Timing

Measured over 67,618 cutouts, sampled every 256 ns. Times are in
microseconds from the end of the packet's end bit. The limits are
from RCN-217.

| Edge | Median | Range | RCN-217 |
| ---- | ------ | ----- | ------- |
| Cutout start | 28.9 | 27.7 to 29.2 | 26 to 32 |
| Channel 1 gate opens | 39.9 | 38.7 to 40.2 | -- |
| Channel 1 data, first edge | 87.8 | 86.8 to 90.6 | from 80 |
| Channel 1 data, last edge | 159.7 | 159.0 to 162.6 | by 177 |
| Channel 1 gate closes, Channel 2 gate opens | 184.8 | 183.6 to 185.1 | -- |
| Channel 2 data, first edge | 208.4 | 205.8 to 211.5 | from 193 |
| Channel 2 data, last edge | 444.2 | up to 447.7 | by 454 |
| Channel 2 gate closes | 469.8 | 468.7 to 470.0 | -- |
| Cutout end | 487.7 | 486.4 to 487.9 | 454 to 488 |

Each gate gave exactly one pulse in every cutout and none between
cutouts.

### Reading

Polled over TCP every 0.35 s for ten minutes.

| Measure | Result |
| ------- | ------ |
| Cutouts | 84,421 |
| Cutouts with RailCom bytes | 42,114 |
| Bytes that are not valid 4-of-8 codes | 0 |
| Framing or overflow errors | 0 |
| Records lost | 0 |

TODO: one paragraph. Channel 1 carried the address of locomotive 3;
Channel 2 carried dynamic data (ID 7). Replies came only after the
packets addressed to the locomotive, not after idle packets.

## Limits

TODO: write as prose or keep as a list.

- One decoder model, one station, one bench. This shows what this
  set-up did, not what every decoder does.
- Only the full configuration has run on hardware: both gates and
  both reader channels.
- The long timing and reading runs were made before a last small
  change, which stops the gates and the reader when the track's
  RailCom mode is off. That change was retested for a shorter time.
- The cutout ends at the RCN-217 limit of 488 us. This is the
  station's existing timing and these branches do not change it.
- The station does no decoding.

## Earlier posts

<!-- TODO: add /blog/2026/why-railcom/ once that post is published;
     it is still a draft. -->

- [The cutout on the DCC-EX development line](/blog/2026/csb1-cutout-devel/)

TODO: contact line, or point to the About page.
