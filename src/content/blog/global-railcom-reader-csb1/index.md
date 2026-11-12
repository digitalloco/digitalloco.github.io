---
title: "A global RailCom reader on a DCC-EX EX-CSB1: a proof of concept"
date: 2026-11-05
description: >-
  A hand-wired card with no processor of its own, four pins and a
  small firmware change let the CSB1's ESP32 hear both RailCom
  channels after every packet. Why it was built, what it showed, and
  why it is a proof of concept only.
tags: [bench, command-station, dcc-ex, railcom]
draft: true
---

Most of what I want to learn about RailCom needs a command station
that I can see all the way into. This post is about the small card
and firmware change that gave my bench station that, what it showed,
and why it stays a bench experiment.

## Why

The station has to send any DCC packet I ask for, including the long
ones that automatic logon uses, and it has to hear every reply that
comes back, in both RailCom channels, as raw bytes, matched to the
packet that drew them. It also has to be open source, so that I can
change it when the bench asks a new question and so that anyone else
can repeat what I report here. Commercial stations that read RailCom
decode it for you and show what their makers chose to show; that is
the right thing for a layout, and the wrong thing for a test bench.

The station on my bench is a DCC-EX EX-CSB1. Its firmware is open
source, and the development line already makes the RailCom cutout,
as an [earlier post](/blog/2026/csb1-cutout-devel/) showed. What it
lacked was a way to listen.

## What was built

I built a small hand-wired card that plugs into the CSB1's
Uno-style sockets and sits in the station's track output. It is a
global detector: it hears every reply from every locomotive on that
output, without saying where on the layout a reply came from. The
[case for a global detector](/blog/2026/why-railcom/) is that it
answers questions a block detector cannot: whether the locomotive
being driven is still answering, what it reports about itself, and
what address an unknown locomotive has.

The card has no processor of its own. It turns the decoder's reply
into a logic-level serial signal, and the CSB1's own ESP32 does the
rest. Four socket pins join the two: two carry timing signals up
from the ESP32 to the card, saying when each RailCom channel's
window is open, and two carry the serial data for each channel back
down into two of the ESP32's hardware serial ports. A small change
to the station firmware drives the timing signals, collects the
bytes after every cutout and serves them to a PC.

![The hand-wired reader card on an Uno-style prototyping shield
(left), the EX-CSB1 it plugs onto (centre) and the station's
display (right)](./prototype-a.jpg)

## What it showed

On 26 October, with a ZIMO MN150 decoder at address 3 on a test
board, the station heard both channels after every packet sent to
that locomotive: the decoder's address in Channel 1, and its
temperature and speed reports in Channel 2. Over a ten-second run
every reply was matched to the packet that drew it, with no framing
errors and no lost records. Driving the same interface from a PC,
the station also ran automatic logon with the decoder from start to
finish, with every reply's checksum correct.

## What this is, and what it is not

This is a proof of concept. It shows that the station side of a
global reader can be very small: the station already makes the
cutout and knows what it has just sent, so it needs no help to find
either. It is one hand-wired card, one decoder and one bench, and
the results say what that decoder did, nothing more.

It is not a design for production, and it is not something I
would suggest anyone plugs onto their own CSB1. The CSB1 is already
a busy board: this card takes over socket pins, sits in the track
output and needs a modified firmware, and a station someone has
bought to run a layout should stay as its makers supplied it. This
one is a bench instrument, and I accept the risk to it.

I do have a full RailCom decoder running on the CSB1 on the bench,
but I would not put it into the DCC-EX firmware. DCC-EX is easier
to keep reliable when it stays simple, and a production global
reader should carry its own microcontroller to decode the replies
and hand the station only the results. The right home for that is
hardware designed for it from the start, such as a motor card with
the reader beside the output stage whose current it measures. I
currently have no plan to sell this card or to have a board made.

## Getting in touch

The firmware change was written as a proof of concept and kept
small, so that the change to the station is easy to see. If you
would like to look at it or at the card's circuit, or you are
designing a DCC-EX motor card or a future command station board and
want RailCom reading built in, I would be glad to compare notes. The
bench measurements, the front-end analysis and the decoder are all
available to talk through, and the [About page](/about/) says how to
reach me.
