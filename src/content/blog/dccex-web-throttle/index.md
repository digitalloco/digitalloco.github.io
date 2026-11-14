---
title: "A web throttle served by the DCC-EX command station"
date: 2026-11-12
description: >-
  A proof-of-concept throttle page that a DCC-EX command station serves
  from its own firmware, so a train can be driven from any phone or
  desktop browser with nothing to install.
tags: [command-station, dcc-ex]
draft: false
---

I wrote a proof-of-concept web throttle for DCC-EX that the command
station serves itself. Open the station's address in a browser, on a
phone or a desktop, and you can drive trains with nothing to install.
DCC-EX on the ESP32 already serves a few pages of its own, such as the
roster editor, and the throttle is one more page of the same kind. The
station sends the page to the browser over plain HTTP. Once it is
loaded, the page opens a WebSocket back to the station, and sends its
commands and receives the station's updates over that, in the
station's ordinary command language.

![The throttle in a browser with two locomotives being driven: each
listed with its speed and Select, Stop and Forget buttons, an empty
roster, track power on, and a red Emergency stop all button fixed at
the foot](./two-trains.png)

## What it does

The page has six parts:

- Track power, on and off.
- Drive any locomotive by typing its address. The speed shows as a
  large figure in steps and as a percentage, and is set with a slider
  or with minus and plus buttons for single steps, alongside forward,
  reverse and stop.
- Functions F0 to F8, folded away until they are wanted.
- A list of the trains being driven, each with Select, Stop and
  Forget, so several can be run from one page.
- Names from the station's roster, with a link to the roster editor
  for adding them.
- Emergency stop for everything, fixed to the foot of the screen.

The page also keeps up with the station, so when another throttle
changes a train's speed or turns the track power off, the page shows
it.

![Driving locomotive 3: speed 31 (25 %) in large type, a slider
between minus and plus buttons, Reverse, Forward and Stop, and a
folded Functions line showing F0 on](./driving.png)

## Only a proof of concept

The point was to show that a page served by the station, with its
commands and updates over a WebSocket, can make a usable throttle, and
it does: I have
driven trains with it on an EX-CSB1 from Chrome on a Mac and from an
iPhone. A real version would need more work. The page is plain HTML
buttons and would need a proper design. The page, about 17.7 kB, is
compiled into the firmware uncompressed; a real version would keep its
pages pre-compressed on the station and send them compressed, which
saves flash and loads faster. And the page is served over plain HTTP
on the local network, so browsers mark it "Not Secure", and a phone
cannot be told to keep its screen awake while you drive, which
browsers allow only on secure pages.

The code is one commit on top of DCC-EX's development version
5.9.22, on the
[web-throttle](https://github.com/digitalloco/CommandStation-EX/tree/web-throttle)
branch of my fork, licensed GPL-3.0 like DCC-EX itself. It is not a
pull request and it is not part of DCC-EX. I hope the DCC-EX core
team will pick the idea up and build on it.
