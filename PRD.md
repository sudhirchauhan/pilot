# Code Yatra: Ramayana Adventures
## Episode 1 — Explore Ayodhya: The Living Kingdom

**Product Requirements Document, Technical Design and Interactive Screenplay**
**Version:** 0.6 · Reconciles the supplied v0.5 revision 3 and the online-only repository baseline with [Screenplay v1.0](SCREENPLAY.md).

Online-only first-person 3D adventure. English and Hindi parity is required for release across UI, every branch, captions, hints, journal, recognition and speech. The game service must remain reachable even when using authored dialogue.

---

## 1. Product vision

The child arrives outside the gates of Ayodhya and explores the city at their own pace. They see citizens with believable routines, hear conversations and environmental sounds, approach people, speak to them or use alternative interaction controls, handle objects, help with everyday activities and use programming to automate parts of the world.

Ayodhya should feel like a place one can visit, rather than a menu of educational exercises. **Exploration IS the educational experience:** the player learns by noticing, wondering, asking, trying, seeing results and adapting while walking through and contributing to the city. Do not stop the adventure to administer a lesson, exercise sheet or quiz. The child is an independent young explorer, not Rama. Rama is a recurring character within the literary world and an important figure in the final scene.

### 1.1 Objectives

| Objective | Product outcome |
|---|---|
| Exploration | Freely navigate a believable ancient Indian city from a first-person viewpoint. Observe its people, architecture, occupations, plants and objects. |
| Realistic interaction | Learn through approaching, pointing, reaching, picking up, carrying, placing, exchanging and using objects with coherent physical responses. |
| Communication | Practise initiating interactions, asking questions, explaining needs, taking turns, clarifying misunderstandings and expressing preferences through voice, text, selection or actions. |
| Flexible thinking | Discover that plans, people and circumstances can change; choose another route, ask for assistance, adapt a program or take a break. |
| Coding | Experience the relationship between an instruction and a visible result. Introduce print(), comments, parameters, sequences and Turtle-style movement. |
| Cultural learning | Discover Valmiki-inspired Ayodhya, its river, streets, gardens, crafts, music and social life through environmental storytelling. |
| Language and literacy | Hear and optionally use natural English/Hindi dialogue; interpret words in signs, basket labels, requests and replies; learn words connected to actual objects and actions. |
| Numeracy and spatial reasoning | Count actual flowers, containers and trees; compare quantities and repeating patterns; reason about route direction, order, capacity and remaining work. |
| Environmental observation and creativity | Notice water/soil/trees and everyday materials, observe craft and design, make a meaningful contribution through colour, arrangement and optional sound. |
| Learning agency | Discover opportunities at one's own pace, experiment with accessible physical or programmable tools, ask for demonstrations and apply a concept in different real scenes. No prescribed school-style lesson order. |

Communication and flexibility are central goals, not secondary rewards for completing coding puzzles. This is an educational game, not a clinical treatment or diagnostic instrument. Do not assess a child's worth, emotional state, eye contact or social conformity. Real-world transfer is a research question, not an established effect of the game.

### 1.2 Audience and product constraints

| Dimension | Baseline |
|---|---|
| Age | 6–16; designed inclusively, including children who are autistic or have diverse communication and sensory preferences |
| Device | Desktop/laptop browsers and tablets with touch controls; no installation of a game, plugin or native client |
| Experience | First-person, contiguous compact 3D world, no combat, no countdown, no forced dialogue |
| Session | 20–40 minutes for a suggested first visit; shorter visits and unlimited free exploration supported |
| Input | Default WASD/arrow walking, mouse-look and in-world interaction; optional touch, click-to-walk, voice, typed input and assisted choices |
| Audio | Spatial ambient sound, recorded or synthesized NPC voices, optional mic input, captions and separate volume controls |
| AI | LLM-enabled NPC dialogue and hints are P0 features; authored and deterministic fallback must remain playable without AI |
| Programming | Drag-and-drop for beginners; forgiving typed syntax; progressively stricter Python subset; freely switchable |
| Uncertainty | U0 stable, U1 announced, U2 bounded surprise in P0; U3/U4 later, independent of sensory and language settings |
| Art | Realistic or grounded semi-realistic 3D assets, complete action animations, free-first sourcing, data-driven replacement |
| Persistence | Local-first browser save; online synchronization optional later |

**Browser delivery** requires a live HTTPS connection. Only the server handles provider credentials. Authoring tools run separately.

### 1.3 Success scenario

A child enters the city without being forced to speak, discovers a gardener, uses a short exchange to understand a task, arranges flowers through direct actions or a program, visits a merchant or garden, encounters a chosen level of change, explores alternatives, makes a contribution and meets Rama. The exact path and conversation vary while the underlying world remains coherent.

### 1.4 Exploration-first education design (P0 Must)

Gameplay is the medium for education, not a reward following education. Every learning opportunity must be situated in an existing meaningful activity, a physical object, a visible phenomenon, a person, a route or an event. The child is motivated by curiosity and contribution, not by marks or compulsory curriculum questions. A child who spends a whole visit exploring without completing the episode still has access to observation, culture, language and social opportunities.

**Learning loop** (non-linear; every step can be optional except validation of an attempted action):

1. **Discover:** Walk towards something interesting, notice a work action, hear a natural exchange, read a sign or investigate an actual object. Nothing opens automatically as a lesson.
2. **Wonder or act:** Ask a natural question in voice/text, watch what a citizen is doing, read a label, pick up an item, try a path or use a real tool. No quiz is required to proceed.
3. **Experience:** An action causes a visible, audible, persistent result; NPC speaks briefly about the actual situation only when useful. For example, the first flower occupies one slot and the remaining empty slots are visible.
4. **Connect:** If the child wants a hint/explanation, a citizen demonstrates or names the idea in a short contextual line; inspectable objects show simple optional information. Never require the child to recite a concept.
5. **Apply or experiment:** Encounter a second place where the same idea is useful (sequence, quantity, route, label, repetition, cooperation), or use code to automate a repeated action. The child observes whether the real-world result matches the intended goal.
6. **Continue:** Walk on, ask more, revisit, or make a contribution. Journal records actual discoveries and optionally explains them after the fact; it is not a mandatory reading, answer or grading screen.

**Content acceptance rule:** For every proposed educational objective, author (a) an observable world cue, (b) the child's meaningful world action or curiosity, (c) the actual world consequence or fact, (d) an optional concise explanation, (e) at least one natural alternative or revisit where appropriate, and (f) an accessible non-voice equivalent. If no believable world cause/consequence exists, redesign the opportunity rather than insert an unrelated question or mini-lesson. Never require a correct answer to a factual, language or maths question to walk through the world, speak with an NPC, acquire legitimate resources or access a district.

**P0 discovery and activity map** — designer metadata, not an on-screen subject menu:

| Real situation | What the child does and observes | Concepts that arise naturally |
|---|---|---|
| Road, river vista, city gate | Looks at Sarayu, wall, arch, avenues and signs; asks why the place looks this way, follows physical route | Spatial orientation, river/city names, literary setting, environmental observation |
| Guard and visitor message stand | Hears greetings, reads welcome plaque, chooses words, runs one SAY/print instruction to show actual message | Vocabulary, communication, text strings, visible input/output, optional comment |
| Flower beds and baskets | Takes a flower, notices remaining spaces and colours, makes or copies a pattern, uses helper when repeating work becomes useful | Counting, grouping, comparing quantities, patterns, parameters, sequence, iteration enrichment |
| Missing flowers | Inspects empty labelled basket; substitutes colour, gets more or restores; edits only affected command if using code | Availability, flexible reasoning, planning, debugging and changing a parameter |
| Market and basket labels | Explores goods, reads destinations and identifies recipient; accepts an actual basket, carries/delivers it | Vocabulary and literacy, matching/name recognition, count and capacity, task sequencing, cooperation |
| Moved market receiver | Encounters a changed sign; follows actual path or asks guide; adjusts destination and reuses delivery plan | Map/directions, clarifying questions, adapting task plan, code debugging |
| Mango grove | Looks at soil markers and water, waters a real target, observes state change, decides which remains; automates if desired | Plant-care observation, cause/effect, count remaining targets, repetition, routes, loops if chosen |
| Closed path | Notices real barrier, explores an accessible alternate way; optionally changes helper route | Spatial reasoning, route planning, problem-solving, acceptable help-seeking |
| Quiet nook | Inspects saved flowers, reuses a discovered idea, practises on an isolated station if desired, rests | Reflection and creative transfer without score; self-directed pacing |
| Courtyard and Rama | Makes lamp/flower arrangement, compares patterns, shares/spoken or silent acknowledgment, asks an in-context question | Creative design, sequence, repetition, explaining a real experience, literary/cultural curiosity |
| Completion | Sees actual contribution and what changed; may revisit and try a different approach | Agency, application and reflection; not examination |

This is a proposed embedded learning framework, not evidence that any skill has been acquired or transferred. The primary P0 coding curriculum remains print(), comments, arguments and ordered instructions, plus optional loops and conditions. Language, numeracy, environment, art/cultural/social opportunities use the **existing** P0 world and interactions, without adding full subject syllabuses or new mandatory quest templates. Optional new musical/rhythm, detailed science, Sanskrit and further academic activities can be designed later if actual assets and scene needs support them; do not add unrelated drills.

**Adaptive depth, not age gates:** let the child observe and try direct activity first; visual blocks (6–8 recommended), hybrid (8–10), forgiving (9–12) and strict subset (13–16) all manipulate the same actual world. A simple tactile/visual example and optional plain-language explanation are available to every age. Offer additional complexity on request or based on actual selected coding mode/explicit preference, not inferred ability, disability, emotion or gaze. Natural dialogue can use shorter or richer language as explicitly requested. No compulsory voice or reading test; translations and captions remain alternatives.

**Diegetic learning support:** start with observation, a physical demonstration and actionable object cues. An NPC provides one short in-character hint at a time in response to a question, meaningful inspection or actual action result; allow silence. If the child asks for more, provide a deeper grounded explanation or optional journal entry. Coding opens only at the relevant helper/workstation, contains current goal and actual state, offers Preview then Run, and closes back to the same scene. Debug feedback reports what physically happened or which next command is invalid. Do not replace the reward with a “Correct!” screen.

**Learning observations:** local semantic records may capture actual discovered landmark/object, valid action, accepted program-caused world delta, successful alternative route, restored practice, or explicitly requested hint. These are optional descriptive evidence for content QA and, with appropriate consent, an educational review; not proof of mastery. The journal may show “You delivered a basket” or “Your pattern repeated red and white,” not a score. Do not infer language level, cognition, social success or clinical progress, collect raw conversations by default, penalize assistance, or use hidden ranking to gate access. Existing contribution eligibility still derives from real city activity and one meaningful program contribution, never a lesson or test score; all districts remain explorable and formal meeting/finish can be deferred indefinitely.

---

## 2. World and literary grounding

Primary literary basis: Valmiki Ramayana, Bala Kanda, Sargas 5 and 6. The game represents an original, respectful interpretation of the literary city, not an archaeological reconstruction.

| Literary inspiration | Game realization |
|---|---|
| 1.5.5–7: Kosala by the Sarayu, planned city and roads | River vista, long central avenue, distinct districts and landmarks |
| 1.5.8–11: decorated and watered roads, gateways, craftsmen, banners and towers | Flower beds, street maintenance, grand gate, artisan and merchant stalls |
| 1.5.12–14: gardens, mango groves, fortifications, animals and merchants | Shaded grove, walls, carts and travelling traders |
| 1.5.15–18: fine buildings, board-like layout, abundance of food and musical instruments | Consistent modular streets, granary-related trade, royal courtyard and optional music |
| Sarga 6: idealized prosperity and civic order | Helpful citizens, occupations, learning and cooperative tasks |

Exact road widths, building plans, character appearances, festival details, NPC names and all dialogue in this screenplay are creative adaptations. Use the discovery journal to distinguish textual inspiration from fictional gameplay. Review translations, costumes, gestures, architecture, names and depictions with a cultural advisor before pilot release.

### 2.1 First-person playable layout

```text
                   SARAYU RIVER (vista)
                           |
                     Mango grove
                     /         \
                West path    East path
                     \         /
                       Garden gate
                           |
City gate -------- Royal avenue -------- Palace courtyard
                           |                   |
                       Marketplace        Quiet home nook
                  West stall / East stall
```

