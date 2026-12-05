---
title: Home page project list
---

## Projects in progress

RailCom has two ends. The decoder in the locomotive answers in a
short gap after each DCC packet; a receiver in the command station
or a track detector hears that answer and works out what it says.
The RailCom projects in progress cover both ends, and one experiment
sits outside RailCom:

- **A RailCom receiver card for the DCC-EX EX-CSB1**, a bench proof
  of concept that lets the command station hear every RailCom reply
  on its track output.
- **A RailCom message decoder for the receiver end**, the software
  that turns the bytes a locomotive sends into addresses, CV values
  and status reports, written in TypeScript and in C.
- **Test vectors for that message decoder**: recorded and
  constructed RailCom byte sequences, each with the result a correct
  receiver should produce. These are not public yet; developers of a
  RailCom receiver can have them on request, by email to the address
  on the [About](/about/) page.
- **Test scenarios for the locomotive end**: test vectors that pair
  DCC packets to send to a locomotive's decoder with the RailCom
  answer the standards require it to give, to check how a decoder in
  the train behaves. These are for decoder developers, not for
  receivers, and they are now public as
  [decoder-railcom-scenarios](https://github.com/digitalloco/decoder-railcom-scenarios),
  introduced in a [blog post](/blog/2026/decoder-railcom-scenarios/).
- **A low-cost local RailCom detector**, a receiver for the track
  feed to a single section of layout rather than the whole output,
  powered from the track itself and designed for the lowest possible
  component cost.
- **Experiments in WebSocket web throttles for DCC-EX**: throttle
  pages that the command station serves itself, driven from any phone
  or desktop browser with nothing to install. The
  [first post](/blog/2026/dccex-web-throttle/) describes a proof of
  concept.

The documentation starts with an
[introduction to RailCom](/docs/railcom/introduction/), the DCC
feedback channel, and a guide to the
[RailCom standards](/docs/railcom/standards/) and which to read.

The public code is on GitHub at
[github.com/digitalloco](https://github.com/digitalloco): branches
on a fork of DCC-EX CommandStation-EX, and the decoder test
scenarios. More will follow.
