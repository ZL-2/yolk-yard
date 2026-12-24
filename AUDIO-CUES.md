# Ravelfront audio review

The old mixer used short synthesized layers to communicate most actions. The new mixer adds original Sound recordings, preserves event timing and spatial distance, and uses the previous layers when downloads or decoding fail. Similar actions share edited takes. Numbers after each bank letter identify zero-based slices in src/coast-recordings.js.

| System | What players need to hear | Treatment |
|---|---|---|
| Firearms | Weapon class, proximity and whether cover blocks a shot | 17 profiles select reports by weapon and vary rate and decay. Suppressed fire uses a quiet pop. The existing obstruction filter and panning still apply. |
| Reloads | Magazine out, insertion, chambering, completion | Mechanical takes follow the existing weapon-specific schedule. Cancelling stops scheduled clips. |
| Footsteps | Nearby movement, pace, surface and bearing | Check movement and floor material, vary gravel steps and keep crouched players silent. |
| Vehicles | Direction, speed, turbine, wash and warnings | Looped engine and rotor recordings follow vehicle parameters. The alarm and speaker use separate clips. |
| Air and weather | Fall speed, glide state, storm danger and safe areas | Separate wind, cloth, rain and coastal beds respect ambience volume. |
| Damage | Shield contact, break, body hit, elimination or down | Physical impacts accompany the distinct original confirmation tones. |
| Interface | Confirm, back, error, alerts, team status and queue state | Short transients with original tones underneath. |
| Inventory | Rarity, action started, use complete or cancelled | Five pickup levels vary in pitch. Use and completion select cues by item purpose. |
| Lobby | Continuous welcome theme that stops on entering play | Original Signal over Ravel Coast streamed as an MP3. |
| Match score | Deployment, exploration, objective, combat and final | Recorded sections crossfade and duck during combat and boss speech. Separate victory and defeat endings. |
| Boss voices | Patrol, suspicion, sighting, combat, pursuit and reload | Keep original performances and clip timing. Add a vocal presence EQ and reduce score level during callouts. |
| Blacktide | Distinguish creature classes, objectives and extraction | New creature and equipment cues. Existing vocal variations remain fallbacks. |
| Blackglass campaign | Radio instructions over gunfire and bad weather | Campaign weapons, movement, helicopter and rain use new assets. Device speech stays synchronized to the script with drone ducking. |
| Blackout | Collectible story recordings must be intelligible | Original three performances EQ'd, compressed and loudness matched. |
| Voice chat | Real players talking | No generated voices or changes to microphone capture. |
| Legacy assets | Compatibility | Older recordings remain in repository history or as fallback assets. A file being present does not imply active playback. |

## Event index

C is combat, F is props, I is interface and impacts, B is movement and creatures, W is environmental beds, E is dedicated field takes, S is score. Dynamically generated pickup and consumable events are handled by sampleFor.

| Event | Bank slice |
|---|---|
| ambient-bell | i24 |
| ambient-bird | w4 |
| ammo-pickup | f4 |
| barrel-break | i21 |
| blackout-siren | i14 |
| bolt-action | c15 |
| build-place | b3 |
| bullet-flyby | e0 |
| cell-seat | c14 |
| chest-hum | w9 |
| chest-open | i20 |
| chest-search | f4 |
| countdown | i23 |
| danger-ping | i6 |
| defeat | s7 |
| door-close | f18 |
| door-open | f17 |
| elimination | i20 |
| field-medal | i24 |
| field-order | i22 |
| final-duel | i25 |
| glider-cut | f12 |
| glider-deploy | f10 |
| glider-flap | e0 |
| grappler-fire | f23 |
| grappler-latch | f24 |
| grappler-return | e0 |
| harvest-hit | b4 |
| health-hit | i8 |
| helicopter-failing | i25 |
| helicopter-impact | i16 |
| helicopter-speaker-off | i1 |
| helicopter-speaker-on | i4 |
| impact-glass | f1 |
| impact-metal | b4 |
| impact-stone | b6 |
| impact-water | b5 |
| impact-wood | b3 |
| impulse | i12 |
| item-drop | b0 |
| jump | e6 |
| land | b1 |
| launch | i12 |
| launcher-open | c13 |
| operator-down | i8 |
| pickaxe-swing | i1 |
| public-join | i4 |
| pump-action | c14 |
| queue-found | i3 |
| reload-bolt | c15 |
| reload-in | c14 |
| reload-out | c13 |
| revive-complete | i20 |
| ricochet | c11 |
| round-start | i3 |
| shadowstep | i12 |
| shell-casing | c11 |
| shield-break | f1 |
| shield-hit | i7 |
| slide-scrape | e8 |
| spectator-switch | i1 |
| spike-burst | i12 |
| spike-stick | b4 |
| stamina-empty | i2 |
| stamina-ready | i3 |
| step-metal | b4 |
| step-soil | e6 |
| step-stone | b2 |
| step-wood | b3 |
| storm-closing | i21 |
| storm-enter | i18 |
| storm-exit | e0 |
| storm-reveal | i18 |
| storm-tick | i23 |
| supply-cut | f12 |
| supply-incoming | w2 |
| supply-land | i16 |
| teammate-down | i6 |
| top-ten | i24 |
| transport-exit | e0 |
| transport-horn | i13 |
| traversal-grab | e11 |
| ui-back | i1 |
| ui-error | i2 |
| ui-select | i0 |
| uplink-active | i5 |
| uplink-secured | i3 |
| use-cancel | i1 |
| vault-opening | i16 |
| vault-unlock | f13 |
| vehicle-destroyed | c9 |
| vehicle-enter | f17 |
| vehicle-exit | f18 |
| victory | s6 |
| weapon-empty | e5 |
| weapon-swap | f4 |
| world-ping | i5 |
| z-armored | b13 |
| z-arrival | w8 |
| z-attack | b11 |
| z-blast | c9 |
| z-bleedout | i8 |
| z-boss | b10 |
| z-boss-voice | b10 |
| z-cache | f22 |
| z-cache-move | i16 |
| z-colossus | b10 |
| z-contract | i22 |
| z-contract-complete | i3 |
| z-craft | f13 |
| z-decoy | i5 |
| z-defeat | s7 |
| z-denied | i2 |
| z-disruptor | b9 |
| z-door | f17 |
| z-down | i8 |
| z-drop | b0 |
| z-elite | b11 |
| z-exfil | i13 |
| z-extracted | s6 |
| z-field | i12 |
| z-heavy | b10 |
| z-hound | b13 |
| z-husk | b13 |
| z-leaper | b9 |
| z-log | i4 |
| z-melee | i1 |
| z-mimic | b9 |
| z-perk | i20 |
| z-power | w9 |
| z-powerup | i20 |
| z-purchase | i24 |
| z-quest | i5 |
| z-quest-complete | i3 |
| z-repair | b3 |
| z-resupply | f4 |
| z-revive | i3 |
| z-runner | b9 |
| z-secret | i20 |
| z-shutdown | i14 |
| z-special-wave | i14 |
| z-telegraph | i22 |
| z-throw | i1 |
| z-transport-depart | w2 |
| z-transport-landed | i3 |
| z-trap | f22 |
| z-upgrade | i20 |
| z-wave | i6 |
| z-wave-clear | i3 |