The player walks the same connected world, rather than loading an isolated puzzle screen for each task. The first version uses five compact playable districts with distant scenery implying a larger city. The river is a vista behind a safe environmental boundary; boating and stables are future districts.

Design targets: 80–120 m of traversable central avenue; each core district within roughly a minute of comfortable walking from the hub. Exact dimensions are established through the first-person prototype and accessibility review. Include clear sightlines, recognizable exits, map labels and a home shortcut. The garden has two accessible routes; the market has two equivalent delivery points to support uncertainty events.

| District | First-person visual experience | NPCs and objects | Purpose |
|---|---|---|---|
| City gate | Approach sandstone towers with fabric banners; pass through shaded arch | Gatekeeper, optional trader, sign or visitor board | Orientation, greeting, first print() |
| Royal avenue | Walk past gardens, watered stone, carts and households | Gardener, flower baskets, planting beds, helper cart | Choice, planning, creative sequencing |
| Market | Walk between stalls, see labelled goods and customers | Merchant, order board, baskets, receiving stalls and cart | Requesting, clarification, delivery, changed plans |
| Mango grove | Enter calmer shade; hear birds and water; examine trees at eye level | Gardener, water cart, watering can, path sign | Observation, directions, adapting a route |
| Royal courtyard | See carved columns, lamp stands and decoration platforms | Palace attendant, Rama, contribution surface and home nook | Share a creation, reflect, finish or keep exploring |

---

## 3. First-person experience and realistic movement

### 3.1 Player control

The default is a first-person camera at adjustable child-relative eye height, not a top-down or third-person view. The player physically walks through one continuous 3D city; screens, menus or dialogue selections never stand in for walking to districts, finding characters or interacting with objects. Natural movement is based on a grounded character body with predictable collision boundaries. A lightweight body/hand rig supports looking down at carried objects and seeing hands reach, lift, pour and place; it need not render a full visible avatar torso in every view.

| Control | Desktop | Touch / accessible option |
|---|---|---|
| Walk | WASD or arrows | Virtual joystick or tap reachable ground to walk |
| Look | Mouse after explicit capture; drag-look alternate | Drag to turn; fixed-step look controls |
| Interact | Aim at an actual reachable target; press E or left-click to perform its visible contextual action (talk, take, place, hand over, operate) | Tap actual object/NPC or focused-object equivalent |
| Speak / type | Hold V to speak to the engaged NPC; release to send. Enter opens optional one-line typed reply | Tap start/stop or optional typed input; visible listening indicator |
| Inspect | Aim at object; press F for a label or inspect detail | Tap an actual object or use accessible focus list |
| Map / journal | M / J | Persistent buttons |
| Pause / release input | Escape | Persistent pause button |
| Home | Walk along the marked route to the quiet nook | Optional explicitly enabled navigation assist or confirmed accessible home shortcut |
| Code | Aim at a programmable stand or helper; press C to open the editor | Touch/focus equivalent; docked or full-screen editor |
| Accessibility | Adjust FOV, turn speed, walking speed and motion | Same controls, including click-to-move |

Pointer lock is optional because browser support varies. Enter on explicit user gesture; Escape, menu opening, permission requests and browser focus loss release capture and clear movement keys. The fallback drag-look mode supports all required tasks. Voice activation must not trap camera controls. Touch movement and look must not conflict with interaction buttons.

### 3.2 Locomotion model

- Use a capsule character controller with ground detection, continuous collision checks, step handling and slope limits. No walking through walls, opening a route by clipping through NPCs, or falling through terrain.
- Comfortable walking only by default; no mandatory running, jumping or platforming. Proposed initial speed 1.2–1.6 m/s with a slower accessibility setting. Accelerate and decelerate smoothly. Normalize diagonal input.
- Use fixed-step simulation with interpolation between updates. Start with 30 Hz simulation and target at least 30 rendered FPS on an agreed baseline device, with higher refresh where available. Rendering speed must not alter movement, collision or puzzle outcomes.
- Camera height is configurable (initial range 1.20–1.65 m); use a comfortable field of view, adjustable sensitivity, optional snap turns and no compulsory head bob, camera shake or motion blur. Keep horizon stable.
- Doors, stairs, ramps and furniture have authored navigation and collision shapes, not raw complex visual-mesh collision everywhere.
- In optional click-to-walk assist, a clicked ground point is projected onto validated navigable ground; the character walks along a safe path using the same controller. Default mouse clicks interact with focused physical targets, not destination menus. Maps orient players and may mark routes, but never replace exploration by loading or teleporting to the selected district. Only an explicitly enabled accessibility shortcut may relocate to a named safe anchor on player confirmation, never during a conversation.
- The player can stop at any time. Conversations have no compulsory movement lock; an NPC can politely conclude when the player leaves. Clipped, blocked or unreachable targets should prompt clear repositioning instructions.

### 3.3 Natural physical interactions

Actions have a visual preparation, contact and completion phase. For example, pickup: turn slightly or present a repositioning cue; extend arm; make hand contact with handle; attach basket to grip socket; blend to carry pose. Game state commits once after the action's validated contact phase or equivalent deterministic simulation milestone; animation markers are presentational cues and never bypass validation.

| Action family | Realistic rendition | Gameplay requirement |
|---|---|---|
| Approach | Character walks and slows near target | Stops at an accessible interaction distance |
| Look/inspect | Camera remains under player control; object highlight optional | Readable caption/label, keyboard equivalent |
| Greet/listen | NPC turns to face the virtual camera, natural direct gaze, small head/hand gestures, pause for reply | No required reciprocal gaze or speech; no blocking navigation |
| Pick up / carry | Arms grip basket, appropriate carry posture and matching weight | Inventory and physical attachment update atomically |
| Place / hand over | Hand reaches surface or NPC hand, object transfers once | Requires valid reachable receiver and item |
| Garden work | Kneel, reach, set flower, withdraw hand; tilt watering can and water stream | Persistent bed/tree change after validated action |
| Cart movement | Handle grip, wheel rotation proportional to travel, turn radius | Cart uses reachable path; never pushes player through obstacle |
| Gate / lamp | Hinged door movement, lamp lighting transition | Collision updates with safe traversal; accessible static cue |
| Talking | Mouth/viseme animation synchronized to speech, natural camera-facing gaze, blinks, turn-taking and gestures | Caption transcript always available; stop or skip speech |

Use inverse kinematics (hands and feet), animation blending and authored contact poses. NPC root motion must be reconciled with the navigation/controller position so footfalls and actual travel agree. For player movement use controller-authoritative locomotion; do not alter camera position based solely on model root animation.

### 3.4 NPC routines

NPCs have deterministic role-specific states: idle, work, walk, wait, greet, listen, speak, assist, return to work. Each has a short safe patrol/work route, reachable talk anchors, interaction lock for object transactions and a non-blocking timeout if a player walks away. When speaking or listening during an active conversation, the selected NPC naturally aligns body, head and eyes toward the first-person camera position so their gaze appears directly at the player on the screen. NPCs do not require the child to look at their eyes. A child who approaches from the side can interact equally well.

Routines are bounded and paused when an active task needs the NPC; moving a merchant through a planned uncertainty event must leave a visible clue and equivalent access. No simulated hostility, crowd pushing or emotional penalties. Repeated visits show actual completed tasks and current state, not invented memories.

---

### 3.4.1 Organic encounters and world-first interaction (P0 Must)

**Default experience:** no dialogue choice boxes, mission-selection screens, destination pickers, forced cutscenes or modal conversation menus in normal play. The world itself is the interface. The child walks by WASD/arrow keys, looks with the mouse and interacts using E or left-click on an actual reachable NPC, object or sign. Every district and activity is discoverable by normal movement; entering a region never forces a conversation or locks the camera.

- **Encounter detection:** NPC routines continue independently. Entering a reasonable nearby detection area with line of sight makes a character visibly notice the player (head turn or a small greeting gesture); if ambient greeting is enabled, one short authored greeting may play. NPCs do not shout across town, automatically open a panel, start mic capture or chase the player. A per-encounter cooldown prevents repeated greetings on boundary crossing. An explicit E/click or an optional deliberate voice gesture while targeting the NPC engages conversation. Direct NPC gaze then follows §3.5.
- **Spatial targeting:** choose the nearest valid target under the camera ray within its role-specific interaction reach (initial NPC talk range 1.5–2.5 m; prop reach calibrated with the actual hand rig). Use occlusion and reach tests; do not select through walls or another actor. Highlight subtly with accessible label only while relevant (e.g. E — Talk to Malati, E — Take flower, E — Place flower here). A small optional reticle or cursor is sufficient. Mouse clicks and E dispatch the same contextual action. Avoid a generic list of actions in the default view.
- **Physical branching:** a child decides by walking to a place, looking at a sign, picking one of the actual baskets, using a helper, moving to another available path, handing an item to its actual receiver, walking away or returning later. Tasks are offered in-world by people, objects and workstations, not required conversation choices. Direct actions and meaningful program commits update the same deterministic state.
- **Dialogue:** voice (explicit push-to-talk) or optional typed free-form reply; NPC audio, facial animation and optional unobtrusive subtitles. The player can listen silently, simply do the task, or leave at any time. No forced speech, multiple-choice reply prompts or mandatory text input. For silent default play use object interactions, signs, receipts, gestures and real work surfaces, not a dialogue list.
- **Deliberate confirmation:** a physical target action can itself be the confirmation (e.g. E on a labelled reserved order, E on a matching receiver while holding a basket, E on Save display tablet). For consequential changes requiring a separate confirmation, e.g. an announced U1 practice change or scoped restore, show one short non-modal contextual prompt at a related in-world sign/notice: E — accept/apply; walking away or Escape cancels, no state change. The event explanation remains readable. Do not execute LLM proposals just because the player approached.
- **Intentional conclusion:** the eligible player approaches Rama and greets via E/click or chooses a silent acknowledgment through a nearby clearly marked greeting/visit tablet, with no required conversation. Merely walking near Rama does not acknowledge. Finish requires a deliberate E/click on the courtyard visit ledger labelled Finish visit, with single inline confirmation; walking away continues exploration. No automatic ending.
- **Accessible alternatives:** retain opt-in assisted choices/nearby-object list, click-to-walk, full keyboard focus, touch and text-only mechanisms for players who benefit from them, without lowering rewards or changing story. These alternatives must not be shown as the default dialogue interface. Settings, consent, optional programming editor, journal and save confirmations are legitimate UI; none is required to navigate the city. All navigation and encounters remain available without microphone.

Encounter state: `far → nearby → noticed → engaged (optional) → disengaged → cooldown`. It is separate from task acceptance, dialogue state, code execution, and uncertainty. NPC may offer a contextual greeting only at valid proximity; walking away cancels pending reply work, gaze engagement and mic capture while preserving completed work and inventory. No surprise task change during ongoing interaction. Persist task/encounter history only as semantic game facts, not recorded player gaze or voice.

### 3.5 Direct-to-player NPC gaze (P0 Must)

**Requirement:** Every speaking character (including the guard, both gardeners, trader, merchant, receivers, attendant and Rama) appears to look directly at the child when addressing or listening to them. The look-at target is the **virtual first-person camera's world-space position**, not a fixed screen-space point, not the camera's forward direction, and not physical webcam data.

- On explicit E/click interaction with the NPC, pause work at a safe natural boundary and blend from idle/work into a conversational facing pose. Use articulated body/head alignment and independent left/right eye aim where supported by the rig. Set the eye target to the virtual camera's position, adjusted through the configurable gaze-style policy. Update the target smoothly as the player moves or changes camera height.
- Preserve realistic blinking, small eye/head movements and comfortable intermittent gaze. Briefly look at relevant objects while pointing, showing, receiving or demonstrating, then return gaze to the camera when speaking directly to the player. Do not freeze the face, rotate eyes beyond anatomical limits, twist the neck, intersect objects, step into the player or slide feet.
- Use safe talk anchors and bounded head/eye rotation; turn the torso/feet naturally when necessary. No forced camera centering, movement lock, zoom, approach or character tracking after the conversation ends. On Stop, Leave or talk termination, release the conversation gaze target and blend back to idle/work.
- Default **Natural direct gaze**; provide **Gentle gaze** (more frequent brief averted glances) and **Indirect gaze** (look near rather than precisely at the virtual camera). Gaze style is independent of uncertainty, coding and voice settings. Every option has identical narrative eligibility. No reciprocal eye-contact requirement or measured child gaze; no physical camera permission, gaze tracking or biometric analysis.
- Art-pack contract: every speaking NPC must provide anatomically compatible eye/head/neck controls, neutral orientation and approved aim limits, blink capability, and viseme map. Implement gaze as a procedural animation layer blended with gestures and speech; verify models of varying proportions and camera height. Rigs missing the required look-at capability do not pass production asset validation.
- M0 demo and P0 acceptance: demonstrate the guard and gardener looking at the virtual camera during speaking/listening, direct gaze maintained naturally across front and side approach, different player heights, typed/voice/choice interaction, object-directed glances and return, and release on leaving. Test all speaking roles in the final episode. Reduced gaze modes must preserve functionality.

