---
title: Home page introduction
---

Hardware and firmware for digital model railways: a DCC command
station and track detectors. Work in progress.

RailCom has two ends. The decoder in the locomotive answers in a
short gap after each DCC packet; a receiver in the command station
or a track detector hears that answer and works out what it says.
The projects in progress cover both ends:

- **A RailCom receiver card for the DCC-EX EX-CSB1**, a bench proof
  of concept that lets the command station hear every RailCom reply
  on its track output. The
  [first post](/blog/2026/global-railcom-reader-csb1/) says what it
  is and what it showed.
- **A RailCom message decoder for the receiver end**, the software
  that turns the bytes a locomotive sends into addresses, CV values
  and status reports, written in TypeScript and in C.
- **Test vectors for that message decoder**: recorded and
  constructed RailCom byte sequences, each with the result a correct
  receiver should produce.
- **Test vectors for the locomotive end**: DCC packets to send to a
  locomotive's decoder, each with the RailCom answer the standards
  require it to give, to check how a decoder in the train behaves.
- **A low-cost local RailCom detector**, a receiver for the track
  feed to a single section of layout rather than the whole output,
  powered from the track itself and designed for the lowest possible
  component cost.

The documentation starts with an
[introduction to RailCom](/docs/railcom/introduction/), the DCC
feedback channel, and a guide to the
[RailCom standards](/docs/railcom/standards/) and which to read.

Source code will appear on GitHub at
[github.com/digitalloco](https://github.com/digitalloco); there is
nothing there yet.
