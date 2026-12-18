# Explore Ayodhya · Episode 01

[PRD v0.6](PRD.md) governs requirements. [Screenplay](SCREENPLAY.md) defines scenes, line IDs and fixtures. The original Hindi samples need expansion and review before release. Work directly on master.

## Architecture

Serve the public page with Django 5.2 on Render. Vite bundles TypeScript and Babylon.js. Profile a real rig before confirming engine choice. Export licensed Blender assets as GLB with role manifests, sockets, gaze limits and clip contracts. Require per-file evidence. Measure startup, memory and rendering on an integrated GPU and tablet.

Resolve physical input, assisted input and all editors through one deterministic simulation. Preview on copies. Validate actions against current facts, atomically persist local state and receipts in IndexedDB, then render events. Never execute arbitrary text. A live same-origin check every five seconds expires after fifteen. Pause immediately on loss, preserve drafts and require explicit resume. AI failures alone use authored lines. Keep credentials server-side and reject stale turns.

## Delivery and exit evidence

### M0 · Gate and avenue
M0.1–03 reconcile documents, initialize the stack and test public metadata and launch denial. M0.4–08 validate two interchangeable art packs, collision, walk and drag look, animated Jayanta and Malati, optional gaze and silent walk-away. M0.9–12 demonstrate consented English and Hindi speech recognition, validated model dialogue, synthesis, print(), disconnect and resume. Measure median transcription ≤2 s and first safe audio median ≤3 s, p95 ≤7 s. Record asset budgets before expanding.

### M1 · Flowers
Scenes 00–03. Pick up, carry and place flowers directly or through visual instructions. Preview, run, step, pause, stop and reset. Exercise three variants, stable U0 and announced U1 with decline, alternative and restore. Save a design and verify code evidence from committed placement.

### M2 · Complete city
Scenes 04–12. Add market delivery, linked stock, grove watering, quiet nook, courtyard, journal and replay. Validate twelve fixtures and opted-in U2 with two recoveries per change. Compare traces across blocks, forgiving and strict editors. Require two distinct completed activities among Q02–04 with meaningful code in one, a saved lit lamp or flower, a meeting or silent acknowledgment and explicit ledger confirmation. Allow early creation and continued exploration.

### M3 · Release
Rehearse three routes including silent unassisted completion. Verify all 45 original PRD checks, NET-01–05 and S-01–32 across desktop and tablet. Require sustained 30 FPS, English and Hindi parity throughout, safe provider failure, verified rights and cultural and accessibility review. Obtain guardian consent and child assent for supervised pilots. Record usability without clinical claims.

## Implementation record

The engineering prototype runs locally using the [README](README.md) commands. Its single straight avenue connects proximity interactions with geometric stand-ins. Three saved visits vary the gate dressing, flower count, ordered deliveries and watering goal. Local journal, gaze controls, U0–U2, draft recovery and the ledger support early playthroughs. Direct actions and code share a bounded command interpreter. The dropdown inserts commands in the text editor. Full block editing, loops and conditions remain open.

### Evidence and remaining work

- Django tests cover page headers, challenge validation, CSRF, audio draft handling and provider error and intent handling with simulated responses. Live credentials, retention review and guardian authorization remain separate prerequisites for supervised remote dialogue.
- Simulation tests exercise the three fixture sets, rejected transfers, invitation, replay and scoped change recovery. The gate variants use props and text. Full trader scenes, linked restocking, route finding, all dialogue branches and physical action animation remain outstanding.
- Chromium journeys cover the default visit, manual and programmed actions, disconnection, explicit resume, stale challenges, Hindi status and silent finish. Verify all alternate routes, touch devices, other browsers, save failures, sensory settings, complete translations and performance before release.
### M0 art and motion pass

Dawn and Lotus share an original procedural character rig. The manifests vary wardrobe, guard head wrap, sleeve, skin and lamp profile. The gate includes stone courses, column details, garlands and hanging lamps. Residents turn, blink, breathe and greet. A brief hand animation responds to committed actions. Reduced motion suppresses secondary movement. See the [source register](art/licenses/avenue-original.md).

The browser test switches appearances at Jayanta and checks the saved draft. An early Chromium software-rendering sample at the gate measured 6.5 FPS at 672 × 448 with adaptive resolution. This is below the 30 FPS target and is not representative device evidence.

### M0 interaction, model and speech pass