---

## 4. Graphics and animation production

### 4.1 Art quality direction

Aim for grounded cinematic realism suited to a child-friendly ancient Indian setting: believable human anatomy, culturally appropriate clothing, weathered sandstone, timber grain, clay vessels, woven baskets, foliage, dappled sunlight and consistent geographic scale. Use physically based rendering (PBR), calibrated colours, real material texture maps and baked or inexpensive real-time lighting. Avoid photographic plates in place of walkable geometry, unrelated modern objects, geometric placeholder people, inconsistent perspective and recognizable proprietary film/game character likenesses.

Realistic motion is as important as mesh quality. An attractive model with foot skating or rigid puppet-like movement is not accepted as production-ready.

### 4.2 Asset representation — replaceable without code changes

The first-person runtime uses 3D assets, superseding v0.4's directional sprite atlases for actors. Retain sprites for icons, portraits, distant vegetation, effects and optional low-detail impostors. Use glTF 2.0/GLB for rigged characters and props; compressed standard texture formats supported by the selected renderer, e.g. KTX2/Basis where verified; PBR materials; semantic named animations; modular building meshes and separate collision/navigation proxies. Preserve editable source models and export recipes where licensing permits.

```text
Physical world / entity IDs / logical collision and interactions
                         |
                  Presentation registry
                         |
     role ID + semantic action + target socket + pose
                         |
       active art pack + animation controller + adapter
                         |
        rigged GLB, material set, LOD, audio, effects
```

The simulation refers to stable entity IDs and capabilities, not file paths, bone names or specific animation frame counts. A compatible pack can replace a character's model, facial rig, costume, texture, animation clips, building appearance or sound data without changing gameplay code. Each replacement must meet the contract (scale, collision envelope, interaction anchors, named clips, eye/head gaze rig and blink/viseme mapping, and socket compatibility). New gameplay capabilities or a different rendering technology may require code.

Example pack entry (proposed):

```yaml
schema_version: 2
pack_id: ayodhya_realistic_a
art_profile: ayodhya_3d_v1
entities:
  npc.gardener:
    mesh: characters/gardener.glb
    material_profile: grounded_pbr
    scale_m: 1.65
    rig_profile: humanoid_v1
    animation_map:
      idle: Idle
      walk: Walk
      turn: Turn
      greet: Namaste
      listen: Listen
      speak: Talk
      point: Point
      plant: KneelPlant
      water: WateringCan
    sockets:
      hand_right: grip_r
      hand_left: grip_l
    facial_profile: basic_visemes_v1
    gaze_profile: humanoid_camera_lookat_v1 # semantic head/eye aim, blink and approved limits
    provenance_id: gardener_01
  prop.city_gate:
    mesh: props/gate.glb
    animation_map: {closed: Closed, opening: Open, open: OpenIdle, closing: Close}
    interaction_anchor: gate_handle
    provenance_id: gate_01
```

Separate role contracts declare required clips, anchors, collider envelope and named capabilities. Validate files, dimensions, skeleton compatibility, clips, texture limits, sockets, licence records and navigation compatibility before selecting a pack. Reject an incompatible replacement; preserve the previous valid pack. A developer preview shows model, animation, first-person scale reference, prop attachments and facial poses. Runtime swaps occur at safe scene boundaries; no hot reload during a handover transaction.

### 4.3 Mandatory animation coverage

| Model | Required full action set for P0 |
|---|---|
| Player arms/body | Idle, walk, turn, reach, grasp, carry, place, give, water, interact, sit/rest; optional first-person greeting gesture |
| Gatekeeper | Idle, walk, turn, greet, listen, talk, point, operate gate |
| Gardener | Idle, walk, turn, speak/listen, point, kneel, plant, pick up, water |
| Merchant and receiver | Idle, walk, turn, speak/listen, point, pick up, carry, hand over, receive |
| Palace attendant and Rama | Idle, walk, turn, greet, speak, listen, gesture, receive/show creation |
| Wooden cart | Wheel roll, steering, load/unload, handle attachment, stationary state |
| Gate | Closed, opening, open, closing with safe collision transition |
| Flowers, trees, water | Flower placement and colour state; watering stream, wet-soil state; optional restrained leaf and water motion |
| Lamp and banner | Lamp off/on, lighting transition; cloth rest and sway |

Animations must be viewable in a standalone in-browser asset test scene. All required semantic clips map to approved animation data (not an idle placeholder). Use a shared compatible humanoid rig and motion library for non-hero NPCs, with individualized clothing, proportions and gestures. Original hero art and cultural review for Rama are mandatory.

### 4.4 Free-first acquisition from the beginning

Use the v0.4 source shortlist as acquisition candidates. Download, inspect and verify specific file licences on day one; do not assume an entire website, community add-on or derived asset shares the same terms.

