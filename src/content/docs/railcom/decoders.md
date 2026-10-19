---
title: Which RailCom decoder does what
description: >-
  An index of decoders by maker and model, with the RailCom features
  each one has, from the maker's documentation or our own tests.
order: 2
updated: 2026-10-18
table: decoders
---

**This page is under construction.** The columns are settled; the
rows are not. Every cell marked TBD is a fact we have not yet
established, and a row whose source is TBD has not been checked
against anything. Treat nothing here as confirmed until its source
column says where it came from.

The [RailCom introduction](/docs/railcom/introduction/) explains
what each feature is for. The short version: a decoder that
"supports RailCom" may send only its address, and the standard
leaves most of the rest optional, so the only way to know what a
decoder does is to look it up, which is what this table is for.

The list is ordered with the most functional tested decoders at
the top: the more RailCom features a decoder has, the higher it
sits, and untested decoders come last, greyed out.

One column needs a word of explanation. **XPOM**, extended
programming on the main, is defined in RCN-214 and answered over
RailCom as RCN-217 describes. An ordinary POM command reads or
writes one CV, and reaching a CV above 1024 means first setting
the index CVs 31 and 32. An XPOM command carries a 24-bit CV
address, so every CV is reached directly, and it reads or writes
up to four consecutive CVs at once; the reply is one 36-bit
datagram holding all four values. RCN-214 gives the purpose as
speeding up CV access in operation, and for a sound decoder with
hundreds of CVs across indexed pages that is the difference
between reading the whole decoder on the main in minutes and in
a quarter of that. A decoder has to queue up to four XPOM
commands and answer each only after the write has been done, so
the command station can pace itself to the decoder. Few decoders
support it yet, which is why it has a column.

A row describes one decoder model at one firmware version, because
features arrive in updates. Where a maker documents a feature we
say so; where we have measured it on the bench we say that; where
the two disagree we will say which we believe and why. A row whose
source is the maker's manual marks a feature present only where
the manual says the decoder sends it; a manual that says a decoder
"can" send something, or says nothing, leaves the cell TBD.

Other people measure decoders too. The most thorough public survey
we know of is the [RTB4DCC decoder test page](https://rtb4dcc.de/blog/decoder_testing/),
which lists two dozen decoders by firmware with the replies, dynamic
values and cutout timing each one produced. We do not copy its
results into the table, because they are not ours and not the
maker's, but it is well worth reading before buying.
