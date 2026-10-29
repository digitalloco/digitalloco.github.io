---
title: "ESU on real track: silent the instant the wheels are"
date: 2026-10-16
description: >-
  First test on rails rather than a test board: an ESU LokPilot 5 micro DCC, replies while moving, silence the moment pickup fails.
tags: [bench, railcom, decoders]
draft: true
---

The first decoder tested on rails rather than wired to the
station: an
[ESU LokPilot 5 micro DCC, Next18 (59828)](https://www.esu.eu/en/products/lokpilot/lokpilot-5-micro-dcc/)
on firmware 5.6.143.[^firmware] RailCom was off as delivered and on
with one CV29 bit.

**Placeholder.** This post is a draft. It is to cover:

- as delivered: RailCom off, switched on by CV29 bit 3
- what it sends: channel 1 address, channel 2 acknowledgements
- moving at step 1: replies while moving, silence the instant pickup fails
- the bad rail joint: dropouts of 57 ms to over a second, back at once after
- why that matters: for a global detector, silence means lost contact
- what is still to test (POM reads, start-up delay)
- do not publish until the silence-on-pickup-loss result is repeated
  on a circle of track rather than the short test length
- keep ESU register meanings out

[^firmware]: An old firmware: 5.6.143 is from early 2022, shipped
    with LokProgrammer 5.1.9. ESU's current release, 5.14.183
    ([May 2026](https://www.esu.eu/en/news/read-news-entry/article/lokprogrammer-software-5218-verfuegbar/)),
    is several versions on, and 5.10.166
    ([April 2024](https://www.esu.eu/en/news/read-news-entry/article/lokprogrammer-software-528-verfuegbar/3/))
    added real-speed feedback over RailCom, which this decoder
    predates.
    Results here may not hold for a decoder on current firmware.