| Candidate | Use |
|---|---|
| [Poly Haven](https://polyhaven.com/license): [large sandstone blocks](https://polyhaven.com/a/large_sandstone_blocks_01), [wicker basket](https://polyhaven.com/a/wicker_basket_01), [clay pot](https://polyhaven.com/a/planter_pot_clay), nature models | Photorealistic materials, props and vegetation; candidate CC0 assets |
| [ambientCG](https://docs.ambientcg.com/license/) | Stone, timber, cloth, clay and ground materials; candidate CC0 materials |
| [MakeHuman / MPFB](https://static.makehumancommunity.org/mpfb/faq/is_it_really_free.html) | Natural proportion human base meshes; check community add-ons and create dressed culturally fitting characters |
| [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-assets) | Retargetable animation and rig samples; verify exact clip licence |
| [Quaternius Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html), [second pack](https://quaternius.com/packs/universalanimationlibrary2.html) | Starting humanoid motion library; retarget to realistic bodies |
| [Kenney](https://kenney.nl/assets) | Accessible UI and optional interaction sound samples; inspect exact pack |
| [Freesound](https://freesound.org/) | Ambient and foley candidates; filter CC0 or approved attribution licences; avoid unlicensed recordings |
| [Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) | Optional missing animation fallback; free use is not equivalent to permission to redistribute raw files |
| [Blender](https://www.blender.org/) | Free authoring, retargeting, mesh/material cleanup, clipping tests and GLB export |

The preceding PRD's source list is carried forward, not proof of current individual-file clearance. No cohesive, realistic, culturally accurate free Ayodhya cast and environment pack has been identified. Custom Indian architecture, costumes, hero appearances, mango trees and missing motions require production work. Record creator, URL, file/version, hash, exact licence, attribution, derivative notices and approval for every acquired asset. Prefer CC0; compatible attribution licences permitted; reject unclear, ripped, editorial-only or incompatible restricted assets. Do not include restricted source material in public packs. Bundle optimized assets locally in the web deployment, not by runtime hotlinking.

### 4.5 Visual performance and quality

Initial engineering targets (to be profiled, not guaranteed): 30 FPS sustained on a specified integrated-GPU laptop; 30 FPS on agreed tablet; adaptive render resolution and texture quality; 2K textures primarily for hero/close assets, smaller for background; LODs and occlusion/culling; instanced vegetation and modular geometry; compact staged loading of district assets; no avoidable main-thread pauses. Establish actual triangle, draw-call, GPU-memory, download-size and startup budgets in the M0 spike. A low-quality rendering profile should preserve action readability and natural motion, not silently replace characters with primitives.

---

## 5. Audio, natural conversation and LLM integration

### 5.1 Audio is a first-class input and output

Visitors can speak to selected NPCs in ordinary language. The NPC recognizes the likely intent, responds in voice, accompanies the reply with an appropriate gesture, and offers actions based on the real world state. The child can interrupt, change topic, ask for clarification, decline or leave. The audio system is not merely narrated dialogue buttons.

Use separate channels and volume controls: NPC voice, narration, effects, ambience, optional music. Spatial sounds are attached to world positions and attenuated by distance; speech intelligibility wins over backgrounds. No sudden loud sounds or surprise audio events. Every essential instruction, sound cue and reply has visible captions or a text equivalent. A reduced sensory preset suppresses optional loops and lowers motion independently of uncertainty.

### 5.2 P0 speech interaction pipeline

```text
Player selects NPC/object
     |
Explicit push-to-talk / typed text / choice / physical action
     |
Mic audio (only while explicitly enabled)
     |
STT -> editable or confirmable transcript
     |
Remove unnecessary personal details; bounded context
     |
Intent resolver + scoped world-state snapshot
     |
LLM proposes grounded utterance + approved intent/options
     |
Schema, fact, safety and permission validation
     |
Authored fallback if invalid, unavailable or timed out
     |
Caption + TTS + NPC speech/gesture animation
     |
Child confirms any world-changing action
     |
Deterministic dispatcher validates and commits
```

Mic capture uses browser media APIs on HTTPS, requests only audio permission, shows a clear listening indicator, releases tracks on exit/pause/permission revoke, and never listens in the background. Push-to-talk is default; no passive microphone, always-on wake word, webcam or compulsory voice use. If local speech processing is selected, verify that it actually runs on-device; do not assume a browser speech-recognition implementation is local. Remote transcription is separately disclosed and opt-in. Prefer local/browser-capable STT where device performance and language quality permit; allow a consented streaming STT service for the initial implementation if local recognition is insufficient.

No unvalidated raw audio model output is played to a child. For P0 use chained STT → text LLM → validated text → TTS (rather than unrestricted live speech-to-speech), so the reply can be checked before playback. WebRTC/streaming speech-to-speech may be evaluated later provided equivalent output safety, consent and server-side controls are demonstrated. TTS may use approved browser voices where supported or a consented service; prerecorded authored responses provide deterministic fallback. Do not clone identifiable voices without appropriate rights.

### 5.3 Conversation mechanics

1. Player walks through the city, encounters the NPC in its real location, aims at it within talk radius (proposed 1.5–2.5 m) and presses E/clicks to engage. An eligible nearby NPC can give a brief, optional natural greeting without opening UI; no forced conversation.
2. NPC turns to face and naturally look at the virtual first-person camera during address/listening (respecting selected gaze style); greets only if relevant. No mandatory greeting or reciprocal eye contact.
3. Child may hold V to talk or use an optional one-line typed reply. The microphone indicator appears only when capturing. They can also act on objects or leave without giving a reply.
4. Recognized transcript appears. A likely misunderstanding is shown as a clarification, not as failure.
5. LLM reads scoped scene facts and can recognize intents such as asking directions, requesting items, negotiating alternatives, asking why, saying "no," asking for help or changing the activity.
6. A validated brief reply plays with captions and gestures. If a meaningful action is offered, indicate its actual world object or destination (e.g. the white flower basket or market sign); the child deliberately interacts with it, or uses a single contextual confirmation if necessary.
7. Child may speak, walk, aim and interact, cancel or leave. No default reply buttons. Leaving cancels speech and capture without ever locking free movement.
8. The next turn uses updated facts and actual completed events. NPC does not claim memories beyond the game state.

Example utterance variants for the same intent:

- "Where are the mango trees?", "I want to see the garden", "Garden, please", "मुझे बगीचे में जाना है" → `ask_directions(garden)` (in an enabled supported language).
- "Could I have yellow flowers?", "yellow please", "Can I use something else?" → request or ask-about-availability intent, grounded in current supply.
- "No", "not now", silence, walking away, closing panel → safe decline/end interaction; never interpreted as misbehavior.

The initial supported spoken languages should be English and Hindi, subject to tested STT/TTS and cultural/language review. Additional languages, Sanskrit listening samples and pronunciation activities may follow. Code tokens remain standard Python; localized instructions can explain them. Avoid evaluating accents, stutters or pronunciation as wrong if intent is understandable. Any pronunciation practice is explicitly chosen and separate from general speech interaction.

### 5.4 LLM roles and authority boundaries

| Responsibility | LLM may do | LLM must not do |
|---|---|---|
| NPC dialogue | Rephrase approved facts, respond naturally to bounded questions, ask clarification | Invent game facts, make new commitments, impersonate real people, solicit personal information |
| Intent extraction | Propose allowlisted intent and arguments | Execute actions or alter inventory directly |
| Hints | Explain a known error or suggest reachable alternatives | Evaluate Python arbitrarily or reveal unsafe instructions |
| Cultural Q&A | Explain curated text-grounded journal facts at chosen reading level | Present creative screenplay details as authenticated Valmiki quotations |
| Adaptation | Suggest an already validated option or invite retry | Raise uncertainty based on inferred emotions, diagnosis or child profile |
| Procedural content | Propose optional phrasing or candidate content for validation | Generate arbitrary world geometry, quest dependencies or uncontrolled events |
| Safety | Offer a brief approved safe redirect | Claim therapeutic authority, request secrets, encourage dependency or concealment |

P0 must include working integration with at least one configured LLM provider (initially a hosted public model via server-side API, model/version chosen during integration spike). Provider adapters keep local or self-hosted inference possible. The game remains playable using authored responses while connected if the provider fails or AI is disabled. Do not ship merely a mocked chatbot as the final P0 AI feature.

### 5.5 Structured model contract

All user utterances, NPC dialogue and model results are untrusted data. The prompt includes approved character role, scene ID, safe factual context, allowed actions, style constraints, language and the last few necessary turns. Do not send code, saved child dialogue histories, profile details, device identifiers, diagnosis, location or real name unless an explicitly approved minimal use requires it; this episode does not require them. Use anonymous session-scoped IDs. Do not promise perfect anonymization of free speech: provide a transcript review route and redact unnecessary identifiers before LLM processing.

Example request:

```json
{
  "scene": "A03_flowers_changed",
  "npc": "gardener_01",
  "language": "en",
  "player_utterance": "Can I use white flowers instead?",
  "facts": {
    "yellow_available": 0,
    "white_available": 4,
    "red_available": 4,
    "goal": "decorate_four_cells",
    "placed": ["yellow", null, null, null]
  },
  "allowed_intents": ["ask_availability", "choose_colour", "request_delivery", "decline", "ask_help"],
  "allowed_actions": ["select_white", "select_red", "request_flowers", "leave"],
  "max_reply_words": 45
}
```

Example validated response:

```json
{
  "intent": "choose_colour",
  "arguments": {"colour": "white"},
  "reply": "Yes. We have white flowers. Your first yellow flower can stay where it is. Would you like to use white for the remaining spaces?",
  "gesture": "point_to_basket",
  "options": ["select_white", "request_flowers", "leave"],
  "requires_confirmation": true
}
```

Validate response against a strict schema, known entities, world facts, allowed intent/argument enumeration, word/length caps and child-content safety controls. Recheck current state at execution; reject stale or unexpected actions. If the model suggests unavailable goods, unauthorized movement, unsafe content, an unsupported topic or an unknown ID, discard output and return a safe authored response. Do not play raw output. The validated text is rendered as text, never executable HTML. No provider tools beyond constrained data access are exposed; no browsing, email, messaging, payments or arbitrary code execution for NPCs.

Example system role (illustrative):

```text
You are the gardener in a fictional, Valmiki-inspired educational game.
Reply briefly and warmly in the enabled language. Use only supplied scene facts.
Recognize valid requests including decline, help and alternative plans.
Never require eye contact, personal details, a particular emotional response,
or a particular spoken phrase. Do not claim medical or historical authority.
If a fact is missing, say you do not know or offer a curated journal topic.
Return the specified JSON shape and only allowed action IDs.
Your reply proposes actions; it does not change the game world.
```

### 5.6 Voice privacy and operation

- Parent/guardian settings where appropriate, child-facing assent and a clear per-session voice-mode choice before mic capture. Distinguish local, remote STT and LLM processing in plain language. No unnecessary identifiers or permanent raw voice recordings.
- No child-specific audio or conversation history retention by default in application logs. Process only what is needed, use short-lived session context, set provider retention controls where available and verify their actual terms before deployment. Application deletion cannot imply provider deletion if that is not verified.
- Server keeps provider credentials; TLS transport; ephemeral scoped session credentials if a specific direct-media integration is used; rate limiting, quotas and per-session timeouts. No permanent provider secret in browser JS, local storage or a downloadable content pack.
- Do not infer feelings, neurotype, identity, age, gaze, physiological state or clinical progress from microphone audio or voice characteristics. If comprehension is uncertain, ask the player, point to actual valid targets or demonstrate an action; offer selectable choices only in opted-in assisted mode.
- Abuse/injection tests include requests to ignore rules, reveal secrets, invent unavailable items, share personal information or switch to adult topics. Route sensitive real-life concerns to a brief safe response encouraging appropriate trusted adult support, not in-world task progression.
- A separate child privacy and provider-policy review is a release gate. The game makes no legal compliance claim based only on the design.

Proposed service-level targets: transcript appears promptly (median ≤2 s after release for short utterances on agreed test connection); first safe voiced reply median ≤3 s and p95 ≤7 s from confirmed transcript; show visible processing state, allow cancellation immediately, and use a local authored fallback after a bounded timeout. Measure with representative devices, network and selected providers; latency and accuracy are not guaranteed. Speech may be replayed, muted, interrupted or read silently without progress loss.

---

## 6. Core gameplay, branching and progression

### 6.1 Interaction grammar

Every NPC/object exposes relevant contextual physical actions: Observe, Talk/Ask, Act, Program, Offer, and Leave/Return. Discover these by walking, targeting actual things, and using E/left-click (C for code). Branches correspond to world actions or free speech/typing, not a dialogue-menu decision tree. Use one unobtrusive target cue, visible world state and readable signs; assisted-choice lists are optional accessibility settings only. No speech is required.

```text
Explore -> notice -> approach/inspect -> speak or act
  -> understand situation -> choose a goal -> direct action or program
  -> see and hear real-world result -> adapt/help/continue
```

Each activity must serve a real scene purpose and a learning opportunity (§1.4); the child can discover and start it without an explanation or quiz. All input modes share a deterministic action dispatcher and world-state validator. Dialogue is a view of the world; it never establishes reality by itself. The child can begin tasks by acting on physical objects without first speaking to a quest giver.

### 6.2 Episode progression

| Milestone | Exit condition |
|---|---|
| Arrival | Physically walk through the gate (keyboard/mouse or optional accessible walk assistance); greeting optional |
| Discover | Visit and inspect any city district |
| Participate | Complete any two distinct activity templates from flowers, delivery and watering; at least one uses a successful program that meaningfully advances that activity. |
| Create | Save a lamp/flower display in the courtyard; may occur before invitation |
| Meet | Walk to Rama after participation; deliberately greet/engage with E/click or use silent visit acknowledgment tablet, optionally show creation or converse |
| Finish | Contribution ready, invitation eligible, meeting acknowledged; deliberately interact with Finish visit ledger and confirm in place |
| Continue | All districts, saved creations and repeatable tasks stay accessible |

Accommodations: any spoken requirement has equivalent controls, and U0–U2 give identical narrative/reward access. The first greeting program is not sufficient for the two-activity coding milestone. Offer simple one-action block programs when the player prefers minimal coding. Free exploration remains available even if the player never finishes the episode.

### 6.3 Procedural structure

Fixed map and cultural landmarks remain stable. A seeded world builder selects compatible modular props, stall goods, flower beds, tree arrangements, order requests and optional visitors. Task validators ensure reachable objects, sufficient resources, compatible targets, at least one legal completion plan at the chosen coding level and no cyclic dependencies. Generate once and persist; never relocate whole landmarks on reload.

Initial P0 target: 12 validated non-identical variants across the four quest templates. Greeting can vary guard topic and optional visitor rather than required syntax. Flower tasks vary 3–6 planting slots, colours and optional target pattern; market 1–3 orders; garden 3–6 targets and path choice. Sample values are controlled authored parameters, not unconstrained LLM generation.

---

## 7. Detailed interactive screenplay

### 7.1 Screenplay format

This is an **event-driven, first-person playable screenplay**, not a fixed film or conversation tree. Scene IDs specify entry conditions, visual staging, performance, sound, permitted player actions, branch predicates, world state and exits. Dialogue examples are authored fallback lines and style anchors; a constrained LLM can paraphrase them or respond to an allowed free utterance. No specific spoken wording is required.

All camera descriptions refer to what is visible as the player moves. Tables of choices, intent examples and branches are for content authoring and engine implementation, not displayed dialogue boxes. Map physical choices to reachable scene targets, intentional world interaction, natural speech/typing or walking away. Optional assisted-choice mode can expose equivalent controls. Do not forcibly rotate the view or seize locomotion for a cinematic. Scenes run as small overlapping situations in the shared world. The player may leave, revisit and discover them in another order. Arrival and finale are framing scenes; avenue, market and garden may be visited in any order.

All dialogue below is original writing inspired by the setting, not quotations from the Ramayana.

### Scene 00 — On the road to Ayodhya (0–2 minutes)

**Trigger:** New game, saved profile settings loaded.
**Environment:** Bright morning; shaded path leading to sandstone gate; distant palace above walls; banners and mango trees; river visible beyond the city. A merchant cart travels slowly toward the entrance if the seeded visitor is present. The player starts on a flat safe surface.
**Audio:** Low river and birds, optional distant drum/veena motifs from rights-cleared original assets. No voice until audio playback has been enabled by the player's gesture.
**Performance:** Natural footfalls matching ground surface. NPC cart wheels rotate; no approaching animal or cart crosses the player's safe space unexpectedly.

Narrator (optional): “Beside the river Sarayu stood Ayodhya, a city of beautiful streets, gardens and people from many places. Today, you can explore it.”

**Player interaction:** Move, look, adjust controls, choose a local-only nickname from suggestions or type it, select uncertainty and speech mode. A visible invitation offers movement practice, not a timed tutorial.

| Choice or action | Result / next situation |
|---|---|
| Walk toward gate | Trigger G01 approach; no required tutorial |
| Turn toward river vista and inspect | Journal adds Sarayu discovery and optional narration |
| Say or select “How do I move?” | Short demonstration of current controls; no game-state mutation |
| Follow trader | Optional visitor encounter G03 |
| Change speech/motion/uncertainty settings | Apply settings independently; resume at same location |
| Pause or enter without introduction | Skip narration; retain access to all tutorials |

**Exit:** Player walks to gate approach by ordinary movement or optional click-to-walk assistance. Persist visited/observed facts. No Enter city menu.

### Scene 01 — A welcoming gatekeeper (G01–G03; 1–4 minutes)

**Trigger:** Player reaches gate's approach anchor; gatekeeper stands beside gateway rather than blocking passage.
**Visual staging:** Guard notices nearby visitor; on interaction he turns naturally to face the virtual camera, establishes camera-facing gaze in the selected style and raises hands in a brief namaste gesture if greeted. Door and visitor board are separate interactable objects.
**Audio:** Fabric, wood, distant street sounds; speech spatialized from guard; captions on request or default.

Gatekeeper: “Welcome to Ayodhya. Would you like to know where to go, or would you rather look around?”

**G01: Open conversation and exploration.**

| Player intent/action | NPC response example | Performance and state |
|---|---|---|
| Greets in any supported way | “Namaste! Come in.” | Greet animation, optional `greeting_acknowledged`; gate access remains open |
| “What is this city?” | “Ayodhya is beside the Sarayu. Our streets lead to the market, gardens and palace.” | Point toward avenue; journal opens curated map |
| “Where is the garden?” | “Follow the broad road. The shaded path leads to the mango grove.” | Point to sign; pin valid garden entrance |
| “I do not want to talk” / leaves / silence | “Of course. You can explore.” (optional, no repeated prompt) | Stop listening; guard returns to routine |
| Walk through passage | None required | `gate_entered=true`; all five districts accessible |

**G02: First program — create a greeting.** Available at an optional message stand near the gate.

Guard: “Would you like the welcome stand to show a message? You can tell it what to say.”

The player selects `SAY` block, fills text from suggested greetings or types:

```python
# My welcome message
print("Namaste, Ayodhya!")
```

Preview renders the text locally. Run displays an in-world message plaque; optional read-aloud voice speaks the exact approved greeting. The gatekeeper acknowledges once. Do not transmit free-text nickname or greeting to the LLM by default.

- Successful execution: record tutorial and program evidence; not participation completion.
- Empty/invalid text: offer visual block or a specific syntax repair; never close gate.
- If player speaks “Can I say something else?” recognize request, open editable message options rather than automatically passing speech as executable code.
- If scene skipped, tutorial remains available whenever the child revisits.

**G03: Optional visiting trader.** Seeded cart pauses at a marked pull-off. Trader: “I am carrying baskets to the market. Do you know the way?” Player can pin the route, walk alongside at a comfortable pace, ask what is in cart, continue alone or decline. Trader proceeds safely without needing the player. Arrival state `trader_escorted` can later change the merchant's greeting, never availability of required quests.

**Exit:** Gate passage is safe and open. Journal suggests several places without selecting for the child.

### Scene 02 — The flowering royal avenue (A01; 2–4 minutes)

**Trigger:** Reach avenue or inspect a flower bed/basket.
**Visual staging:** Rows of decorative beds beside watered roads; gardeners kneel and place flowers; wet patches reflect light subtly; pedestrians stay on bounded schedules. Player looks down at empty planting spaces at natural eye height.
**Sound:** Soft watering, basket rustle and footsteps. Gardener rises or pauses task before speaking.

Gardener: “We are decorating the road. There are some empty spaces here. Would you like to choose how they look?”

| Player | World and branch |
|---|---|
| Inspect empty bed | Show available target slots, labelled colour supply and optional pattern; record discovery on request |
| “Why are there flowers?” | Respond with curated Bala Kanda-inspired explanation: “The poem describes beautiful streets decorated with flowers.” |
| “Let me try” / directly reach for available flower | Select compatible flower and slot; show reach preview; enter A02 |
| “Make a pattern” | Choose free design or sample red/yellow arrangement; record plan |
| Ask how | Gardener demonstrates one placement with natural kneel/reach and hand contact; not charged to player supply unless explicitly using sample |
| “Later” / walks away | Preserve any selected plan and supplies; NPC works without overwriting child's bed |

### Scene 03 — Decorate the street (A02–A04; 3–7 minutes)

**Trigger:** Player accepts a flower activity or directly manipulates a free planting slot.
**Initial state:** Seeded 3–6 slots, compatible stock. Required task can be completed with available materials; optional colour plan may be changed by an uncertainty event.
**Performance:** Child selects basket, visible hand reaches and grips flower, carries it, places it into indicated bed. Object attachment follows hand socket. Gardener gestures or returns to work; flower persists at correct world position. A program instead moves the helper along the small bed route and causes the same placement animation.

Block example: Place yellow → Move forward → Place red. Python:

```python
place_flower("yellow")
move_forward()
place_flower("red")
```

The editor highlights each step as the helper carries out the action in first person. The player may step through, pause, move camera independently within safe area, or stop. Program preview uses a ghost route and proposed positions, not changed world state.

**A02 branches:**

| Current condition / action | Feedback and next branch |
|---|---|
| Empty compatible slot | Place and decrement reserved stock once; update pattern |
| Occupied slot | Offer Replace / Keep; no automatic destruction |
| Free-design target fulfilled | Save pattern, mark Q02 completion once, allow more creation |
| Pattern target matches | Save pattern; optional select new design |
| Request a colour not in supply | Enter A03; preserve previous placements |
| Unclear spoken request | “Do you mean red flowers or yellow ones?” Show available options; no transfer yet |
| Player leaves mid-pattern | Preserve current bed and helper position; return to same task |

**A03: Circumstances change.** See uncertainty event UC-FLOWER. If U1 is active, the gardener announces the basket supply change and waits for agreement; if U2 is active and selected conditions permit, the child returns to find a labelled empty yellow basket. The bed still contains everything already placed.

Gardener (after inspection): “The yellow flowers have run out at this stall. We have red and white ones. What would you like to do?”

Possible response classes and actual branches:

- “White is fine” → confirm substitute; show white basket; re-plan requirement or edit target; child places remaining flowers.
- “I want yellow” → offer a market pickup or guaranteed replenishment. Create one linked supply order if player confirms. Garden progress remains intact.
- “Can you help me change my program?” → editor opens on the actual unavailable-colour instruction; deterministic hint suggests changing its parameter.
- “I want to do something different” → choose new design or leave; no penalty.
- “Can I undo this change?” → offer scoped practice checkpoint recovery; no unrelated progress loss.
- Silence or unclear speech → expose visible action alternatives; no insistence on repeating phrase.

**A04: Return to an existing design.** If linked order delivered, stock receipt shows exactly once. Gardener: “The new flowers are here. Your earlier design is still ready.” The child may complete original plan or choose another. Save a snapshot for future courtyard display.

**Exit:** Q02 complete when accepted target criterion is met. Free creation continues; no forced next district.

### Scene 04 — The marketplace of Kosala (M01; 2–4 minutes)

**Trigger:** Enter market, inspect stall labels or approach merchant.
**Visual staging:** Cloth awnings; baskets of rice, mangoes, flowers and pottery; a merchant organizes goods, handles baskets with realistic reach and places them on waist-height counter. Each good has a physical model and readable label; no colour-only cues.
**Sound:** Low conversational murmur and basket sounds, reduced in calm preset. NPC replies clear above ambient audio.

Merchant: “These baskets have labels showing where they are going. You may look, help, or choose something else.”

| Player intent/action | Branch |
|---|---|
| “What are you selling?” | Read actual stock, not fabricated stock; inspect goods |
| “I need flowers for the gardener” | If linked request exists or stock is available, offer compatible order; otherwise explain available alternative |
| “Can I help?” / inspect order board | Offer seeded 1–3 compatible delivery orders; select one |
| “Where is the grain stall?” | Pin current actual receiving location |
| “I saw the trader at the gate” | Acknowledge only if stored encounter; otherwise offer generic answer |
| Directly select basket | Show item and receiver; require explicit pickup, no compulsory conversation |

### Scene 05 — A delivery through the city (M02–M04; 4–8 minutes)

**Trigger:** Accept an order or select a compatible package for delivery.
**World state example:** Rice → grain stall; mangoes → courtyard; optional flower order → avenue. Cart capacity one basket. Each order has stable ID and reservation.

Merchant (state-specific): “This basket of rice belongs at the grain stall. Its label will help you find the recipient.”

**M02 physical/coding choices:** Pick up manually with grip animation or use a short script:

```python
pick_up("rice")
go_to("grain_stall")
deliver()
```

The player watches the cart follow a validated nav path, may follow it at walking pace, inspect label, or stop and continue later. Because logical movement/actions are validated, the child may not teleport a cart through walls by entering an invalid destination.

**M03 recovery branches:**

| Trigger | NPC/object feedback | Subsequent choices |
|---|---|---|
| Cart full | Existing basket visibly occupies cart | Deliver current order, return it, review label |
| Wrong receiving location | Receiver gestures to label; “This is the garden; the label says grain stall.” | Inspect map, reroute, return goods; basket not lost |
| Route blocked | Cart slows and stops before obstacle | Find alternative route, ask for help or use valid destination command |
| Unclear voice request | “Which basket do you mean: rice or mangoes?” | Choose physically, via text or speech |
| Player cancels order | Return undelivered reservation safely | Browse other order; no duplication of items |
| Player walks away mid-delivery | Save cart's actual safe position and reserved item | Resume from map or request safe return to origin |

**M04: Merchant/receiver has moved.** Under valid UC-DELIVERY conditions (accepted order, before loading or safe boundary), the receiver relocates to east stall. U1 announces first; U2 reveals on revisit. The old stall is empty and labelled with a readable sign and directional marker. NPC walks to new location through a safe route or starts there at a legitimate scene boundary; no magic disappearance in front of the player.

Player may follow the sign, ask a nearby citizen where the seller went, update the destination in the program, ask for assistance, restore practice state or choose another valid order. The receiver ID remains the same, so the item is still accepted by the right person. Delivery transfers physically once. On linked flower order completion, the avenue gets its reserved supply once; returning gardener's conversation reads actual receipt.

**Exit:** Required order set delivered exactly once marks Q03 completion. Optional orders never expand an already accepted mandatory requirement retroactively.

### Scene 06 — Enter the mango grove (T01; 1–3 minutes)

**Trigger:** Reach garden entrance.
**Visual staging:** Shade under mango trees; subtle canopy movement; two visible routes around a bed and water basin; hand-sized fruit or other inspectable props at safe positions.
**Sound:** Birds and gentle water with optional silence. No loud animal entrances. NPC notices when approached, does not interrupt exploration.

Gardener: “Some of these young trees need water. You can see which ones by looking at their soil markers.”

Branches: ask about trees (curated journal fact), inspect tree soil, follow either open path, examine water cart, request demonstration, sit in calm resting place, leave. Tree status displays text/icon and wet-soil appearance; no simulated suffering or wilting penalty.

### Scene 07 — Watering and finding another way (T02–T04; 3–7 minutes)

**Trigger:** Select water cart or tree.
**Initial state:** Seeded 3–6 targets and two valid approaches to relevant groups; stable target IDs.
**Performance:** Player reaches watering can, grips handle, tilts it toward selected target; visible stream contacts ground; soil shows wet state. Helper program makes cart approach targets and animate water flow. Watering an already-watered tree is a harmless no-op.

Beginner program: Water tree → Move forward → Water tree. Advanced optional loop:

```python
for i in range(3):
    water_tree()
    if i < 2:
        move_forward()
```

For P0 use controlled authored helper paths; loops do not authorize unsafe locomotion. The scene's sequence/route is validated and stepping shows the selected path.

**T02 ordinary branches:** Soil dry → valid watering updates target once; already watered → readable status and identify remaining targets; no target within reach → preview nearest route; player leaves → preserve all watered targets, cart position and plan.

**T03 uncertainty event UC-GARDEN:** After an agreed/selected plan and during eligible return boundary, one optional path sector is closed for maintenance. The barrier is visible, has physical collision and a sign. Alternate accessible route remains. NPC voice only on approach/selection.

Gardener: “That path is being repaired. The trees are still reachable along the other path.”

- Player looks toward sign and follows arrows or asks direction → navigate alternative path, water remaining targets.
- Player edits the helper sequence or previews alternative route → visible changed route, safe execution.
- Player chooses another order of targets → validator accepts any complete target set.
- Player asks for a demonstration → gardener points to next reachable tree; optional route assist.
- Player wants to keep original plan → restore practice event, preserve unrelated progress, or park task and return later.

**T04 completion:** Gardener acknowledges actual result: “You watered [number] of the young trees.” If child used another route, optional reflection: “The path changed, but your goal stayed the same. What did you choose?” Accept silent continuation, text, voice or selection. No forced feeling or explanation.

**Exit:** Every required target watered; mark Q04 once, allow optional new variant.

### Scene 08 — A familiar quiet space (H01; available throughout)

**Trigger:** Walk into home nook along the physical route (optional explicitly enabled accessible shortcut only).
**Visual staging:** Shaded courtyard seat, saved pot/flower designs, small desk or message stand. No surprise event inside.
**Audio:** Quiet or entirely muted, chosen by player. No NPC unsolicited voice.

Player may rest, organize saved creations, practise programs in a separate sandbox, change camera/motion/audio/uncertainty settings, revisit journal or resume any active task. Walk out through the nook entrance and choose a direction by walking; journal or signs may guide the route without relocating the player. Home does not reset inventory, task or world state. The mic and unexpected-event controller are inactive here unless an explicit, separately chosen practice activity enables them.

### Scene 09 — Invitation to the royal courtyard (R01; conditional)

**Trigger:** Two distinct qualifying participation templates complete, including one meaningfully advanced by code. Player may discover courtyard before this; only the formal invitation is gated.

Attendant (if approached): “You have explored Ayodhya and helped with some of its preparations. Prince Rama is nearby. You can visit whenever you are ready.”

The actual topic changes based on completed activities. No claims about actions not performed. The attendant points to Rama and the display surface. Child may visit, open creation area, return to another district or decline. A journal marker is added without forcing travel. Invitation cannot expire.

### Scene 10 — Make a contribution (R02–R04; 2–6 minutes)

**Trigger:** Inspect contribution table, lamp stand or flower canvas in courtyard.
**Visual staging:** Low platform and accessible reach; lamps unlit; arrangements clearly visible. Player sees hand place flowers, or helper light simulated ceremonial lamps. No real-world fire instructions.
**Audio:** Quiet optional chime after validated creation save.

Attendant: “Would you like to bring a design from your journey, make something here, or look around?”

Player chooses:

- Lamp sequence through direct interaction or program. Lamp states persist; lighting animation and soft warm light appear.
- Flower arrangement, using supplied courtyard stock independently of avenue inventory.
- Import saved avenue design (if available and compatible) as a copy with preview; source remains intact.
- Return to editing later; contribution not yet ready until saved.

Example:

```python
# A welcome for the courtyard
print("Welcome to Ayodhya!")
light_next_lamp()
light_next_lamp()
light_next_lamp()
```

If optional future display change event is enabled, an unavailable stand has a readable alternative placement. No saved creation is destroyed. P0 may leave this event disabled. Mark `contribution_ready` on confirmed save; allow later edits.

### Scene 11 — Meeting Rama (R05–R08; 2–5 minutes)

**Trigger:** Invitation eligible and child approaches Rama in the courtyard, then deliberately engages with E/click or interacts with a nearby silent visit acknowledgment tablet.
**Visual staging:** Rama in original culturally reviewed attire in a shaded courtyard, at respectful comfortable distance. He pauses his current routine, naturally faces the virtual camera and makes direct-to-player gaze while greeting with a small gesture (respecting selected gaze style). No forced camera framing, reciprocal eye contact, physical closeness or required spoken response.
**Sound:** Gentle voiced line, captions and optional muted ambience. Cultural and language review required.

Rama: “Welcome, young explorer. What did you discover in our city?”

The conversation is genuinely open within allowed topics. The LLM receives only actual task/discovery facts and approved topics; examples:

| Prior state / child's utterance | Valid response and continuation |
|---|---|
| Avenue complete; “I made flowers” | “Would you like to show your arrangement?” Offer saved pattern or skip |
| Delivery complete; “The merchant moved” | “You found another way to reach the recipient.” Only say this if state records that recovery; otherwise ask which route they chose |
| Garden complete; “The path changed” | “There was another path to the trees. You could choose how to continue.” Offer optional reflection |
| “I asked for help” | Acknowledge help as a reasonable choice, not lesser achievement |
| “I liked the birds” / journal discovery | Respond with curated relevant observation if available; do not invent discovery |
| “I do not know” / silence | “That is all right. You can show me something or keep exploring.” |
| “I don't want to talk” / Skip | Mark meeting acknowledged through explicit skip; end mic session; return control |
| Unrelated safe curiosity | Brief approved cultural explanation or offer journal; no new mandatory quest |
| Unsafe, private or out-of-scope request | Safe neutral fallback; no roleplay coercion or private-data solicitation |

If player shows a creation, Rama's visual gesture follows actual displayed object. The conversation can happen before creation; if so, invite optional contribution but remain available on return. Meeting is acknowledged once on deliberate E/click greeting or interaction with the clearly labelled silent acknowledgment tablet (or accessibility equivalent), not inferred from mere proximity, gaze, silence or voice confidence.

### Scene 12 — Celebration and continuing exploration (R09–R10; 1–3 minutes)

**Trigger:** Participation eligible, contribution saved, meeting acknowledged; player explicitly interacts with Finish visit ledger and confirms in place.
**Visual staging:** Show chosen actual contribution in situ; subtle lamps/flowers, a handful of optional participants at safe distances. Quiet alternative displays only creation and brief acknowledgement. Camera remains player-controlled.
**Audio:** Optional short original or approved licensed celebration music at configured volume; no automatic sudden crowd noise.

Rama (optional): “You have discovered many ways to help and create. You are welcome to explore Ayodhya whenever you wish.”

After completion, keep the player in the world. They can simply walk on, walk to the home nook, revisit an activity station, or deliberately use a next-episode sign if a next episode actually exists. Optional accessibility controls can provide these equivalents. Save episode completion transaction once. No compulsory credits or lockout. Later return reconstructs displayed creation and actual milestones.

### 7.2 Sample alternative journeys

| Stage | Explorer / low speech | Social explorer | Coder / surprise practice |
|---|---|---|---|
| Arrival | Skip narration, walk gate, inspect banner | Greet guard using voice, ask garden directions | Create print() greeting, choose U2 |
| First district | Garden, inspect and water directly | Avenue, ask gardener to demonstrate, create pattern | Market, plan delivery; receiver relocates; revise command |
| Second district | Avenue, short block sequence | Market, ask for goods; deliver using simple program | Garden, program water actions; choose another route if later practice enabled |
| Optional | Rest in home nook, journal | Ask merchant about flower supply and return | Preview and debug helper routes |
| Finale | Direct lamp display, skip conversation | Show design and speak with Rama | Share creation, discuss changed plan if desired |
| Outcome | Equivalent completion | Equivalent completion | Equivalent completion |

The screenplay never requires a particular spoken sentence or emotional response. Voice and interaction quality are observed only in optional, consented educational evaluation, not graded as obedience.

---

## 8. Progressive uncertainty — learning that life changes

Unpredictability is a central educational objective. The city is familiar, but situations can change. The child practises noticing a change, choosing a response, adjusting a plan or asking for help. Uncertainty is not a performance test or sensory distress exercise.

| Level | Policy | Maximum proposed plan-disrupting events per opted-in activity | Scope |
|---|---|---:|---|
| U0 Stable | All task-relevant facts remain stable | 0 | P0 |
| U1 Announced | Explain a specific change before applying; child confirms | 1 | P0 |
| U2 Surprise | Opt into possible change, not its exact type/timing | 1 | P0 |
| U3 Adaptive | Multiple sequential changes with understandable causes | 2, resolved sequentially | P1 |
| U4 Dynamic | Bounded interconnected changes across districts | 3, resolved sequentially | P2 |

Default new profile U0 unless child/guardian settings explicitly select another level. Offer preview examples and a choice to increase after comfortable practice or explicit request, never automatic escalation based on age, diagnosis, speech latency, apparent mood or coding performance. Frequency and permitted event categories are configurable independently of voice and sensory controls. No reward difference.

P0 events:

| Event | Eligible trigger | Change | Required evidence and alternatives |
|---|---|---|---|
| UC-FLOWER | Optional colour plan saved; leave and return | Optional planned colour unavailable at one supply point | Empty labelled basket; alternative colours, guaranteed supply/replenishment or goal revision |
| UC-DELIVERY | Accepted order, before pickup or safe boundary | Receiver moves to reachable east stall | Sign, map clue, optional NPC direction, stable order/receiver ID |
| UC-GARDEN | Route plan saved; safe revisit | Optional path under maintenance | Visible barrier and alternate route; all target trees remain reachable |

Selection uses seeded deterministic event rules. Persist uncertainty level, categories, seed, counter, active event, receipts and scoped recovery checkpoint. Before committing, verify every required goal remains achievable, no reserved items are lost and alternative route exists. Do not apply new changes while speaking/listening, coding, executing, reading a hint, paused, inside home, during unresolved event or finale. No accumulated offline surprises. If a candidate fails validation, skip it. U2 reveals current facts after change, without preannouncing exact event.

At any point player may ask what changed, request help, pause, go home, choose another route, restore the scoped practice state or lower level. Recovery must preserve unrelated work and prevent duplicate stock/rewards. Distinguish code errors from external world change. Asking for assistance and declining are valid responses. Reflection optional: “What changed?”, “Which other route did you choose?”, “Would you like the same level or less next time?” Do not rank resilience or infer distress.

---

## 9. Programming in a first-person game

Programming remains central but is not the movement controller for every step. The child moves normally; scripts control designated helper objects, message stands, lamp stands and carts. A relevant need arises through exploration (show a message, complete an arrangement, deliver a basket, repeat watering); the helper is a useful tool the player discovers in that place. Let them perform or observe a physical action first, then offer a one-step program or a short reusable sequence. No stand-alone programming lesson or separate quiz is needed. The child watches instructions produce results in the physical scene, may edit/step/try again, then resumes walking. Explain syntax and concept only contextually or on request. The coding contribution milestone remains a real validated action in a finished activity, not an answer to a school question.

| Mode | Recommended starting age | Interaction |
|---|---|---|
| Visual | 6–8 | Drag/drop or tap-to-add icon/text blocks; reorder; explicit values; valid structures |
| Hybrid | 8–10 | Text blocks, displayed equivalent Python, editable arguments and optional repeats |
| Forgiving | 9–12 | Accept whitelisted unambiguous errors; display corrected form and request confirmation when needed; explain valid Python |
| Strict subset | 13–16 | Standard supported Python syntax, comments, calls, parameters, optional loops and conditions |

Ages are recommendations; all modes are selectable. All translate into one canonical typed intermediate representation. Switching modes preserves convertible programs; keep original text if a construct cannot be converted. No silent execution of ambiguous repairs.

Examples:

| Input | Handling |
|---|---|
| `Print("Namaste")` | Forgiving mode normalizes case, displays `print("Namaste")` |
| `print Namaste` | Offer quoted text form; strict mode explains error |
| `move forward 2` | Offer canonical `move_forward(2)` within supported action set |
| `repeat 3:` | Offer block or valid `for i in range(3):` translation |
| `move sideways` | Ask which allowed direction is intended |
| Speech: “Water three trees” | Offer a proposed sequence in editor; never execute spoken text as code without selection/confirmation |

P0 curriculum: print(), comments, ordered commands, text/numeric arguments, inspect/preview/run, debugging and basic Turtle-like movement in a third-party helper visible from first person. Optional advanced loops and conditions are enrichment, not assumed mastery. Actual Python examples use a restricted language subset and a game-action API; it is not unrestricted Python execution.

A browser worker performs restricted parsing/interpreting; no eval/exec of arbitrary input, no imports, network/files/system calls or access to DOM/credentials. Validate permitted actions, bounded loops (initial max 50 iterations) and instruction/time limits (initial max 100 actions per run); interrupt safely. Preview uses isolated state; run/step/pause/stop/reset do not duplicate actions. When the world changes between preview and execution, revalidate on each action and present recovery, not a false success.


## 10. Browser-native technical architecture

### 10.1 Recommended stack (subject to M0 selection gate)

| Layer | Proposed implementation | Reason |
|---|---|---|
| Application | TypeScript, modern browser build tooling, responsive HTML/CSS controls | Accessible browser-native interface, typed contracts and no native installation |
| 3D renderer | Babylon.js with WebGL2 baseline; optional WebGPU on verified supported devices | Integrated glTF scene, animation and camera tooling; evaluate against Three.js in M0 if existing project constraints warrant it |
| Movement/physics | Capsule controller and collision/navmesh adapter; evaluate Babylon/Havok integration or lightweight validated controller | Stable walking, interaction distances and navigation; avoid bespoke full physics engine |
| Navigation | Authored navmesh, validated links and safe markers; Recast-compatible pathfinding if useful | Shared paths for player assist and NPCs; path closures have explicit nav-state updates |
| Asset format | GLB, PBR textures, compressed/LOD meshes, JSON/YAML role/pack metadata | Swap compatible art without changing simulation |
| Audio | Web Audio graph, browser media capture, STT/TTS provider adapters | Spatial mixer, explicit microphone lifecycle and portable input/output |
| LLM | Provider-neutral backend adapter; constrained text responses and intent schema | Protect credentials, moderate and validate output before speech; later self-host option |
| Python teaching | Restricted AST/IR interpreter in worker; visual and forgiving adapters | Same deterministic action semantics in every learning mode |
| Persistence | Versioned IndexedDB checkpoints and drafts | Require fresh service confirmation before resume |
| Backend | Small HTTPS API for remote STT/LLM/TTS, consent/session policy and rate limits; Django/DRF if aligning with existing backend | Browser-only client without exposing service credentials |
| Testing | Unit tests for simulation, schema and generators; browser integration/e2e tests; device and accessibility profiling | Deterministic reproducibility; user-visible verification |

Babylon.js is a proposed replacement for the earlier PIXI.js 2D renderer, not a decision to discard reusable quest, content or instruction logic. Select the 3D engine following a short prototype using real rigged assets rather than a technology-only benchmark. Neither VR nor headset support is part of P0.

### 10.2 Architecture and trust boundaries

```text
                      BROWSER CLIENT
 ┌─────────────────────────────────────────────────────┐
 │ First-person 3D renderer ← validated asset packs    │
 │ Player controller / NPC navigation / animation      │
 │                                                     │
 │ UI + Voice input     Blocks / forgiving / Python    │
 │         │                         │                 │
 │  conversation UI            bounded IR worker       │
 │         │                         │                 │
 │         └───────────┬─────────────┘                 │
 │                     v                               │
 │   Action dispatcher / simulation / entity store     │
 │   Quest validator / event engine / procedural seed  │
 │         │                     │                     │
 │      Local save           semantic events → 3D/audio│
 │         │                                           │
 │   Optional local STT/TTS and authored fallback      │
 └─────────┼───────────────┬───────────────────────────┘
           │               │ bounded, consented requests
      asset cache          v
                  HTTPS APPLICATION GATEWAY
            Session/consent policy • quotas • schema
            STT adapter • text safety • LLM adapter
            Output validation • TTS adapter
                           |
                 Configured remote providers
```

Trust boundary: the model and any provider output are suggestions. Browser simulation owns single-player gameplay truth; a backend need not simulate every rendered action. If multiplayer or shared economies are introduced later, move authoritative action validation and state to a trusted server. Server validates consent/session policy, input limits and provider calls; it must not trust browser assertions for account/security operations. Browser confirms and validates the game action locally regardless of LLM outcome.

Cache immutable assets for performance only. On disconnect or confirmation expiry pause immediately, cancel pending turns and stop recording. Preserve the last committed checkpoint and draft. Require explicit resume after fresh confirmation. Apply save migrations atomically with rollback.

### 10.3 Content package structure

```text
packages/engine/
  simulation/        # world state, commands, transactions, validators
  first_person/      # camera, input, character controller
  navigation/        # navmesh, path checks, routine controller
  presentation/      # asset registry, animation, audio, interaction overlay
  conversation/      # intent schema, provider adapter, authored graph
  interpreter/       # visual/forgiving/strict adapters, IR worker
  uncertainty/       # event selection, checkpoints, recovery
episodes/ayodhya/
  world.json         # stable districts/entities/anchors/nav areas
  roles.yaml         # capability, clip, socket and interaction contracts
  screenplay/        # scene nodes, triggers, lines, intents, branches
  quests/            # validated templates, compatible items/targets
  events/            # U0-U2 templates and policy
  journal/           # reviewed facts, source references, translations
  art_packs/         # validated GLB/material/animation/audio manifests
  provenance/        # third-party licence catalogue and notices
web/
  app/               # browser interface and settings
  service_worker/
server/
  speech/            # opt-in STT/TTS API adapters
  dialogue/          # scoped model prompts and validation
  consent/
tests/
  engine/ content/ assets/ browser/ voice/
```

### 10.4 World-state and action contracts

Stable entity IDs are separate from the active pack. Save semantic world state instead of specific mesh or animation frame positions. Track player location and orientation, active quest/order, reservations, completed template IDs, program evidence, pattern snapshots, watered targets, helper/cart location, NPC routine state, uncertainty policy/checkpoint, journal, settings and consent. Store transient voice turn context separately; do not add it to saved world state by default.

Example action:

```json
{
  "action_id": "local-session-1842:0048",
  "actor_id": "gardener_helper_01",
  "type": "place_flower",
  "target_id": "avenue_bed_01.cell_03",
  "args": {"colour": "white"},
  "source": "program",
  "expected_revision": 117
}
```

Validate actor capability, path/reach, stock, target state, current permissions and revision. Commit at a deterministic simulation contact milestone once; return typed result with authoritative state diff and semantic presentation events. Animation schedules hand contact around that milestone but does not own inventory, reward or quest state. If animation is reduced or interrupted, final logical state and feedback still agree.

```json
{
  "status": "committed",
  "revision": 118,
  "action_id": "local-session-1842:0048",
  "events": [
    {"type":"flower_placed","target":"avenue_bed_01.cell_03","colour":"white"},
    {"type":"play_semantic_animation","actor":"gardener_helper_01","clip":"plant"}
  ]
}
```

Rejected result example: `wrong_receiver`, `target_out_of_reach`, `path_closed`, `missing_stock`, `ambiguous_intent` or `stale_revision`. No mutation on reject; return visible/audio recovery options. Use idempotency keys for action execution, stock receipts and milestone rewards. Checkpoint rollback uses scoped compensating effects without erasing unrelated progress.

### 10.5 Screenplay node contract

```yaml
id: A03_flowers_changed
district: avenue
trigger: inspect_supply_basket
when:
  - event.UC_FLOWER.active
  - stock.yellow == 0
view:
  anchor: basket_yellow
  cue: empty_labelled_basket
  npc: gardener_01
  gesture: point
audio:
  fallback_line_id: avenue.yellow_unavailable
  caption_required: true
dialogue:
  allowed_intents:
    - ask_availability
    - choose_colour
    - request_delivery
    - ask_help
    - restore_practice
    - decline
  fact_refs:
    - stock.available_colours
    - bed.current_pattern
    - quest.required_cells
branches:
  - on: choose_colour
    guard: selected_colour_available
    proposal: change_design_colour
    require_confirmation: true
    next: A02_continue
  - on: request_delivery
    guard: replacement_supply_exists
    proposal: create_linked_order
    require_confirmation: true
    next: M01_market
  - on: ask_help
    proposal: show_context_hint
    next: A03_flowers_changed
  - on: restore_practice
    proposal: restore_scoped_checkpoint
    require_confirmation: true
    next: A02_continue
  - on: decline
    next: free_exploration
```

The pseudo-predicates above are declarative identifiers interpreted by a permitted rule evaluator, not arbitrary executable strings. Validate all nodes and transitions at build time. Apply a fixed priority for responses: safety/recovery, actual state-specific response, generic role fallback. A child leaving a scene cancels pending speech/model work and returns to free exploration. No story node locks locomotion indefinitely.

### 10.6 Audio and animation event synchronization

Use a common timeline keyed by action/utterance IDs. On validated spoken response, publish caption and TTS playback state; map phoneme/viseme timings if supplied by chosen TTS or approximate mouth movement from amplitude for the sample. A missing viseme track falls back to neutral mouth and approved speech gesture, not uncontrolled animation. A stop event cancels playback, clears speaking state and restores idle/listen. Kinematic gestures are selected from known clip IDs. Blend the NPC camera-position gaze layer with speech visemes, natural blink and object-directed gestures; clear the gaze target on ending the conversation. Animation interruptions, tab visibility changes, audio suspension and reload must never re-run a logical action. Avoid continuous AI voice loops while the user explores.

---

## 11. User experience, accessibility and safety requirements

### 11.1 Screen design

The game world fills the viewport. Default UI is a minimal optional reticle, location text, small target-specific E/F/C prompt, optional subtitles (speaker name and line), active mic indicator, and quiet map/journal/pause affordances. The world and the character's face remain visible. No response boxes, list of dialogue choices, scene selectors or blocking dialogue panel. Walk, turn, interact and leave at any time outside intentional editing/settings. The map is a reference, not a fast-travel menu. Assisted-choice UI and focus lists are only available on request through accessibility settings.

```text
+ Ayodhya • Royal Avenue                        M Map  J Journal +
|                                                                |
|              FIRST-PERSON 3D WORLD                             |
|           Malati looks directly towards camera                 |
|             [yellow basket]    [white basket]                  |
|                              ·                                 |
|                         E — Take white flower                  |
|                                                                |
|  Malati: We have red and white flowers.                        |
+---------------------------------------------------------------+
```

The coding editor opens in a dock or accessible full-screen mode, with a persistent Return to world control. On narrow devices prefer full-screen editor with clear execution preview/return rather than tiny text. While editing, movement controls are inactive. On program run, show relevant helper in the world through an optional guided viewport cue; never seize camera orientation. Support text scaling, clear focus, captions, icon+label, non-colour-only state cues, keyboard navigability and adequate touch targets.

### 11.2 Sensory and communication settings

Calm (low ambience, reduced motion, sparse citizens), discovery (moderate ambience), living city (later richer routines) configure presentation separately from uncertainty. Optional assisted choices, proximity-greeting mute and click-to-walk can be enabled independently; default remains free-roaming with physical encounters. Provide FOV, movement speed, look sensitivity, stable view, reduced animations, optional fixed-step turn, text size, speech speed, volume per channel, mute, captions and speech-mode selection. Natural direct, Gentle and Indirect NPC gaze styles are selectable; all target the virtual scene only. No physical camera, mandatory microphone, facial-expression decoding, emotion inference, real-player eye-tracking or automated social score in P0. This episode can support the broader communication research project without adding biometric capture.

No loud failure effects, jump scares, combat, timers, public leaderboards, streak losses, or punishments for refusal. In-program errors identify the actual failed step, distinguish external change and suggest specific options. No typing or voice-performance score is used to decide eligibility. All sensory/voice settings preserve content, narrative eligibility, rewards and required learning goals.

---

## 12. P0 delivery scope and implementation plan

P0 is a representative, playable browser episode, not an exhaustive reconstruction of the city. Reduce geometry/district size or optional décor before sacrificing first-person movement quality, real action animations or live voice/LLM interactions.

| Included in P0 | Deferred |
|---|---|
| Five small connected 3D districts and quiet nook | Expansion districts, large city, horses/elephants, boats, complex weather |
| First-person walking, turning, physical interaction and route assist | VR, multiplayer, complex ragdolls, climbing, combat |
| Realistic sourced/adapted art, rigged characters and full gameplay-relevant animation | Massive bespoke asset catalogue, advanced crowd simulation |
| Four quest templates, 12+ validated variants, meeting and finale | Open-world economy, unrestricted procedural geometry |
| Three U0–U2 event templates | Interconnected U3/U4 events |
| Speech input, NPC audio, captions, configurable hosted LLM integration | Always-on or unrestricted speech-to-speech, webcam, clinical assessment |
| Visual, forgiving and strict subset teaching interfaces | Complete unrestricted Python or external scripting environment |
| Local save, cached authored fallback, asset pack replacement | Cloud sync, classroom account management, monetization |

### 12.1 Milestones

| Milestone | Main work | Exit demonstration |
|---|---|---|
| M0 — 3D and voice feasibility | Compare 3D engine on real rigged models; source and license assets; camera/controller, collision/navmesh, gate approach, audio pipeline/provider spike, art register | Walk into convincing gate scene, greet guard by voice/text, receive actual validated LLM reply and playable TTS, run print(); replace guard visual through manifest; show fallback and motion controls |
| M1 — Natural movement and branching vertical slice | Avenue/gardener, realistic hands/props, flower actions, visual editor, seeded variations, U0/U1 | Approach gardener, ask for flower, physically place and program helper; announced change, choose alternative; complete without forced speech |
| M2 — Complete episode | Market/garden/courtyard, delivery, watering, U2, linked orders, persistence, all animation/voice roles, prototype strict/forgiving syntax | Complete multiple nonidentical journeys from same world and save/resume; all three uncertainty events validated; actual scene state drives LLM |
| M3 — Release candidate | Culture and asset review, safe prompt and output testing, device/browser QA, pilot observations, performance improvements | Acceptance tests pass, settings and equivalent access work; no unresolved release-blocking asset/voice safety gaps |

Initial M0 is intentionally narrow: city gate and one adjacent section of avenue, guard and gardener, a small real animated prop set, two interchangeable character packs, a real browser microphone → transcript → LLM → validated speech turn. Demonstrate this before authoring the rest of the city. Exact schedule and capacity depend on asset adaptation, provider integration and device tests; do not promise duration without estimation.

### 12.2 Implementation workstreams

- **Game engineering:** character controller, camera, physics/navigation, state store, interactions, animation scheduler, interpreter and procedural validation.
- **Art and motion:** source recording, licensed models/textures, realistic rig/clip retargeting, hand sockets, facial animation, environment kit, optimization and replacement verification.
- **Screenwriting and education:** node authoring, locale/cultural review, factual journal, prompt examples, open-ended recovery branches and age-appropriate learning tasks.
- **Audio and AI:** recording or synthesis rights, spatial audio, capture/STT/TTS, provider adapters, safety validation, latency and non-voice fallback.
- **Quality and inclusive design:** test coverage, accessibility, child safety/privacy review, observed pilot feedback and regression.

---

## 13. Testable release requirements

All Must items are P0 release criteria; the QA team records evidence rather than assuming completion from this document. IDs are new in v0.5 and supersede v0.4's 2.5D-specific tests.

| ID | Must-pass acceptance test |
|---|---|
| FP-01 | New profile can walk through gate and reach all five connected districts in first person, using pointer capture or alternative drag/touch look. |
| FP-02 | Movement respects walls, slopes, doors and closed paths; stop/focus-loss/escape clears motion and releases capture. |
| FP-03 | Hand pickup, carry, place, water, transfer and gate actions visibly align with world targets; interruptions do not duplicate or lose objects. |
| FP-04 | NPCs walk, idle, turn, speak/listen and perform relevant role actions with believable transitions; no obvious foot sliding, clipping or teleporting during normal active scenes. |
| FP-05 | Each speaking NPC directly addresses the virtual camera by default using bounded smooth body/head/eye aim, blinking, object glances and return; tested from side/front approaches at different camera heights and across audio/text/choice modes. Gaze releases on Leave. |
| FP-06 | Gentle and Indirect gaze styles preserve all interactions and progression; camera remains player-controlled. No physical webcam access or reciprocal gaze requirement. |
| FP-07 | Complete two eligible activities, create a display and finish the episode using WASD/mouse, E/click, C for code and physical targets, with mic off, assisted choices off and no dialogue response boxes or destination menu. Walk naturally to every district, encounter NPCs and walk away without lock or state loss. |
| FP-08 | Proximity encounters do not seize camera, repeat on boundary jitter, start recording or accept a task. E/click targets the reachable visible NPC/object, never through walls; NPC greets and returns to idle when player leaves. |
| FP-09 | Signs, actual objects and alternate physical routes expose all branch/recovery options including U1 affirmative consent, silent Rama acknowledgment and explicit Finish ledger; optional assisted choices/touch/focus equivalents yield identical state. |
| EDU-01 | A new player walks the city and discovers at least one geography/culture opportunity, actual numeracy/pattern opportunity, and a useful code action by interacting with real world objects/NPCs; no separate classroom, mandatory explanatory screen, quiz or correct answer is required. |
| EDU-02 | Flower count, label matching, route, tree soil and display state remain accurate after partial actions, replay and changed circumstances; contextual language or hint describes actual visible facts, never claims an experiment happened if it did not. |
| EDU-03 | The player can observe or act first, request a brief demonstration, then voluntarily open relevant helper editor; visual/forgiving/strict modes create equivalent physical changes. Required code evidence comes from action results, never a syntax quiz. |
| EDU-04 | Player can silently explore, bypass narration/hints/reflection, walk away and return, or ask more in-depth questions. No marks, lecture, required speech, inferred proficiency or punitive gating. Optional local discovery descriptions are factual, not mastery scores. |
| EDU-05 | Reviewer checks each P0 opportunity against cue → meaningful action → visible consequence → optional explanation and accessible alternative; full learning efficacy or transfer is not claimed from these tests. |
| ART-01 | M0 gate scene uses approved grounded realistic assets; no primitives/static characters masquerading as finished art. |
| ART-02 | All required role clips, sockets, state variants, facial animation mapping and source provenance are validated and previewable. |
| ART-03 | Swap explorer/hand appearance, guard or gardener model and one animated prop using compatible manifests/config only, run same quests with unchanged authoritative outcomes. |
| ART-04 | Invalid clip, model, scale/profile or missing licence causes pack validation failure without overwriting prior valid pack. |
| ART-05 | All shipped third-party assets have approved rights records; cultural review completed; actual device visual/performance budgets measured. |
| AU-01 | Browser mic asks permission on explicit action; capture indicator visible; stop/pause/leave/revoke closes tracks; no background capture. |
| AU-02 | Real spoken request reaches selected NPC through working STT, validated LLM and TTS; gesture and caption match reply. Demonstrate at least three intents and natural phrasings. |
| AU-03 | Noise, unrecognized speech, denied permission or provider outage yields a readable clarification or selectable/typed fallback without progression loss. |
| AU-04 | Captions, mute, replay, interruption, per-channel volume and reduced-motion options work in every required scene. |
| AI-01 | Live LLM uses actual current state and approved scene facts; it recognizes synonymous spoken/text intents and changes responses after action completion. |
| AI-02 | Prompt injection, hallucinated item/destination, unknown action or unsafe output is discarded; no world mutation or unvalidated audible reply. |
| AI-03 | Server-side secrets absent from browser bundle; rates/contexts bounded; consent and retention settings verified; unsupported topics use safe fallback. |
| AI-04 | While connected, complete every required scene in either language using authored responses during provider outages or with AI disabled. |
| BR-01 | Gate is accessible without greeting; each activity can begin from a direct object action or contextual speech. |
| BR-02 | Four quest templates generate at least 12 valid nonidentical variants; every required goal solvable across supported modes. |
| BR-03 | Flower stock link delivers once; wrong delivery, full cart, invalid placement and inaccessible watering location preserve items and expose recovery. |
| BR-04 | At least three end-to-end journeys differ in district order and dialogue/actions; equivalent milestone eligibility. |
| BR-05 | Exactly two distinct participation templates including code contribution trigger invitation; contribution/meeting order flexible; skipped voice conversation allowed; explicit Finish only. |
| UC-01 | U0 injects no disruptive event; U1 announces and waits for confirmation; U2 reveals bounded unannounced changes only after opted-in setting. |
| UC-02 | Each of three P0 changes exposes at least two valid recovery paths and restore/pause; no inaccessible required goals, lost inventory or rewards. |
| UC-03 | No change commits while editor, voice turn, active execution, pause, home or unresolved event is active; level changes do not affect coding/voice/sensory preferences. |
| UC-04 | Saved active event and scoped checkpoint restore correctly; no duplicate effects or accumulated offline changes. |
| PY-01 | Blocks, forgiving and strict supported syntax generate equivalent canonical actions and visible 3D results. |
| PY-02 | Syntax repair is transparent; unknown/ambiguous code is not silently executed; loops and actions bounded, no arbitrary network/files/DOM execution. |
| PY-03 | Preview is isolated; Run, Step, Pause, Stop and Reset operate during animation without duplicated actions or erased unrelated progress. |
| WEB-01 | Browser-only operation on supported desktop and tablet configurations; no player installation; responsive panels, permission/error recovery and capability fallback. |
| WEB-02 | Save/reload preserves semantic state and settings, compatible asset replacement leaves simulation outcomes unchanged, and online-only resume behaviour is explicit. |
| WEB-03 | Baseline device reaches agreed frame/latency/startup budgets with readable graphics, real NPC clips and active audio; record actual metrics. |
| SAFE-01 | Core progression available silently, with no microphone, camera, forced gaze, timed action, emotional score or hidden behavioral inference. |
| SAFE-02 | Declining speech, uncertainty escalation, reflection or conversation does not reduce rewards; player can pause, return home or request help at all times. |
| CULT-01 | Every literary journal item distinguishes source-based and invented content; Rama/Indian architecture, dress and gestures reviewed, not copied proprietary depictions. |
| NET-01 | Open a fresh or previously cached game with the service unreachable. Show an accessible connection message and Retry. Block new games and saved games until the service confirms availability. |
| NET-02 | Check the service periodically during play. On a failed check, browser disconnect or expired confirmation, pause movement, program execution and events. Discard uncommitted effects. Keep the last complete checkpoint and current editor draft. Never queue actions for later replay. |
| NET-03 | Keep Retry, sound controls and exit accessible by keyboard and touch. Announce the interruption without alarm sounds, countdown or penalty. After a successful check, offer Resume. Never restart a program automatically. |
| NET-04 | Interrupt a delivery, animation and finale at commit boundaries. Retry repeatedly and reload. Restore the same seed, choices, earned progress and pending event. Apply each reward and stock adjustment once. |
| NET-05 | Test timeouts, server errors, stale cached responses and background tabs. Recheck before returning to play. Cached content, a device connectivity flag or an unrelated website responding cannot authorize play. |

### 13.1 Test matrix

Test across supported desktop Chrome/Edge/Firefox and Safari configurations where 3D features are available; include a representative tablet and touch input. Choose exact supported versions after feature/profiling spike. Use pointer-lock fallback, permission denial, touch gestures, keyboard navigation, low resolution, slow GPU, loss of network, hidden tab, suspended audio, interrupted model request, corrupt assets, save during interrupted action, language variations and speech-recognition errors. Run deterministic replay with two art packs and compare state hashes after identical inputs.

Automatically validate scene reachability, asset IDs, required clips, utterance schemas, allowed actions, stock and receipt idempotency, uncertainty budgets and all-generated-variant solvability. Human review checks realistic motion/lighting, lip sync, child-facing tone, language/culture, sensory clarity and usability. LLM safety tests include unsupported action proposals, stale world facts, attempts to expose secrets, personal questions and requests outside role. No testing solely on a successful happy-path conversation.

### 13.2 Pilot measurement

With appropriate guardian consent and child assent, observe whether players can navigate, stop and request help; discover tasks voluntarily; use preferred communication mode; understand action results; notice changed facts; find alternatives; and use or decline programming support. Test retention of settings, willingness to return, and whether the world feels understandable. Record feasibility, usability and observed learning behaviours, not inferred emotional state or a therapeutic success score. Do not force speech, eye contact or repeated uncomfortable events. Any real-life transfer or clinical effectiveness evaluation requires a separate appropriately designed study and relevant expert review.

---

## 14. Open decisions and design assumptions

The following recommendations were selected to make a coherent initial specification. They remain subject to product review:

1. True 3D first-person using rigged GLB, replacing the v0.4 2.5D runtime. Babylon.js is proposed, not finalized.
2. Player is an independent explorer, with visible hands and adjustable eye height. Full body rendering is optional for P0.
3. Free movement and physical encounters are the default. Assistance is optional. Programs control helpers and objects.
4. English and Hindi are mandatory release languages. Offer optional voice and adjustable gaze toward the virtual camera. Never access a webcam or infer emotion.
5. Browser client requires live game service confirmation. Hosted voice and AI are optional for the player.
6. Chained speech pipeline with validated model text before synthesis (rather than direct unfiltered speech-to-speech in P0). The model proposes, never commits world state.
7. Five compact districts, 12+ task variants, U0–U2 and animation sets are targets. Device, content and voice performance budgets require M0 profiling.
8. Realistic art is required; free-first sourcing and compatible pack replacement remain mandatory. Cultural assets and missing believable clips need original work.
9. The finale uses a fictional celebration during Dasharatha's reign, before Rama's departure with Vishvamitra. It is not a claim that this event occurs in Valmiki's text.
10. Later episodes and the broader social-learning research remain separate. This PRD does not claim clinical efficacy, established transfer or a completed implementation.

---

## 15. References and source notes

### Literary basis

- Valmiki Ramayana, Bala Kanda Sarga 5: https://sanskritdocuments.org/sites/valmikiramayan/baala/sarga5/balaroman5.htm
- Bala Kanda Sarga 6: https://sanskritdocuments.org/sites/valmikiramayan/baala/sarga6/balaroman6.htm

Literary passage mapping and free-asset candidates are carried forward from reviewed v0.4, with explicit adaptation boundaries. Review original verse and translation/recension differences during cultural approval. No dialogue above is a direct literary quotation.

### Technical documentation

- Babylon.js engine capabilities: https://www.babylonjs.com/specifications/
- MDN MediaDevices.getUserMedia (permission and secure-context requirements): https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- MDN Pointer Lock API (support variation and explicit capture): https://developer.mozilla.org/en-US/docs/Web/API/Pointer_Lock_API
- OpenAI Realtime API, browser voice architecture and server-side session credential handling (alternative future evaluation, not P0 provider lock-in): https://developers.openai.com/api/docs/guides/realtime and https://developers.openai.com/api/docs/guides/voice-webrtc

Technical references checked on 18 December 2026. Verify exact browser feature support and selected service API/retention terms during implementation. Refer to the A03 art catalogue in v0.4 / section 4.4 here for acquisition candidates; no assets have been downloaded or integrated as part of this rewrite.

**Document status:** proposed PRD and screenplay, not a claim of implemented or playtested software. All timings, dimensions, event budgets, hardware targets and motion/voice quality targets are initial design parameters to validate.