- Two versions each of Jayanta and Malati ship as rigid-joint GLBs. The runtime checks the joints and clips in isolation before replacing a procedural fallback. Both characters share the original visual style and have timed facial motions. The asset build verifies the [registered files](art/provenance/playtest.json). The [texture register](art/licenses/surfaces.md) identifies the four CC0 materials.
- The controller slides against scenery and residents. Mouse capture is optional. Direct taps test a scene ray. Keyboard and assisted interaction still use proximity. A committed action drives the hand, flower travel, basket carry and delivery, lamp reach and water stream. The arm has a maximum extension. Objects beyond arm length move with helper animation. This is not full-body inverse kinematics or continuous grasp simulation.
- The player can hear 16 authored lines in both languages using bundled synthetic speech. Microphone capture and hosted intent classification remain disabled by default. The adapter uses restricted context labels and local replies. Live provider credentials, child privacy review and supervised speech testing are outstanding.
- Performance work is deferred by product direction. Remaining M0 evidence includes independent visual and cultural review, natural speech and facial timing, walk cycles, physical contact and accessibility review on devices. No release or clinical assessment is implied.

### M0 arrival graphics

The launch screen uses a still illustration of Jayanta at the gate. The playable avenue uses carved solar and lotus door panels, layered mango foliage and warm directional light. Chromium screenshots at 840 × 560 confirmed legible launch text and transparent leaf edges. See the [artwork record](art/licenses/arrival.md).

Next, compare Jayanta and Malati with the illustration at conversation distance and refine the character models, fabrics and facial detail. Cultural review is pending.

### M0 character and street graphics

Dawn and Lotus now include shaped brows, curved smiles, layered sashes, wrist ornaments and a short greeting nod. Malati wears jasmine and bell earrings. Jayanta’s Dawn turban uses saffron folds. The two dialogue portraits use Dawn clothing across both packs. Shopfronts use a shared facade texture. Potted marigolds flank the planting bed and the fruit display moves with the market stall when the route changes.

The 3D characters remain stylized rigid-joint models. Next, refine skin and cloth materials at conversation distance and review the designs with cultural advisers. Performance tuning remains deferred.

### M0 character close-ups

Jayanta and Malati now use continuous face meshes sculpted around the nose, cheeks and eye sockets. Both packs have independent brow and lower-lip controls, a skin texture, floral brocade and dedicated fill lighting. The art check requires these controls and texture coordinates. The browser test checks delivery of both maps. Reproduce the close-ups with `npm run e2e -- --grep "conversation and stall"`.

Speech motion follows playback state with a timed rhythm. The next animation task is to time mouth shapes to individual sounds in English and Hindi. The models remain stylized. The two additional textures total about 6.4 MB and each exported model is roughly 2 MB. Device performance and cultural review are pending.

Chromium captures at 900 × 600 show [Jayanta at the gate](art/review/jayanta.png) and [Malati in the garden](art/review/malati.png). These are in-game screenshots from the Dawn test visit.

### M0 Jayanta benchmark

Dawn now uses an [editable Blender scene](art/jayanta/jayanta.blend) and an exported [skinned GLB](backend/static/avenue/dawn-jayanta.glb). The body uses CC0 MakeHuman anatomy with a custom costume, turban, skeleton and portrait-derived face texture. See the [source record](art/licenses/jayanta.md). The [greeting render](art/review/jayanta-greet.png) and [full-body render](art/review/jayanta-full.png) use Blender lighting. The [game capture](art/review/jayanta.png) shows the Babylon.js view.

The 15-bone guard has idle, greeting, offer, walk and talk clips. He stays at the gate, so walk is available in the file only. Blink, smile and speech use facial shape keys. Speech timing follows a rhythm during playback and still needs sound-specific lip sync. The previous rigid model remains in Lotus. Review the likeness, clothing, animation and device rendering before release.

### M0 Dawn guard costume revision

Jayanta wears a fitted saffron head wrap, sleeveless scale armour, upper-arm ornaments, a red uttariya and a pleated dhoti. The costume is a Ramayana-inspired interpretation for review. A [profile render](art/review/jayanta-profile.png) checks the wrap at the temple and nape. The default dialogue portrait uses the revised outfit. The opening illustration and alternate Lotus pack retain the earlier designs.

### M0 Dawn gardener

Malati uses a [packed Blender scene](art/malati/malati.blend), a [portrait-derived face](art/licenses/malati.md) and the same animation controls as Jayanta. The [full costume](art/review/malati-full.png) and [gardening pose](art/review/malati-tend.png) are Blender renders. Compare them with the [game capture](art/review/malati.png) under garden lighting. Flower placement near Malati triggers the gardening clip. Reduced motion suppresses it. Lotus retains the previous model.

Review the likeness, sari and garden gesture in the playable scene. Sound-specific lip sync, cultural review and device benchmarks remain open.
