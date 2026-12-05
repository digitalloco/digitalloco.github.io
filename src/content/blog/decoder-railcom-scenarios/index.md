---
title: "Test scenarios for decoders that send RailCom"
date: 2026-12-05
description: >-
  79 public test scenarios check the RailCom replies of a DCC decoder,
  run through ZIMO's KLUG USB decoder tool. For people who build or
  test decoders that send RailCom, not detectors that receive it.
tags: [decoders, railcom, standards]
draft: false
---

This post is only of interest to people who build or test DCC
decoders that send RailCom. Examples are the decoder in a locomotive
and an accessory decoder at the track. Such a decoder answers the
command station in the cutout, the short gap that the station leaves
in the DCC signal after a packet. This post is not about RailCom
detectors, receivers or the software that decodes their messages.
The last section covers that side.

## What the scenarios do

[Decoder RailCom Scenarios](https://github.com/digitalloco/decoder-railcom-scenarios)
is now a public repository on GitHub. The repository holds 79
scenarios and a small Python program that runs them. Each scenario
is a sequence of steps. Each step sends a DCC packet to a decoder on
the track and checks the bytes that the decoder sends back in the
cutout.

Every step cites the clause that the step checks. The clauses come
from the standards of the RailCommunity, the association of makers
of digital model railway products: RCN-217 for RailCom, and RCN-218
for DCC-A, the automatic logon of a decoder to the command station.
The scenarios cover the RailCom replies of a decoder under both
standards. The replies include the answers to POM and XPOM, the
commands that read and write configuration variables on the main
track.

The scenarios are plain data files, one JSON file per scenario. The
files are therefore not tied to the program that runs them.
[pom-bit-verify.json](https://github.com/digitalloco/decoder-railcom-scenarios/blob/main/scenarios/rcn-217/pom/pom-bit-verify.json)
is a short example.

## What a run needs

The program drives an unmodified ZIMO KLUG, the USB decoder-loading
tool from ZIMO. The KLUG is the simplest hardware that I know of to
send DCC packets to one decoder and return the replies of that
decoder. A run needs only a KLUG, a decoder and Python. No special
hardware is needed. The
[quick start](https://github.com/digitalloco/decoder-railcom-scenarios#quick-start)
gives the decoder settings.

I have also run the scenarios through a DCC-EX command station. That
station was a bench build with a hand-built RailCom receiver, so
nobody else can use that route yet. The repository documents the
interface between the program and a command station, so other
developers can add their own station.

A normal run takes about six minutes. The `--slow` option adds three
long scenarios, for example a long soak of the decoder replies and a
sweep through addresses. With `--slow`, a run takes about twenty
minutes. Some replies, such as a POM value, arrive only in the
cutout after a later packet to the same decoder. The program
therefore keeps sending speed packets. The motor of a loco decoder
runs at speed 20 of 128 for the whole run, so the loco must stand on
rollers or have its wheels free. The program also writes a few
configuration variables. The program restores each original value at
the end, even when the user stops the run early with Ctrl-C.

## What the scenarios are not

The scenarios are the reading of the published standards by one
engineer. The scenarios are not a conformance test. The standards
themselves remain the only authority.

Each step is mandatory, advisory or optional, according to the
wording of its clause: muss, soll or kann (must, should or may). Only
a mandatory step can fail. A mismatch on an advisory step is
reported as a deviation for the maker to read. A missing optional
feature is reported as absent.

In many places the text of RCN-217 and RCN-218 does not make clear
what counts as a failure. Where a clause was unclear to me, the step
is advisory. The repository lists each unclear point with the
possible readings that I found.

The scenarios have run on my bench against two decoders from two
makers. No results are published, and no decoder model or firmware
version is named. A run shows what one decoder did on one bench. A
run does not show what the standard means.

## Comments wanted

Comments from decoder developers are more useful to me than new
scenarios, but both are welcome. Three questions are open:

- Is each step correctly mandatory, advisory or optional?
- Are the unclear clauses really unclear, to someone who knows the
  intent of the standard?
- What should a run report in hard cases? For example, a decoder may
  not implement a command that the standard requires. Should the run
  report a plain failure, or a separate result "not implemented"?

Please open a
[GitHub issue](https://github.com/digitalloco/decoder-railcom-scenarios/issues)
or send an email to the address on the [About](/about/) page. A
one-line note is enough.

The scenarios and the documentation have the licence CC BY 4.0. The
program has the MIT licence. Both licences allow commercial use, for
example in the test set of a decoder maker.

## The receiving side

The other end of RailCom is the detector that receives these replies,
and the software that decodes them. That side has its own set of
test vectors: RailCom messages, each with the decode that a correct
receiver must produce, written from the same standards. The receiver
test vectors are not public yet. I will write about the receiver
test vectors here when they are released. Developers of a RailCom
receiver or message decoder can have the set before then: please
send an email to the address on the [About](/about/) page.
