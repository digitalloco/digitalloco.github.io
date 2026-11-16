---
title: "A RailCom reader card for the DCC-EX EX-CSB1"
date: 2026-11-16
description: >-
  A hand-wired card with no processor of its own lets a bare EX-CSB1
  hear both RailCom channels through the station's own ESP32. A short
  note, with a link to the full lab-book write-up.
tags: [bench, command-station, dcc-ex, railcom]
draft: false
---

I wanted a command station on which I could try the whole of
RailCom, not just read a locomotive's address, so I built a small
reader card for the DCC-EX EX-CSB1 on my bench. The card has no
processor of its own. Its front end is two comparators and one logic
chip, which turn a decoder's reply into a serial signal, and the
CSB1's own ESP32 reads both RailCom channels through two of its
hardware serial ports. Firmware changes on my fork of DCC-EX open a
gate for each channel at the right moment in the cutout and collect
the bytes that arrive.

![The hand-wired reader card on an Uno-style prototyping shield
(left), the EX-CSB1 it plugs onto (centre) and the station's
display (right)](./prototype-a.jpg)

With a ZIMO MN150 decoder, a ten-minute run received both channels
with no invalid bytes and no replies missed. In separate timing runs,
every edge I measured, of the cutout and of the decoder's replies,
was inside RCN-217's limits. That is one decoder on one bench, and it shows
what that set-up did, nothing more.

This is a proof of concept for experimenters. It is not part of
DCC-EX, and I have no plans to make boards or to publish a PCB
layout. If the idea is useful, I would expect whoever designs a
future motor card or command station board to build it in,
rather than plug a card onto a CSB1. This is currently a hobby
project and nothing here is for sale.

The [full write-up](/csb1-railcom-reader/) is a lab-book page: the
card's circuit, the firmware changes, how the bench tests were run,
the scope traces, and the limits of what was shown.
