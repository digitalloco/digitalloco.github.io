---
title: A RailCom reader card for the DCC-EX EX-CSB1
---

<!-- Unlisted page, served at /csb1-railcom-reader/ by
     src/pages/csb1-railcom-reader.astro. Not linked from the home
     page or any post. -->

**Status: a lab-book page, November 2026.** This page records a
proof-of-concept bench experiment as it stands: what was built, how
it was tested and what it did. It is for experimenters only. It is
not an engineered design, it is not a build guide, and nothing on it
is meant for manufacture.

In short: one hand-wired card on a bare EX-CSB1, read by the
station's own ESP32, received both RailCom channels from a ZIMO
MN150 decoder for ten minutes with no invalid bytes and no lost
records, and every measured edge, of the cutout and of the decoder's
replies, was inside RCN-217's limits. The front end is two
comparators and one logic chip, and it works only because of the way
the CSB1's motor driver makes the cutout. One decoder on one bench
proves little, and the [limits](#limits) are set out below.

![The hand-wired reader card on an Uno-style prototyping shield
(left), the EX-CSB1 it plugs onto (centre) and the station's
display (right)](./bench.jpg)

The card is built as a plug-on daughter card for the CSB1, simply
because that was the quickest way to try the idea on the bench. I do
not intend it to become a daughter-card product: I have no plans to
make boards or to publish a PCB layout. If the idea is useful, I would
expect it to be built into a future motor card or command station
board instead. It is not part of DCC-EX. This is currently a hobby
project and nothing here is for sale.

Everything on this page is given as it stands, with no warranty of
any kind. The card has had no safety, EMC or regulatory assessment.
Anyone who builds, changes, uses or sells anything based on it does
so entirely at their own risk and is responsible for the result.

## Why build it

I wanted a full command station on which I could try the whole of
RailCom, not just read a locomotive's address. On this bench a bare
DCC-EX EX-CSB1, with no motor shield stacked on it, turned out to be
enough, given one small hand-wired card, two optional firmware
branches and two pull requests to DCC-EX, both since merged into
its development line: PR 573 corrects cutouts that started early or
one bit late, and PR 574 allows longer packets. Some bench tests
also used one further bench-only change, described under
[How the bench tests were run](#how-the-bench-tests-were-run). With
this set-up I can see a locomotive's address, the live values it
reports while it runs, its replies to POM and XPOM reads and writes
of configuration variables on the main track, and the whole DCC-A
automatic logon.

No new DCC-EX command is needed to send the test packets. The
existing `<M>` command sends a raw DCC packet, so the program
running a test builds each command and sends it as bytes; the longer
DCC-A and XPOM packets need PR 574. Reading the replies back uses
the new `<J RC>` commands described below.

The card and the `<J RC>` commands that read it have been enough to
test every RailCom feature supported by the two commercial decoders
I have tried so far: a ZIMO MN150 and an ESU decoder running old
firmware. That old firmware limited what could be tested with the
ESU decoder, so no results from it are given. Every result on this
page is from the MN150.

A second aim was to see how simple the front end could be. It came
down to two comparators with no negative supply.

The work follows the published RailCommunity standards, not RCN-217
alone: RCN-210 to RCN-214 for the DCC side, RCN-217 for RailCom
itself, RCN-218 for DCC-A and RCN-225 for configuration variables.
The full list, with editions, is at the [end of this
page](#standards).

## How it fits together

The card sits in the station's track output and turns the RailCom
replies into two logic-level serial lines, one per RailCom channel.
The station's own ESP32 opens a gate for each channel at the right
moment in the cutout, reads each line on its own serial port, and
keeps what it hears in a ring of records. A program on the network
reads that ring and does the decoding.

It is a global reader: it hears every decoder on the station's track
output, but it cannot say where on the layout a reply came from.

```text
  track output
       |
  card: sense, comparator, two gates
       |                 ^
  Ch1 and Ch2 serial     | Ch1 and Ch2 gates
       v                 |
  EX-CSB1 ESP32: two UARTs, cutout timer
       |
  ring buffer, one record per cutout
       |
  <J RC> commands over the network
       |
  message decoder, running outside the station
```

## The card

The card, shown in the photo at the top of the page, is hand-wired
on an Uno-style prototyping shield and plugs straight onto the CSB1.
It has no processor of its own, no opto-isolator and no negative
supply. A pair of comparators turns the small RailCom reply current
into a logic level, and two gate signals from the station decide
which serial line that level reaches.

The card shares its ground with the CSB1, which the station's motor
driver makes possible, as [The front end](#the-front-end) explains.
There is nothing to isolate, so there is no isolated supply, and the
comparators run from the station's own supplies.

The schematic below shows the card's comparator circuit, simplified
for this page. Decoupling and the comparator input protection are
not drawn, and the notes on the sheet say so. The card has the input
protection that mattered on the bench, described under
[The front end](#the-front-end), but a real design needs more, which
is one reason this is a proof of concept and not an engineered
design.
The comparators' reference voltage is taken straight from the 3.3 V
supply, on the drawing and on the card. A finished design would use
a proper voltage reference instead.

[![Simplified schematic of the reader card: a sense resistor in the
track feed with two Schottky diodes across it, a reference divider
from 3.3 V on each end, two LM393 comparators, and a 74HC02
combining the comparator outputs with the two gate signals into the
Channel 1 and Channel 2 serial
lines](/csb1-railcom-reader/simplified-circuit.png)](/csb1-railcom-reader/simplified-circuit.png)

[Open the schematic full size](/csb1-railcom-reader/simplified-circuit.png)
in its own page to read the values and notes.

On the drawing, each comparator's output goes high while reply
current flows in its direction. The 74HC02 holds four NOR logic
gates. One NOR combines the two comparator outputs, so the rest of
the circuit does not depend on which way round the decoder sits on
the track; its output is low while reply current flows. A further
NOR for each channel passes that signal, inverted again, to the
channel's serial line only while the station holds the channel's
gate signal low, and a pull-up holds the gate signal high, which is
closed, when nothing drives it. A serial line is therefore high
while reply current flows, the opposite of a normal serial line, and
the ESP32 inverts it at its input.

The card uses four of the CSB1's socket pins:

| Signal | Socket pin | ESP32 GPIO |
| ------ | ---------- | ---------- |
| Channel 1 gate | A5 | 17 |
| Channel 1 serial in | A1 | 39 |
| Channel 2 gate | A4 | 18 |
| Channel 2 serial in | A0 | 36 |

A stacked EX-MotorShield8874 also uses these pins, so the card is for
a bare CSB1 only. Wiring to a CSB1's pins can damage it, and a
station bought to run a layout should stay as its makers supplied
it.

## The front end

The track current passes through R1, a 1.8 Ω sense resistor between
the station's output and the layout. The CSB1 drives the track from
a DRV8874 H-bridge, and it makes the cutout by putting the bridge
into brake: both low-side transistors turn on and short the two
rails together at the station's ground. So during the cutout the
only current through R1 is the decoder's RailCom reply, a few tens
of milliamps, flowing one way or the other depending on how the
decoder sits on the track.

Each comparator watches one direction. Its reference is a divider,
100 kΩ from 3.3 V over 442 Ω, whose lower end sits on one end of R1,
so during the cutout the reference is
3.3 V × 442 Ω / (100 kΩ + 442 Ω) = 14.5 mV above that end of the
resistor. The comparator's other input is the far end of R1, and its
output goes high once the drop across R1 passes 14.5 mV, which is
14.5 mV / 1.8 Ω = 8.1 mA in its direction. The second comparator is
the same circuit with the ends of R1 swapped. The card as built has
two 220 Ω resistors in series in place of each 442 Ω, which gives
8.0 mA.

The calculated threshold, about 8 mA, is at the centre of the 6 to
10 mA band that RCN-217 sets for a detector. It has not been
measured, and the LM393's offset alone, up to 5 mV, is worth 2.8 mA
across 1.8 Ω, so a card built this way could fall outside the band.
On the bench that uncertainty made no difference: the reply from the
ZIMO MN150 decoder used for the tests, measured with the
oscilloscope across R1, was about 29 mA, several times the
threshold.

No negative supply is needed. Each comparator switches with both of
its inputs within about 15 mV of 0 V, the bottom of the LM393's input
range. Past the threshold, in one direction of reply, the layout end
of R1 goes on down to a few tens of millivolts below ground as the
pulse reaches full size. Each comparator has one input connected to
that end, and that input goes below ground with it. The LM393's
datasheet does not specify the offset with an input there, but the
LM393 does give a correct output as long as its other input stays in
range. In each comparator the other input is on the station end of
R1, within 15 mV of 0 V.

The 100 kΩ resistors might be expected to pull the track up towards
3.3 V. They do not. Each passes
3.3 V / 100 kΩ = 33 µA into a node that the motor driver holds near
0 V through a fraction of an ohm, so the node moves by microvolts.
The 33 µA that flows through R1 shifts the threshold by 0.4 % of
8 mA. Only when the station switches its track output off and the
driver releases the track do the dividers lift the rails towards
3.3 V, and then there is nothing to read.

So this simple front end works only because of what the DRV8874 does
in the cutout. The bridge holds both rails at the station's ground,
so the sense resistor sits at ground too, and a divider from the
3.3 V supply and a single-supply comparator on that same ground are
enough. A station or booster that makes its cutout another way, or a
detector that does not share the bridge's ground, would need a
different front end.

I have not found this arrangement, a divider from the positive
supply riding on the sense resistor, in the published detector
designs I have looked at. The nearest ones bias both comparator
inputs instead.

Outside the cutout R1 carries the full DCC current, and the two
Schottky diodes across it clamp the drop to about half a volt in
either direction. A RailCom reply drops only about 50 mV across R1,
far too little to turn the diodes on, so they take almost none of
the reply current. With the full current flowing the comparator
outputs mean nothing, and the gates, described next, keep that off
the serial lines.

The clamp also lets an end of R1 go about half a volt below ground
while the full current flows, which is beyond the LM393's input
rating. The input protection on the card is there for that case, and
it is not fully engineered or tested. Other protection is needed in
a real design: transients on the rails, for example, have not been
considered at all.

## The two gates

A RailCom cutout has two windows. Channel 1 comes first and is
short; Channel 2 follows and is longer. The `railcom-gates` branch
changes the station's cutout code to drive two outputs from the same
ESP32 timer that makes the cutout itself, so each gate opens and
closes at a fixed point in every cutout. The Channel 1 gate is open
from about 40 to 185 µs after the end of the packet, and the
Channel 2 gate from about 185 to 470 µs.

There are two gates rather than one because, on a global reader,
Channel 1 is often unreadable. Every locomotive on the output may
answer in Channel 1 at once, and their replies collide. With a gate
and a serial port for each channel, a collision or a framing error
in the Channel 1 window cannot run into Channel 2: each port starts
clean in its own window, and Channel 2, where a decoder answers only
when it is addressed, stays readable.

From this work I believe that a reader built on hardware serial
ports, if it empties them only once, after the cutout, needs a
separate port for each channel. Bytes read that way carry no times,
so with one port for the whole cutout the only way to tell Channel 1
bytes from Channel 2 bytes is to count them: the first two are
Channel 1. That fails just when it matters, because several
locomotives sending their addresses together can leave no bytes in
Channel 1, or one, or three, and then nothing marks where Channel 2
begins.

Channel 1 still matters. Besides locomotive addresses, it is the
only place where an accessory decoder's service request names its
sender, so a reader that dropped Channel 1 altogether would lose
that.

## Inside the station: the ring buffer

The serial ports and the network side of the station never talk to
each other directly. At the end of every cutout, the station writes
one record into a ring of 512 records, which holds between three
and four seconds of cutouts at the 140 or so a second seen on the
bench. The network side only
ever reads the ring, so a slow or absent client cannot disturb
reception.

Each record holds the cutout's sequence number, the DCC packet that
the cutout followed, the raw bytes of Channel 1, the raw bytes of
Channel 2, and error flags. The station does not decode anything:
the bytes are the raw 4-of-8 codes that RCN-217 defines, left for the
client to decode.

| Command | Reply |
| ------- | ----- |
| `<J RC>` | Summary line only |
| `<J RC n>` | Records from cutout number n onwards, then the summary line |
| `<J RC n a>` | The same, only for packets to address a |
| `<C RC EMPTY ON>` / `OFF` | Include or leave out cutouts with no bytes; off at start-up |

A record is `<jRC seq pkt ch1 ch2 flags>`, with the cutout number in
decimal and the other fields in hex. The summary line,
`<jRC* first last empty dropped>`, gives the oldest record still
held, the next number to ask for, how many cutouts in the range
asked for had no bytes, and how many records were asked for but had
already been overwritten. A client sends `<J RC n>` with n set to
the `last` from the previous reply, so if a record is ever missed,
the `dropped` count says so. On the bench the client polled once a
second or faster. The command names are provisional
and have not been agreed with DCC-EX.

## How the bench tests were run

The bench tests were run by an AI assistant. It built the firmware,
loaded it onto the station and sent the commands to DCC-EX, and
during each run it read the station's own reports together with a
continuous capture from a PicoScope mixed-signal oscilloscope, using
the analogue channels and four of the logic inputs, over runs
lasting many minutes rather than seconds. Some tests used a second
bench build of the station, with one more small change so that a raw
packet can be repeated on the track a set number of times. I checked
the work by hand with the PicoScope, and end to end with test
scenarios that send DCC commands and compare the RailCom replies with
the replies expected. Those scenarios are the locomotive-end test
vectors listed under [Companion projects](#companion-projects), and
running them was part of validating the hardware as well: no corrupt
replies were seen through the card.

![The bench the assistant drove: the PicoScope with its logic leads
on the reader card, the decoder on a test stand, and the station's
display](./bench-instruments.jpg)

The continuous capture made it possible to check the timing and the
content of the DCC traffic and the RailCom traffic for every cutout
and every message,
across tens of thousands of cutouts in a run, rather than by looking
at a few traces by eye. The figures in the next section come from
those runs.

## What the bench shows

The station was an EX-CSB1 running the DCC-EX development line,
version 5.9.22, with PR 573, PR 574 and the two branches listed
under [Public resources](#public-resources). Both that build and the
packet-repeat build were used for the runs below. The decoder was a
ZIMO MN150 at address 3, running at speed step 20.

![One RailCom cutout: the rail voltage, the Channel 1 gate and data,
and the Channel 2 gate and data](./one-cutout-both-channels.png)

In this picture of one cutout the top trace is one rail measured to
ground.
Zero on the time axis is the moment the Channel 1 gate closes and
the Channel 2 gate opens, not the end of the packet.

![Two cutouts 6 ms apart: one after a packet to the locomotive, with
replies, and one after an idle packet, with none](./two-cutouts.png)

### Timing

The timing was measured in one run of 67,618 cutouts, sampled every
256 ns. For the automated runs the oscilloscope captured
continuously; for the checks by hand it was triggered on the low
period of the cutout. Times are in microseconds from the end of the
packet's end bit, and the limits are from RCN-217.

| Edge | Median | Range | RCN-217 |
| ---- | -----: | ----- | ------- |
| Cutout start | 28.9 | 27.7 to 29.2 | 26 to 32 |
| Channel 1 gate opens | 39.9 | 38.7 to 40.2 | -- |
| Channel 1 data, first edge | 87.8 | 86.8 to 90.6 | from 80 |
| Channel 1 data, last edge | 159.7 | 159.0 to 162.6 | by 177 |
| Channel 1 gate closes, Channel 2 gate opens | 184.8 | 183.6 to 185.1 | -- |
| Channel 2 data, first edge | 208.4 | 205.8 to 211.5 | from 193 |
| Channel 2 data, last edge | 444.2 | up to 447.7 | by 454 |
| Channel 2 gate closes | 469.8 | 468.7 to 470.0 | -- |
| Cutout end | 487.7 | 486.4 to 487.9 | 454 to 488 |

Each gate gave exactly one pulse in every cutout, and none between
cutouts.

### Reading

In a separate run the ring was polled over TCP every 0.35 s for ten
minutes.

| Measure | Result |
| ------- | -----: |
| Cutouts | 84,421 |
| Cutouts with RailCom bytes | 42,114 |
| Bytes that are not valid 4-of-8 codes | 0 |
| Framing or overflow errors | 0 |
| Records lost (the `dropped` count) | 0 |

Channel 1 carried the address of locomotive 3, and Channel 2 carried
its dynamic data. Replies came only after packets addressed to the
locomotive, not after idle packets.

## Reading a record

Here is one record from that run, decoded by hand. Cutout numbers
count from when the station started, not from the start of a run,
which is why this one is higher than the run's total:

```text
<jRC 89552 033F95A9 99A5 5A99AC59A5D2 0>
```

| Field | Raw | Meaning |
| ----- | --- | ------- |
| Cutout | 89552 | Cutout number |
| Packet | 03 3F 95 A9 | Speed packet to locomotive 3, 128 speed steps |
| Channel 1 | 99 A5 | Address, low part: 3 |
| Channel 2 | 5A 99 AC | Dynamic data, subindex 0: speed 8 km/h |
| Channel 2 | 59 A5 D2 | Dynamic data, subindex 46: track voltage 11.7 V |
| Flags | 0 | No errors |

Taking the track voltage as the example, each byte on the wire is a
4-of-8 code standing for a 6-bit value: `59`, `A5` and `D2` stand for
29, 3 and 46. Written out in bits, `011101 000011 101110`, they split
into a 4-bit identifier `0111` (7, dynamic data), an 8-bit value
`01000011` (67) and a 6-bit subindex `101110` (46). RCN-217 gives
subindex 46 as the track voltage in steps of 0.1 V above 5 V, so 67
means 11.7 V.

A second record shows Channel 1 changing:

```text
<jRC 89554 033F95A9 A3AC 5A99AC5A745C 0>
```

Here Channel 1 carries the high part of the address, which is 0. The
MN150 sent the two parts of its address in turn, so no single record
held the whole address. Channel 2 carries the speed again and
subindex 27, the direction state.

## Where decoding happens

For now the RailCom message decoder runs outside the station. That
keeps its development and testing separate from the station
firmware, and lets it be tested against real traffic from the ring.
Decoding could later be done on demand on the network side of the
station.

I expect decoding to fall into two tiers.

The first tier is the live values a locomotive reports in Channel 2
while it runs, together with its presence and address. These are
small, fixed-format numbers, and on the bench the same value
repeated from cutout to cutout, so a reader should remove the
repeats before passing them on. They are simple enough to decode
close to the station and turn into events or alarms, such as a
locomotive running hot or a low track voltage. On the bench, the
ZIMO MN150 sent these, and no others:

| Subindex | Value |
| -------: | ----- |
| 0 | Speed, km/h |
| 7 | Reception statistics |
| 26 | Temperature, °C |
| 27 | Direction state |
| 46 | Track voltage, V |

The second tier is everything that spans several cutouts or needs to
know what was asked: DCC-A, XPOM, and replies to configuration reads
and writes. I expect these to be passed on as raw RailCom messages
to a separate program on the network, outside the station, which
keeps the state from one cutout to the next.

## Limits

Nothing on the card has been tested across component tolerances,
temperature or the faults a real layout produces. It has been tested
only with N gauge locomotives at low current, so its behaviour with
high-current locomotives and the current spikes they bring is
unknown. It would need more components to withstand them. The
results come from one decoder model, one station and one bench, and
they say what that set-up did, not what every decoder does.

Only the full configuration has run on hardware, with both gates and
both reader channels; neither branch has been run on its own. The
long timing and reading runs were made before a last small change,
which stops the gates and the reader when the track's RailCom mode is
off, and that change was retested only for a shorter time.

The cutout ends at 488 µs, right on the RCN-217 limit. That end
point is the station's own timing. PR 573 does not move it: it
corrects cutouts that started early or one bit late. The gates and
the reader do not move the end point either.

All the timing on this page was measured on the 5.9.22 build with
the two pull requests applied. On 20 November 2026 the DCC-EX
development line shortened the cutout by 2 µs, in
[commit 47b1e82](https://github.com/DCC-EX/CommandStation-EX/commit/47b1e82153e368c4e3fcf61083b94271e319140b).
A current development build should therefore end its cutout about
2 µs earlier. That has not been measured on this bench.

## Public resources

Two pull requests to DCC-EX, both now merged, and two public
branches on my fork of DCC-EX CommandStation-EX are published so
far.

| Resource | What it is | State |
| -------- | ---------- | ----- |
| [PR 573](https://github.com/DCC-EX/CommandStation-EX/pull/573) | Corrects ESP32 RailCom cutouts that started early or one bit late | Merged into devel, 16 Nov 2026 |
| [PR 574](https://github.com/DCC-EX/CommandStation-EX/pull/574) | DCC packets up to 15 bytes, for DCC-A and long XPOM commands | Merged into devel, 16 Nov 2026 |
| [railcom-gates](https://github.com/digitalloco/CommandStation-EX/tree/railcom-gates) | Two gate outputs from the cutout timer, one per channel | Public branch |
| [railcom-uart-reader](https://github.com/digitalloco/CommandStation-EX/tree/railcom-uart-reader) | Both channels read on two ESP32 serial ports into the ring buffer, with the `<J RC>` commands | Public branch |

PR 573 is needed for a correct RailCom cutout on the CSB1 with or
without this card, most of all under heavy network traffic, when
the timing faults it corrects were worst; an [earlier post](/blog/2026/csb1-cutout-devel/)
shows the cutout on the development firmware. PR 574 is needed only
for the DCC-A and long XPOM tests, because before it `<M>` stopped
at 6 bytes. Both are in DCC-EX development releases from 5.9.23
onwards, and not yet in a production release. The two branches
are licensed GPL-3.0, like DCC-EX itself.
Each does nothing unless its build switches are set, and they are
published for information, not as pull requests. These are the
switches the bench build used:

```c
#define RAILCOM_GATE_CH1 17       // GPIO: Channel 1 gate
#define RAILCOM_GATE_CH2 18       // GPIO: Channel 2 gate
#define RAILCOM_GATE_ACTIVE_LOW   // gate is low during its window
#define RAILCOM_UART_CH1 39       // GPIO: Channel 1 serial in
#define RAILCOM_UART_CH2 36       // GPIO: Channel 2 serial in
```

The gates and the reader are two branches because they are useful
apart. The gates can serve any external RailCom receiver that needs
to know when each channel's window is open, and the reader can serve
any hardware that puts RailCom bytes on a pin.

## Companion projects

The card is only the capture end. Decoding and testing are separate
projects, written from the published standards. The decoder test
scenarios were made public on 5 December 2026; the other two have
not been released yet:

| Project | What it holds |
| ------- | ------------- |
| Reference message decoder | A readable RailCom message decoder in a C-like subset of TypeScript, and a C port derived from it |
| Receiver test vectors | Hand-written cases for RCN-217 and RCN-218, each citing its clause, for checking any RailCom message decoder |
| [Decoder test scenarios](https://github.com/digitalloco/decoder-railcom-scenarios) | Test vectors for the locomotive end: sequences of DCC commands with the RailCom replies expected, for checking how a locomotive decoder answers |

The TypeScript decoder is written to be read beside the standard and
checked clause by clause, and it can run in a web page, which suits a
reader that hands raw bytes to a client. The C port is for
microcontrollers. Both pass the same vectors on a PC, and the C port
also passes them on the CSB1.

## Standards

These are the published RailCommunity standards, in German, with the
edition current on RailCommunity's server on 13 November 2026.

| Standard | Edition | Title in English | Used here |
| -------- | ------- | ---------------- | --------- |
| [RCN-200](https://normen.railcommunity.de/RCN-200.pdf) | 16.08.2020 | Multi-protocol operation | No, DCC only |
| [RCN-210](https://normen.railcommunity.de/RCN-210.pdf) | 01.12.2019 | DCC bit transmission | Track signal, bit timing |
| [RCN-211](https://normen.railcommunity.de/RCN-211.pdf) | 27.07.2026 | DCC packet structure, address ranges and global commands | Packets, addresses, idle |
| [RCN-212](https://normen.railcommunity.de/RCN-212.pdf) | 24.11.2025 | DCC operating commands for vehicle decoders | Speed and function packets |
| [RCN-213](https://normen.railcommunity.de/RCN-213.pdf) | 01.09.2023 | DCC operating commands for accessory decoders | Accessory addresses |
| [RCN-214](https://normen.railcommunity.de/RCN-214.pdf) | 24.11.2025 | DCC configuration commands | POM and XPOM |
| [RCN-216](https://normen.railcommunity.de/RCN-216.pdf) | 24.11.2025 | DCC programming environment | No, main track only |
| [RCN-217](https://normen.railcommunity.de/RCN-217.pdf) | 24.11.2025 | DCC feedback protocol, RailCom | Cutout, channels, datagrams |
| [RCN-218](https://normen.railcommunity.de/RCN-218.pdf) | 27.07.2026 | DCC-A, automatic logon | Logon, data space |
| [RCN-225](https://normen.railcommunity.de/RCN-225.pdf) | 27.07.2026 | DCC configuration variables | CVs read and written |
| [RCN-226](https://normen.railcommunity.de/RCN-226.pdf) | 03.08.2014 | DCC special values for configuration | No |
| [RCN-227](https://normen.railcommunity.de/RCN-227.pdf) | 02.12.2018 | DCC extended function mapping | No |
| [TN-218](https://normen.railcommunity.de/TN-218.pdf) | 26.11.2023 | DCC-A symbols, technical note | Icons in the data space |

The [About page](/about/) says how to reach me.
