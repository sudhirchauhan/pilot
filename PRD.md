# Code Yatra — Episode 1: Explore Ayodhya

**Product Requirements Document & Gameplay Guide — v0.5 (online-only play, branching interactions, tunable unpredictability and replaceable realistic animated art)**

*The living kingdom*

A procedural, interactive introduction to programming inside a Ramayana-inspired city. Children explore, help citizens, make things, watch their instructions change the world and practise adapting when circumstances change.

| **Product decision** | **Proposed baseline**                                                                               |
|----------------------|-----------------------------------------------------------------------------------------------------|
| Audience             | Ages 6–16; inclusive of autistic and neurodivergent players                                         |
| Platform | Online-only browser game. A live connection to the game service is required throughout play. |
| Experience           | Semi-open, 2.5D city; normal movement plus programmable objects                                     |
| Narrative            | Independent explorer visits Ayodhya during Dasharatha’s reign, before Rama travels with Vishvamitra |
| Session              | 20–40 minutes for the main path; unlimited optional exploration; no countdown                       |
| Release              | P0: five compact districts, four quest templates, three interaction/editor modes                    |
| Art & animation      | Free-first realistic 2.5D art; full role-specific animations; replaceable manifest-driven art packs   |
| Status               | Draft for product, design, engineering and accessibility review                                     |

## Product objective

Make the child want to explore before asking them to code. Every program should produce an observable, understandable and reversible effect in the world. A second core objective is everyday flexibility: recognise that plans and circumstances can change, identify alternatives, request support and choose a workable next action. Predictability is a scaffold, not the final learning objective. The episode is a reusable foundation for future Ramayana and everyday-life scenario packs.

## Success in one sentence

A child enters the city, discovers activities in a self-chosen order, runs a simple program, changes something meaningful, optionally practises adapting to a changed situation at a chosen uncertainty level, and chooses to meet Rama or keep exploring.

## World & literary foundation

The city is inspired by Valmiki, not presented as an archaeological reconstruction.

| **Source • Bala Kanda** | **Design translation**                                                                                                    |
|-------------------------|---------------------------------------------------------------------------------------------------------------------------|
| 1.5.5–7                 | Kosala by the Sarayu; Manu-founded Ayodhya; elongated city with planned roads. Use a river vista and long central avenue. |
| 1.5.8–11                | Decorated, watered roads; gateways, artisans, banners and towers. Build the gate, flower street and marketplace.          |
| 1.5.12–14               | Gardens, mango groves, fortifications, animals and traders. Use gardens, caravans and later animal-care activities.       |
| 1.5.15–18               | Ornate buildings, board-like layout (ashtapada), grain and instruments. Use modular city blocks, trade and music.         |
| 1.6                     | Idealised prosperity and governance. Make the city cooperative, welcoming and active.                                     |

### Fixed landmarks; modular surroundings

> SARAYU (vista; P1 riverfront)<br>
> \|<br>
> Mango garden<br>
> \|<br>
> City gate ---- Royal avenue ---- Royal courtyard<br>
> \| + Home nook<br>
> Marketplace

P0 uses five connected spaces. The outer walls, skyline and river imply a larger city. Later districts: artisan quarter, stables, music square, riverfront, watchtowers and learning courtyard. Each district has a landmark, a visible exit, one optional discovery and a clear way home.

### Art direction and adaptation boundaries

Use warm sandstone, patterned textiles, flowers, carved gateways, mango trees and clear silhouettes; avoid noisy visual effects. The festival, explorer, NPC dialogue, quest mechanics and exact map are invented. Journal entries label “From Valmiki” versus “Created for the game.” A cultural reviewer should approve names, clothing, imagery and translations.

Source editions: Valmiki Ramayana, Bala Kanda, Sargas 5–6, Sanskrit Documents (Roman transliteration and English rendering). URLs and review notes in Literary references and limitations.

## A00–A10 / Realistic art, animated sprites and replaceable asset pipeline

### A00 / Product requirement and visual direction

**Must for P0, beginning with M0:** The playable vertical slice must use quality, realistic or grounded semi-realistic artwork, not geometric placeholders, emoji characters, pixel-art substitutes or static stand-ins for animated actors. The art should communicate a living ancient Indian city: natural human proportions, believable clothing and movement, warm sandstone and timber, clay and woven goods, tropical vegetation and coherent daylight. Realism does not mean photographic complexity everywhere: gameplay objects, paths and interaction states must remain visually legible. Maintain an uncluttered child-friendly composition and culturally respectful depiction of Rama and the royal family. The city is a literary-inspired interpretation, not a historically authenticated reconstruction.

Use actual animated sample assets in the first playable build. The first pass may use adapted free sources rather than bespoke final art, but must demonstrate the complete production animation and replacement pipeline. Stylised test models can be used privately for importer tests, not as the visual quality target or substitute for the realistic playable sample. Avoid spending P0 budget on a large custom art library; source and adapt a small, coherent set first.

### A01 / Recommended production representation (proposed, engine-neutral)

Use a fixed orthographic 2.5D camera and a shared world coordinate system. Author characters, props and buildings as reusable 3D source models when possible, then bake realistic directional sprite sheets and environment layers using Blender. This provides consistent perspective, scale, shadows and animation without requiring a full 3D runtime. A compatible rigged GLB renderer may be supported by a presentation adapter if the chosen engine already provides it; P0 only needs one production rendering path. Preserve source models, rigs, materials and export recipes where redistribution is permitted.

| Asset class | Production representation | Replacement contract |
|---|---|---|
| Human actors | Transparent PNG/WebP atlas + frame JSON; editable rigged source | Stable role/visual ID, facing, required clips and foot anchor |
| Architecture | Modular rendered tiles, walls, roof/foreground layers | Stable tile footprint, orientation, occlusion mask, door/socket positions |
| Props and vegetation | Layered sprites or atlas; state variants for interactive objects | Stable object ID, anchor, footprint, state/clip map |
| UI and journal | SVG or PNG plus theme metadata | Stable semantic icon ID; text remains independent of artwork |
| Environmental animation | Looping water, fabric, leaves, cart wheels; optional particle layers | Named loop states, reduced-motion alternative |

Proposed sprite baseline: eight facings (N, NE, E, SE, S, SW, W, NW), 128–256 px reference character height, per-frame durations (nominal 12–15 fps), alpha transparency and a ground/foot anchor independent of image bounds. Four facings are allowed only if the chosen movement system also uses four facings; never silently substitute incompatible directions. Define the exact camera elevation, azimuth, grid size and light rig in `art_profile.json` before asset production. Export all variants with the same profile. Atlas packing may trim frames if source size and offset metadata are retained. Use world-space logical size, not image pixel size, to determine movement, collisions and reach.

### A02 / P0 sample pack and required animation coverage

A full animation set means all gameplay-relevant actions for that role, not a universal library of unused motions. The following is the minimum planned sample pack; each listed actor role must be visible in the appropriate scene and all its required clips must be callable in an asset-preview tool. Reuse the same humanoid rig and animation library across character appearances where appropriate.

| Sample role / asset | Required visible animation or state coverage | Priority |
|---|---|---|
| Explorer (two interchangeable appearances) | idle, walk, turn, greet/wave, inspect, reach/pick up, carry idle/walk, place/give, water, sit/rest, celebrate | M0 first set; complete by M1 |
| Gate guard | idle, walk, greet, point, operate gate | M0 |
| Gardener | idle, walk, greet, kneel/reach, plant, water, point | M0 |
| Merchant | idle, walk, greet, point, pick up, carry, hand over | M1 |
| Prince Rama | idle, walk, greet, listen, gesture | M1; original cultural review |
| Gate | closed, opening, open, closing | M0 |
| Gardening/delivery cart (shared chassis allowed) | idle, rolling, turning, loading/unloading visual, watering/empty state as applicable | M0/M1 |
| Flower bed and individual flowers | empty, planted colour variants, placing/bloom transition, optional gentle sway | M0 |
| Mango tree | dry/needs-water and watered/readable state, water effect, optional gentle leaf sway | M1 |
| Baskets and pots | empty, loaded, carried, placed; item type variants | M1 |
| Banners, lamps and Sarayu vista | still/animated banner, lamp off/on/lighting, still/looping water | M0/M1 |
| City modules | road, wall, gatehouse, stall, garden ground, palace courtyard, home nook, foliage, distant skyline | M0 gate and avenue; remainder M1 |

Each move/carry loop has consistent foot contact; each one-shot has a clear start, action and return to idle. No sliding characters, popping between unrelated frames or dialogue-only substitutes for required actions. Provide a small contact sheet of frames and a looping preview for each imported clip; previews are internal QA artifacts, not required in the player UI. No combat, death or damage clips are required for this episode. Later stables, boats, instruments and animal actors receive their own capability-specific clip lists; quadrupeds use their own rigs rather than humanoid retargeting.

### A03 / Free-first sourcing catalogue (start on day one)

Sources checked 15 Dec 2026 at the catalogue or pack level. The following are specific acquisition candidates, not assets already downloaded, imported or approved. Prefer CC0 for a reusable open-source game and keep provenance even when credit is optional. Use only appropriately licensed files; verify the exact version's terms at ingestion, including add-on assets, clothing and textures. Free of charge does not necessarily mean freely redistributable.

| Source / specific candidate | Use in Episode 1 | Licence / caveat |
|---|---|---|
| [Poly Haven – Large Sandstone Blocks 01](https://polyhaven.com/a/large_sandstone_blocks_01), [Sandstone Blocks 05](https://polyhaven.com/a/sandstone_blocks_05) | Realistic wall and gateway surfaces | CC0; adapt colour and scale; not a complete Indian building |
| [Poly Haven – Wicker Basket 01](https://polyhaven.com/a/wicker_basket_01), [Wicker Basket 02](https://polyhaven.com/a/wicker_basket_02), [Planter Pot Clay](https://polyhaven.com/a/planter_pot_clay) | Marketplace baskets, pottery, garden props | CC0; reduce meshes or bake sprites; review shape/period fit |
| [Poly Haven – Shrub 02](https://polyhaven.com/a/shrub_02), [Grass Medium 01](https://polyhaven.com/a/grass_medium_01), [nature/tree library](https://polyhaven.com/models/nature/trees) | Realistic vegetation and ground detail | CC0; high source polycounts; use for baking; do not label generic trees as mango trees |
| [ambientCG materials](https://ambientcg.com/), [Wood 095](https://ambientcg.com/view?id=Wood095) | Timber, ground, cloth, clay and stone material candidates | CC0; choose visually coherent materials and bake consistent lighting |
| [MakeHuman / MPFB](https://static.makehumancommunity.org/mpfb/faq/is_it_really_free.html) | Natural-proportion human base meshes and skin for explorer and NPCs | Core art/output CC0; check separately downloaded community assets; create period-appropriate clothing and hair; export dressed figures only |
| [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-app), [source art](https://github.com/Mesh2Motion/mesh2motion-assets) | Retargetable motion source, rigging/export workflow | Art/animations CC0, tool code MIT; inspect individual motions and retarget/test rather than assuming all required clips exist |
| [Quaternius Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html), [Library 2](https://quaternius.com/packs/universalanimationlibrary2.html) | Additional humanoid locomotion and gesture clips | Named pack pages list CC0; confirm archive terms/version; retarget to realistic rigs, filter irrelevant clips |
| [Quaternius Universal Base Characters](https://quaternius.com/packs/universalbasecharacters.html), [Ultimate Animated Animal Pack](https://quaternius.com/packs/ultimateanimatedanimals.html) | Importer/rig testing, future animal references or adaptation | Named pack pages list CC0; stylised art is not the target realistic production look |
| [Kenney UI Pack](https://kenney.nl/assets/ui-pack), [Input Prompts](https://kenney.nl/assets/input-prompts), [Interface Sounds](https://kenney.nl/assets/interface-sounds) | Readable controls and gentle optional sounds | Listed CC0; recolour for cohesive UI; audit sound intensity |
| [OpenGameArt – Warrior (Animated Character / Isometric)](https://opengameart.org/content/warrior-animated-character-isometric) | Secondary example for testing pre-rendered directional atlas ingestion | Listed CC BY 3.0, requires attribution; not an Ayodhya character or complete production clip set |
| [Adobe Mixamo FAQ](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) | Optional fallback for missing humanoid movements | Free with Adobe ID; royalty-free game use, not CC0. Check raw/derived redistribution terms before use; exclude from default publicly redistributable source pack unless rights confirmed |

Primary license references: [Poly Haven](https://polyhaven.com/license), [ambientCG](https://docs.ambientcg.com/license/), [MakeHuman](https://static.makehumancommunity.org/about/license.html), and the linked pack pages. Blender is the proposed free authoring/baking tool (https://www.blender.org/).

**Known content gaps:** no verified free, cohesive, historically/culturally appropriate realistic Ayodhya environment and fully dressed, fully animated Ramayana cast has been identified. The realistic base models and motion libraries reduce production effort but do not eliminate original work. Build carved gates, palace modules, wooden carts, mango-tree variants and Indian clothing/jewellery from reusable meshes/materials; adapt existing clips or author missing planting/watering/carrying motions. A cultural reviewer signs off references and hero appearances. Do not copy film/game character designs, rip assets or use unlicensed web images. A P0 sourcing spike must determine whether these exact candidates deliver the desired visual quality; if not, find other permissively licensed candidates or reduce quantity rather than lower the visual quality target.

### A04 / Asset architecture: replace art without changing code

Gameplay refers exclusively to semantic entity IDs and logical actions, never filenames, atlas coordinates, source-model bone names, animation frame counts or art-specific node paths.

```text
World state + canonical action (e.g. gardener.water)
                |
                v
Entity capabilities + presentation state (watering, facing NE)
                |
                v
Asset registry resolves role ID through active art pack
                |
                v
Renderer adapter selects sprite frames/rig clip + anchors
                |
                v
Visual result (replaceable, no gameplay authority)
```

Store stable semantic entity IDs and logical footprints/interaction zones in game content, independent of the visual pack. Art supplies compatible anchors, bounds and sockets; it must not alter a quest's reachability or collisions. A different art pack may supply different atlas size, frame count, timing, colour palette or rig as long as it satisfies the same renderer/schema contract. Use a registry with a default pack and validated overrides; select by config or developer preview UI, not by hardcoded paths. A compatible replacement may need export/import or metadata edits and a reload/rebuild of the assets, but no source-code change. A new rendering technology or a genuinely new gameplay action may require an adapter or capability implementation; this is outside the no-code guarantee.

### A05 / Illustrative manifest contract (not yet implemented)

```yaml
schema_version: 1
pack_id: ayodhya_realistic_sample_a
art_profile: ayodhya_iso_v1
assets:
  npc.gardener:
    renderer: directional_sprite
    atlas: characters/gardener.webp
    frames: characters/gardener.frames.json
    anchor: feet
    directions: [N, NE, E, SE, S, SW, W, NW]
    logical_size_m: [0.6, 1.65]  # compatibility metadata, not collision authority
    animations:
      idle: {clip: idle, loop: true}
      walk: {clip: walk, loop: true}
      greet: {clip: greet, loop: false}
      point: {clip: point, loop: false}
      kneel: {clip: kneel, loop: false}
      plant: {clip: plant, loop: false}
      water: {clip: water, loop: false}
    sockets: [hand_right, hand_left]
    reduced_motion: {idle: idle_still, water: water_still}
    provenance_id: gardener_sample_a
  prop.city_gate:
    renderer: state_sprite
    atlas: architecture/gate.webp
    frames: architecture/gate.frames.json
    anchor: ground_center
    states: {closed: closed, open: open}
    animations:
      opening: {clip: opening, loop: false}
      closing: {clip: closing, loop: false}
    provenance_id: city_gate_sample_a
```

Each atlas frame record stores source dimensions, trimmed rectangle, offset, ground anchor and duration; per-direction clip lists refer to named frames. Hand and carried-item sockets can be per frame. A separate `role_contracts.yaml` declares required states and facings for each role, independently of pack authoring. Validate unique IDs, all referenced files, clips, directions, frame bounds and durations, profile compatibility, required sockets, licence records and reasonable resource limits before activation. Reject incompatible packs without overwriting the current one. A development-only diagnostic placeholder may help identify missing files; it is not a P0 release substitute for required art.

### A06 / Animation and gameplay synchronization

Logical action validation, state updates, execution budgets and branching are independent of art. A canonical action produces a semantic visual event with an action ID. The renderer queues or transitions to the matching animation and may signal a cosmetic contact marker (e.g. hand reaches pot or water begins). The marker must not grant resources, determine puzzle correctness or control authoritative state. Commit game state exactly once under the action engine's existing transaction rules; replay/reset/pause/reduced-motion must never duplicate deliveries or rewards. A presentation scheduler may wait for clip completion within a bounded interval or skip it when stopped; missing art cannot deadlock execution. Resuming a save reconstructs visual state from logical state, not from an old frame number. Run the same action trace under two packs and compare authoritative state hashes.

For sensory settings, allow idle/environmental loops to stop, reduce motion, disable optional effects, slow execution and mute. Provide a static state change plus descriptive feedback if animation is suppressed. No flashing, abrupt camera shake, surprise audio or loss of information; full animation support does not mean constant motion.

### A07 / Suggested asset repository and artist workflow

```text
art/
  source/                    # only redistributable source assets
  references/                # rights-cleared references / links
  profiles/ayodhya_iso_v1.json
  contracts/role_contracts.yaml
  packs/
    realistic_sample_a/pack.yaml
    realistic_sample_a/characters/
    realistic_sample_a/architecture/
    realistic_sample_a/props/
    realistic_sample_b/pack.yaml
  provenance/assets.csv
  licenses/
  tools/                     # import, retarget/bake, atlas and validation
  previews/                  # contact sheets and clip previews
```

Artist workflow: acquire and record licence -> inspect and culturally adapt -> normalize scale and rig -> retarget and fill clip gaps -> bake under locked camera/light profile -> pack atlases and metadata -> validate -> preview all directions/clips -> select in game config -> run regression tests. Original and converted assets are versioned with hashes; large source files may use Git LFS or an asset store if needed. No untrusted scripts or executables in downloadable asset packs. Do not hotlink assets in runtime; serve approved optimized files from the game service. Cached art never grants play access.

### A08 / Licence and provenance gate

Keep per-file or per-source-bundle entries: logical asset ID, title, creator, exact source URL, source version/date, acquisition date, original file hash, SPDX licence identifier or licence reference, archived licence text, modification notes, attribution, redistribution status, approval status and reviewer. Generated/baked derivatives retain source links. Default to CC0; CC BY is allowed with correct credit and change notices. CC BY-SA and custom terms require explicit compatibility review before inclusion; noncommercial, editorial-only, no-derivatives (where adapted), ambiguous and ripped assets are rejected for the production pack. Keep non-redistributable assets out of the public repository and published source bundle. Maintain `THIRD_PARTY_ASSETS.md` and in-game credits where required. Audit again before distribution.

### A09 / Art acceptance criteria (P0 release gate)

| ID | Acceptance test |
|---|---|
| ART-01 | M0 gate/avenue renders with coherent, sourced realistic materials, dressed realistic explorer, guard and gardener, not primitive placeholders; reviewer records approval. |
| ART-02 | At M1 every A02 required actor action and object state is present, previewable and demonstrated in gameplay or an animation test scene; no static stand-ins for required clips. |
| ART-03 | Replace explorer A with a visibly different dressed explorer B (different atlas dimensions/frame counts allowed), and replace one animated NPC and one gate/prop using manifests/config only; no gameplay or rendering source changes; rerun the same quests successfully. |
| ART-04 | Default and alternate art packs produce equal authoritative state/action/reward results for a fixed seed and identical child inputs across U0–U2 and supported editors. |
| ART-05 | Missing/corrupt atlas, invalid clip, bad anchor, incompatible profile or absent licence entry fails validation; previous valid pack stays active. |
| ART-06 | Directional walk/carry/turn and one-shot animation transitions have stable feet, plausible movement, correct carried-object attachment and depth sorting; no clipping that obscures interactive objects. |
| ART-07 | Pause, step, skip, stop, reset and save/reload during animation preserve gameplay semantics and cannot duplicate an effect. Reduced motion retains readable outcomes. |
| ART-08 | All shipped external assets have verified source/rights records, required notices and redistribution approval. No third-party asset fetches or accounts required at runtime. |
| ART-09 | Art is consistent with the camera profile, culturally reviewed, readable at target screen sizes and performs within measured device budgets; no visibly modern props or accidental conflicting art styles. |
| ART-10 | At least one fully animated sample sprite sheet with metadata, source recipe and clip previews is delivered at M0; the replacement pack and preview/validation workflow are demonstrated before expanding the city. |

### A10 / Production and performance priorities

M0 starts with asset sourcing, license recording, camera/style lock, one reusable human rig and the gate/avenue scene. Run the two-pack compatibility spike before adding all districts. M1 fills only the remaining required roles and actions, reusing locomotion/gesture clips and modular city art. M2 verifies all code modes drive the same presentation events; M3 reviews cultural coherence and sensory/readability feedback during pilot sessions. Proposed starting runtime budgets (subject to platform profiling): compressed atlases no larger than 2048x2048 per page, source textures downsampled to 1K–2K for baking as appropriate, district-local preloading, and at least 30 fps on the agreed baseline device with 60 fps as a stretch. Establish actual memory, download and frame-time budgets in M0; these numbers are starting targets, not measured performance. Ship no high-poly source model merely because it is free if the runtime uses sprites.

## Player journey & exploration loop

### Opening sequence • first 2–5 minutes

The player arrives on a road with a distant palace, banners, mango trees and the Sarayu. A short, skippable narration introduces the kingdom. The avatar is chosen with a generated nickname or local-only alias; no real identity is required. At the gate, the guard offers a welcome-message activity.

Narrator: “Beside the river Sarayu stood the city of Ayodhya. Its streets were filled with flowers, music and travellers. Today, you can explore it.”

### Core loop

> Explore -\> Notice -\> Observe / interact -\> Choose a task<br>
> -\> Program -\> Preview / run -\> Watch the effect<br>
> -\> Edit / retry / save -\> Explore again

| **Phase**        | **Player agency and exit condition**                                                                                                                          |
|------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Arrival          | Enter by running a greeting or selecting “Explore first”. Tutorial remains available.                                                                         |
| Discovery        | Visit any district; inspect objects and citizens. Discover at least one activity.                                                                             |
| Participation    | Complete any two distinct activities from flowers, delivery and watering; at least one of the completed participation activities must be advanced by a successful program. Direct-action completion is allowed for the other. |
| Creation         | Choose a simple lamp or flower arrangement in the courtyard; use direct actions or code.                                                                      |
| Meet Rama        | Invitation appears after participation. Meeting and creation can occur in either order; both may be deferred.                                                 |
| Episode complete | Player confirms the final celebration after completing the contribution and meeting. Continue free exploration or proceed.                                    |

### Open-world rules

All P0 districts are reachable after entering the gate; no locked route depends on syntax proficiency. Players can abandon, pause or repeat quests without penalty. A quest remains available even if its NPC changes routine. A visual journal shows recommended next steps, not compulsory chores.

### Interaction model

Move using keyboard, touch or click-to-walk. Select objects to observe, directly interact, or open a context-specific programming panel. A nearby NPC offers optional context-sensitive responses; physical objects expose actions independently of dialogue. See B00–B09 for the branching interaction contract. No mandatory voice input, eye contact, or inference from facial expressions.

## Branching interaction design • P0 implementation specification

**Design rule:** NPC dialogue is feedback on a living situation, not the mechanism that advances it. A child can talk, inspect, move an object, run a program, offer an item, ask for help, leave or return. Each action may change the world and therefore the next available interactions. Branches are consequences of actions and state, not merely alternative lines in a scripted conversation.

This section takes precedence over any linear reading of the quest examples below. Their sample dialogue is illustrative, not a mandatory sequence. All quotes here are original game writing, not Valmiki quotations.

### B00 / Shared interaction grammar

| Intent | Input | Engine result |
|---|---|---|
| Observe | Select an object, citizen or activity marker | Reveal relevant facts, labels and possible actions; optionally add discovery |
| Ask | Choose a topic such as “What is this?”, “What needs doing?” or “Show me” | Retrieve a response conditioned on NPC role and current state; do not alter task progress |
| Act | Tap, keyboard-select or drag an object; choose an explicit operation | Dispatch a validated action against the object |
| Program | Select an object, assemble blocks or enter Python, run or step | Dispatch the same actions as direct interaction, in program order |
| Offer | Select a carried item or saved creation and a compatible receiver | Transfer or display item if permitted; emit an event |
| Decide | Choose a proposed goal, target pattern, route or creation | Set the relevant task parameter; retain freedom to change it where safe |
| Leave / return | Walk away, close the panel, go home, revisit | Save ongoing state; reconstruct available interactions on return |

Context panel: display the observed facts first, then up to three prominent relevant actions and an expandable “More” control. For example, a tree may show “Needs water” and offer Water, Program cart, Learn about tree. No interaction requires a specific dialogue choice before acting if the physical prerequisites are satisfied. Actions are never hidden behind colour alone. Players may switch between direct and programmed actions; only successful program runs count toward the programming milestone.

### B01 / City gate — greeting, observation, assistance

**Trigger:** Enter the gate approach or select the guard, visitor board, banner or gate. No forced conversation. The city is always accessible through a clearly marked Enter city action, including without speaking.

**Initial facts:** Gate tutorial not completed; a visitor board is nearby; a trader with a cart may be present (seeded); the gate has no danger or time limit.

| Node | Child action / condition | World effect | Next possibilities / example feedback |
|---|---|---|---|
| G01 | Inspect city banner | Journal records a banner discovery | Inspect visitor board, ask about city, enter |
| G02 | Ask guard about Ayodhya | Show short city introduction based on chosen topic | Ask about gardens or markets; pin district on map; enter |
| G03 | Choose greeting or write `print("Namaste!")` | Explorer speech bubble appears; successful program records command milestone | Guard: “Welcome! The garden and market are open to visitors.” Enter; edit greeting; repeat without duplicate reward |
| G04 | Run empty or ambiguous greeting | No speech event; show repair choices | Retry, use sample, switch to blocks or enter |
| G05 | Select trader cart if present | Reveal visible labels and intended market destination | Guide to market, observe only, decline |
| G06 | Guide trader using map marker | Set optional escorted flag on arrival at market; trader becomes available at stall | Merchant acknowledges help; ordinary delivery offers remain available if escort skipped |
| G07 | Enter without greeting | Unlock city; tutorial remains available at visitor board | Explore any district; no penalty |
| G08 | Return after greeting | Preserve city access and greeting record | Guard acknowledges return; ask directions or replay greeting |

**Branching examples:** A quiet player walks directly into the city. A curious player inspects banners and asks about the Sarayu. A coding-oriented player creates several greetings. A helper follows a trader to the market. All four reach the same explorable city; only their discoveries and optional state differ. The escort is an optional navigation interaction, not a fifth required quest template.

### B02 / Royal Avenue — flower design and optional delivery connection

**Trigger:** Select a flower bed, flower basket, gardener or garden-helper cart. A bed can be used without first talking to the gardener.

**Example seed:** Four empty cells; yellow and red flowers available; a target alternating pattern is optional. Free-design mode never enforces a specific colour arrangement.

| Node | Child action / condition | State transition | Next possibilities / example feedback |
|---|---|---|---|
| A01 | Inspect bed | Reveal cells, available stock and optional pattern | Choose free design, copy pattern, ask for demonstration |
| A02 | Place yellow flower directly or program `place_flower("yellow")` | Current cell becomes yellow, stock decreases by one | Place another, move helper, change design |
| A03 | Choose pattern mode | Store selected target; retain existing flowers | Compare current vs target; fill missing cells or replace |
| A04 | Attempt placement in occupied cell | No mutation until explicit replace/keep selection | Keep flower or replace (return old flower to stock) |
| A05 | Request unavailable flower | No mutation; show available colours and optional supply source | Use another colour, request delivery, choose free design |
| A06 | Request supply from market | Create or reuse a compatible optional delivery order, reserve delivery stock | Go to market or continue using existing stock; order remains available |
| A07 | Compatible delivery arrives | Credit reserved flowers to bed supply once | Gardener offers new colours; resume design without clearing previous flowers |
| A08 | Complete current target | Persist pattern, mark participation once; unlock save-to-journal | Save design for courtyard, edit, explore elsewhere |
| A09 | Change target mid-activity | Keep placed flowers; update validator and target | Continue designing or return to free design; no extra milestone for repeat |
| A10 | Leave and return | Save colours, stock, target and helper position | Gardener: “Your flowers are still here.” Resume/edit/start separate variant |

**Supply guardrail:** The base challenge always has sufficient flowers. Extra colours or designs may offer a market connection, but a child never needs to complete a second quest merely to unblock the base activity. Optional delivery is implemented using Q03, not a bespoke system. A generic “Get more flowers” fallback is available if the linked order is not generated.

**Playable trace:** Inspect bed → choose free design → run yellow/move/red → request a blue flower for an optional design → visit market → deliver blue flowers to the avenue → resume existing arrangement → save pattern for palace. Another child fills all four cells yellow and finishes without a delivery.

### B03 / Marketplace — label, choose, deliver, recover

**Trigger:** Inspect a stall, basket, order board or delivery cart; interaction with merchant is optional. Each order shows its item, receiver and status using text and icons.

**Example seed:** A rice basket for grain stall; a mango basket for courtyard; optional flowers for Royal Avenue if requested. Cart holds one basket.

| Node | Child action / condition | State transition | Next possibilities / example feedback |
|---|---|---|---|
| M01 | Inspect order board or item | Reveal item and matching receiver; no task state change | Select order, inspect destination, ask for directions |
| M02 | Pick up available basket (direct or code) | Order becomes in_transit; basket moves into cart | Navigate, unload at origin, inspect label |
| M03 | Try second pickup with full cart | No mutation | Deliver first, return basket, inspect cart capacity |
| M04 | Choose destination on map / run `go_to("grain_stall")` | Cart follows validated path to selected location | Deliver, inspect receiver, redirect cart |
| M05 | Attempt delivery at incompatible receiver | Basket remains in cart; order remains in_transit | Receiver: “This is the garden. Your basket label says grain stall.” Pin correct destination or return basket |
| M06 | Deliver at matching receiver | Atomically transfer basket; mark order delivered; emit receipt | Return to merchant, choose another order, explore; no additional reward for replaying delivery |
| M07 | Leave while cart loaded | Save cart position and order reservation; no timeout | Resume from map/cart marker, return cart to origin, abandon safely |
| M08 | Cancel active order | Return undelivered basket to origin and clear cart/reservation; delivered items unaffected | Choose another order; cancellation not treated as failure |
| M09 | Complete generated required order set | Mark Q03 participation once | New optional order, revisit a recipient, return to city exploration |
| M10 | Deliver linked flower order | Increase avenue supply once and update gardener context | Return to avenue to continue design; optional order does not alter required set retroactively |

**Multiple valid solutions:** Complete required orders in any order; walk with cart, use destination shortcut or program the cart. Direct delivery changes the same inventory state as coded delivery. Wrong destinations provide explicit matching information, never a social reprimand. Map navigation remains open during recovery.

**Sample older-player branch:** The program attempts the wrong destination and pauses on `deliver()`. The child changes only the destination, previews and resumes or restarts the remaining actions. Pickup cannot silently duplicate a basket. A structured error reports `wrong_receiver` and the expected receiver ID.

### B04 / Mango garden — exploration and state-dependent help

**Trigger:** Select a tree, cart, path marker or gardener. Individual trees expose a simple watered/not-yet-watered status with icon and text, not a simulated health diagnosis.

**Example seed:** Three target trees; helper starts beside tree 1; trees are connected by a safe path. In harder variants, a fork or turn offers more than one valid route.

| Node | Child action / condition | State transition | Next possibilities / example feedback |
|---|---|---|---|
| T01 | Observe tree or grove | Add discovery; display current tree state | Water tree, ask about mangoes, select cart, continue exploring |
| T02 | Water a dry target tree beside helper | Mark tree watered; emit visible effect | Move to another tree, check progress, leave |
| T03 | Water already-watered tree | Harmless no-op; no additional credit | Inspect remaining dry trees or continue free play |
| T04 | Attempt watering where no target is adjacent | No mutation; identify nearby reachable target | Move cart, preview route, ask for hint |
| T05 | Choose fork at higher difficulty | Change helper position along valid path | Visit either branch; return and water the other |
| T06 | Try moving beyond path | Stop at current safe tile; pause program | Turn, change instruction, switch to direct control |
| T07 | Ask for help | Reveal next dry target or optional example based on current state | Show direction, highlight next tile, offer one instruction; child may decline |
| T08 | Inspect fallen mango prop | Record optional discovery; optionally collect a decorative item from explicit available supply | Display in home nook, keep exploring; not required for watering |
| T09 | All required trees watered | Persist state; mark Q04 participation once | Gardener acknowledges actual number watered, offer optional new path or free play |
| T10 | Return after partial completion | Restore cart and watered states | Show remaining targets; no restart or decay |

**Branching trace:** Water tree 1 → go to marketplace → return → tree 1 remains watered → ask gardener for help → receive a hint pointing to the next dry tree, not the original tutorial → program remaining actions → complete. A second player explores all trees first, chooses a route, writes a loop and finishes in one run.

### B05 / Royal courtyard — finale reacts to the player's journey

**Trigger:** All courtyard spaces remain accessible. Invitation becomes available after any two distinct participation templates from Q02–Q04 are completed, with at least one successful program used to advance one of those completed activities. Greeting alone does not satisfy this rule.

| Node | Child action / condition | State transition | Next possibilities / example feedback |
|---|---|---|---|
| R01 | Visit before invitation | No milestone change | Explore home nook, inspect palace, create contribution; journal shows optional next activity |
| R02 | Open creation panel | Choose lamp or flower canvas; restore saved draft | Build directly, program pattern, import saved avenue design |
| R03 | Import saved avenue pattern | Copy compatible cells into courtyard draft; no change to source | Preview, modify, save; if layout differs, show fit preview and confirm |
| R04 | Save contribution | Persist design; set contribution_ready | Edit, display, meet Rama or explore |
| R05 | Approach Rama after invitation, flowers completed | Offer topic about actual arrangement | Show saved pattern, choose another relevant topic, skip |
| R06 | Approach Rama after invitation, garden or deliveries completed | Offer topics based on actual completed activity IDs | Show discovery, explain program using simple choices, skip |
| R07 | Approach Rama after invitation but no contribution yet | Acknowledge exploration, set meeting_acknowledged when child chooses Meet or Skip | Create later; no forced dialogue |
| R08 | Meeting and contribution both ready | Enable explicit Finish / Celebrate action | Preview celebration or continue exploring |
| R09 | Finish | Mark episode complete once, show optional quiet display of actual saved design | Return home, keep exploring, next episode if available |
| R10 | Revisit after finale | Preserve creation and episode milestone | Edit courtyard; optional replay without rewards or progress loss |

Rama's responses are selected by actual state (e.g., “Your flower design is here in the courtyard” only if it is actually displayed). If multiple topics are available, show the child's choice; do not infer interests, emotions or a diagnosis. A quiet celebration with no crowd or audio is equivalent to the standard ending.

### B06 / Cross-district consequences and state rules

P0 needs a few meaningful connections, not a full economic simulation. Implement only these authored event bindings initially:

| Event | Persistent effect | Observer / downstream branch |
|---|---|---|
| `trader_escorted` | Optional trader arrival flag | Market NPC acknowledges escort; regular stall remains accessible regardless |
| `flower_supply_requested` | Linked optional order or local fallback | Market order board offers flowers |
| `order_delivered` (linked flowers) | Avenue stock credited once | Avenue context shows additional colour and enables placement |
| `flower_design_saved` | Versioned pattern snapshot | Courtyard can import it |
| `tree_watered` | Watered flag on target | Gardener offers remaining-target hint on return |
| `participation_completed` | Distinct template ID + evidence of program contribution | Invitation eligibility re-evaluated |
| `contribution_saved` + `meeting_acknowledged` + eligibility | Finale ready | Finish becomes available; only player triggers celebration |

All effects must be queryable from current world state. No required event expires (an original plan may become unavailable but an equivalent path remains); no NPC anger, trust score, social compliance score, or hidden reputation system. No physical route is blocked by a declined conversation. Optional branches can converge back into main objectives without erasing the choices that led there.

### B07 / Data-driven interaction engine contract

Use a small condition/action graph layered on top of the existing action dispatcher. Do not implement each NPC as an isolated hard-coded conversation tree. Both direct and programmed interactions submit the same typed actions. The graph selects valid options and contextual feedback; the dispatcher owns authoritative mutation. The quest manager owns completion and credit.

Illustrative content definition (YAML; field names are proposed, not a final schema):

```yaml
id: market.delivery.wrong_receiver
trigger: action_result
match:
  action: deliver
  status: rejected
  reason: wrong_receiver
when:
  all:
    - cart.has_order: true
    - order.status: in_transit
response:
  text_key: delivery.wrong_receiver
  args:
    expected: $order.destination_label
    actual: $receiver.label
options:
  - id: pin_expected_receiver
    label: Show correct destination
    action: {type: pin_map, target: "$order.destination_id"}
  - id: edit_program
    label: Change instructions
    action: {type: open_editor, target: "$cart.id"}
  - id: return_basket
    label: Return basket
    action: {type: return_order, target: "$order.id"}
  - id: leave
    label: Explore later
    action: {type: close_panel}
```

Example persisted state (illustrative):

```json
{
  "seed": 1842,
  "contentVersion": 2,
  "flags": {"gateEntered": true, "traderEscorted": false},
  "orders": {"rice_01": {"status": "in_transit", "receiver": "grain_stall"}},
  "cart": {"location": "garden_receiver", "orderId": "rice_01"},
  "avenue": {"pattern": ["yellow", "red", null, null], "mode": "free"},
  "garden": {"watered": ["tree_01"]},
  "progress": {"completedTemplates": [], "programmedTemplates": []},
  "finale": {"contributionReady": false, "meetingAcknowledged": false, "finished": false}
}
```

Execution sequence: load context → compute eligible options from facts → player chooses action (or editor emits action) → validate → commit world changes and event atomically → update quest validator → re-evaluate affected contexts → render visible outcome → autosave/checkpoint. On a rejected action, preserve authoritative state and present specific recovery options. Recheck action prerequisites on execution, since a previously visible option may become stale.

Use stable IDs for entities, orders, actions, templates and event bindings. Use declarative allowlisted predicates, never executable expressions from content files. Resolve conflicts by selecting the most specific eligible contextual response (error recovery first, then state-specific feedback, then generic role fallback). Always include a non-blocking close/leave action. Event effects use idempotency keys; an order receipt cannot credit a stock twice. Do not allow a generated cycle of mandatory prerequisite quests. The world stays deterministic without an LLM; future LLM use may vary phrasing but never choose actions, mutate state or invent requirements.

### B08 / Three end-to-end player paths

| Step | Explorer / low-dialogue path | Builder / cross-district path | Debugger / programming path |
|---|---|---|---|
| Arrival | Enters directly; inspects banner | Greets guard, follows trader | Runs greeting; asks directions |
| Activity 1 | Waters garden trees directly | Creates partial avenue pattern; requests extra colour | Attempts market delivery to wrong receiver; repairs and completes via code |
| Activity 2 | Programs simple flower sequence | Delivers required merchant orders via code and optional flower order | Runs garden program; corrects blocked move; finishes watering |
| Optional branch | Observes mango, returns home | Returns to avenue and completes saved design | Revisits market for optional order |
| Finale | Direct lamp pattern; skips Rama dialogue | Imports flower pattern; shows creation to Rama | Programs lamps; chooses delivery topic |
| Result | Episode complete | Episode complete | Episode complete |

Each path satisfies the same two distinct participation + one programmed participation rule. No path requires all dialogues, matching a social script, helping every NPC, or using a specific order of districts.

### B09 / Branching release tests and content limits

| ID | Acceptance test |
|---|---|
| BR-01 | All four gate routes enter the city; skip remains available after failed syntax. |
| BR-02 | Each core quest can be initiated from at least one physical object without NPC conversation. |
| BR-03 | Every listed valid branch yields expected state and next options; invalid preconditions leave authoritative state unchanged. |
| BR-04 | Direct and coded actions produce equivalent world effects; direct action alone never grants program evidence. |
| BR-05 | Wrong delivery, full cart, empty watering location, occupied flower cell and blocked movement each offer distinct recovery actions. |
| BR-06 | Leave/reload/return mid-quest restores exact relevant state; completed actions and deliveries cannot duplicate rewards or stock. |
| BR-07 | Linked flower delivery works once, including after reload; base flower challenge is solvable without it and fallback works when link unavailable. |
| BR-08 | Hints and NPC topics match actual state (remaining trees, current order, saved design); no dialogue asserts unperformed actions. |
| BR-09 | All three B08 paths reach finale with equivalent milestone eligibility; replay and declined topics do not block progress. |
| BR-10 | Across generated seeds and all editor modes, every required goal has a legal completion path and no mandatory dependency cycle. |
| BR-11 | Calm mode, silent mode, keyboard and tap alternatives expose equivalent branch opportunities at the same uncertainty setting; no time limits or forced speech. |
| BR-12 | Only explicit player Finish triggers finale; repeated Finish is idempotent. |

P0 content budget: reuse the four existing quest templates and finale; implement the listed interaction conditions as small reusable rules, with five short cross-district bindings plus progression bindings. No full dialogue editor, free-form NPC chat, autonomous agents or multi-quest economic simulation is required. The trader escort, extra-colour delivery and courtyard import are proposed optional additions; if scope must shrink, cut escort first, then import, while retaining object-first interaction, state-dependent feedback and safe recovery. Branches and example responses are authored specifications and have not been implemented or playtested.

## P0 quest guide • gate & avenue

Each specification defines the baseline activity, variable parameters and deterministic success checks. The branching interaction design above specifies the available alternate paths and state transitions.

### Q01 / Welcome to Ayodhya

Gate • 1–3 minutes • print(), text parameters, execution

Guard: “Welcome, traveller! Would you like to make a greeting for the city?”

Play: Choose a suggested greeting, assemble a SAY block or type a command. Preview, run, see the avatar’s speech bubble and optional voice. Gate opens; the child can also choose Explore first.

Variation: Choose from authored greetings and nicknames; avoid unrestricted external text processing.

Completion: Any permitted non-empty greeting produces a visible bubble; mark first program executed and unlock gate. If skipped, unlock gate without learning credit.

> Blocks: SAY \[Namaste, Ayodhya!\]<br>
> Forgiving: print Namaste Ayodhya<br>
> Python: print("Namaste, Ayodhya!")

Failure handling: empty message offers sample text. Ambiguous syntax shows choices. Gate stays accessible after a successful or skipped tutorial. Replay never closes it.

### Q02 / The flower streets

Royal avenue • 3–7 minutes • sequence, movement, parameters

Gardener: “These spaces are ready for flowers. Can you make the road beautiful?”

Play: Inspect a 3–6 tile flower bed; choose a free design or a visible target pattern. Select the helper, arrange commands, run and watch flowers appear one at a time.

Variation: Generate a straight reachable row, two or three flower types, and optional alternating pattern. Free design is always allowed.

Completion: Required tiles contain allowed flowers; if pattern mode, compare exact requested pattern. Persist the arrangement and award one journal stamp.

> Blocks: PLACE yellow -\> MOVE -\> PLACE red<br>
> Python: place_flower("yellow")<br>
> move_forward()<br>
> place_flower("red")

Older extension: repeat a colour pair in a for loop; avoid moving past the final tile. Occupied tiles show replace/keep choice, and out-of-bound moves pause safely. The player can reset only the activity, not the city.

## P0 quest guide • market & garden

### Q03 / The merchant’s delivery

Marketplace • 4–8 minutes • sequencing, item/destination parameters

Merchant: “These baskets are ready. Their labels tell us where they belong. Can you help?”

Play: Inspect icons and text labels; load a one-item delivery cart, choose a reachable destination, run the route, unload and watch the recipient acknowledge delivery. The player can follow the cart.

Variation: Use 1–3 orders of rice, flowers, mangoes or pottery. P0 destinations are compatible stalls or marked garden/courtyard receiving points, not unbuilt districts.

Completion: Every requested order is delivered exactly once to its matching receiver; save completed order IDs and inventory state.

> Blocks: PICK UP rice -\> GO TO grain stall -\> DELIVER<br>
> Python: pick_up("rice")<br>
> go_to("grain_stall")<br>
> deliver()

Failure handling: wrong destination gives a specific matching-label hint; no items disappear. Full cart or blocked path pauses the program. Advanced extension: iterate over a list of item/destination pairs.

### Q04 / The mango garden

Mango garden • 3–7 minutes • movement, sequences, optional repetition

Gardener: “The young trees need water. Can you guide this cart to each one?”

Play: Inspect tree markers; move a helper cart along a small path; water the tree beside its current position. Use step mode to see the state change.

Variation: Generate 3–6 trees along a reachable path, with straight paths at entry level and a turn at higher levels.

Completion: All target trees have been watered at least once. The helper may stop anywhere safe. Rewatering is harmless and does not increase rewards.

> Blocks: WATER -\> MOVE -\> WATER -\> MOVE -\> WATER<br>
> Python: for i in range(3):<br>
> water_tree()<br>
> if i \< 2:<br>
> move_forward()<br>

Failure handling: a move off the path stops the cart; watering an empty tile shows a hint and does not consume resources. Trees never wilt as a punishment. Free play lets the player revisit the garden without a task.

## Finale & expansion activities

### F01 / A gift for Ayodhya • P0 finale

After the participation milestone, a palace attendant invites the player to the courtyard. The child can choose a lamp sequence or flower arrangement and preview it before displaying it. The same placement/sequence mechanic from Q02 is reused. The courtyard includes a quiet home nook with saved creations.

Rama: “Welcome, explorer. What did you enjoy discovering today?” The child may select a remembered activity, choose “Show my creation”, or skip the conversation. Rama acknowledges the selected contribution. A short, skippable celebration shows the creation and a gentle invitation to future adventures. No forced crowd or audio.

> print("Welcome to Ayodhya!")<br>
> for i in range(4):<br>
> light_next_lamp()

Completion: contribution saved, meeting acknowledged (including skip), player selects Finish. Afterward, the city remains playable and the journal records the episode milestone.

### P1+ content backlog • reuse rather than new engines

| **Activity**       | **Gameplay and programming**                                                                             | **Procedural variation**                        |
|--------------------|----------------------------------------------------------------------------------------------------------|-------------------------------------------------|
| Elephant care      | Observe fictional elephant Gajendra; caretaker-supervised feed, water, brush. Parameters and conditions. | Needs, safe action counts; no animal suffering. |
| Music square       | Compose a short melody or drum pattern; visual notes, optional audio.                                    | Instrument, pattern, tempo; free composition.   |
| Sarayu boat        | Guide a flower-carrying boat between safe docks. Movement and coordinates.                               | Dock locations, route length; no drowning.      |
| Artisan workshop   | Create pots, weave colour patterns or draw Turtle-style geometry.                                        | Palette, shape, pattern; saved creations.       |
| Watchtower signals | Send a fictional flag message; distant tower responds.                                                   | Sequence length, message dictionary.            |
| Learning courtyard | Experiment with commands; read or listen to journal stories.                                             | Optional challenges and creative prompts.       |

All expansion quests use the same action API, feedback, validation and save system. They are not P0 release blockers.

## Controlled procedural generation

### Generation layers

| **Layer**       | **Contract**                                                                                                              |
|-----------------|---------------------------------------------------------------------------------------------------------------------------|
| Fixed topology  | Gate, central avenue, garden, market, palace and home routes do not relocate between sessions.                            |
| Seeded layout   | Choose decor, shop fronts, flower-bed placement and compatible props from authored sets. Save seed and generator version. |
| Quest instances | Generate parameters from validated templates; persist instance ID, targets, state and solution metadata.                  |
| Ambient events  | Authored routines and bounded situational changes selected by the uncertainty controller. Never remove all accessible routes or expire required tasks.                          |

### Example quest instance

> id: delivery_042<br>
> template: delivery_v1<br>
> seed: 1842<br>
> orders: \[{item: rice, destination: grain_stall}\]<br>
> allowed_actions: \[pick_up, go_to, deliver\]<br>
> max_orders: 1<br>
> status: offered<br>
> validator: all_orders_delivered_once

### Generation algorithm

1\. Select a template allowed by the chosen district and difficulty. 2. Sample parameters using the saved seed. 3. Validate object existence, reachability, stock, item compatibility and action prerequisites. 4. Simulate at least one legal solution within the instruction budget. 5. If invalid, resample up to a bounded retry count; fall back to an authored instance. 6. Persist before presenting it.

### P0 variation target

At least 12 validated non-identical variants: three each for greeting, flowers, delivery and garden. A new quest can be requested explicitly. Current quests and creations must survive regeneration elsewhere; completed rewards cannot be duplicated by reload.

### State and NPC behaviour

NPCs follow small state machines (idle, work, greet, task). Event commits happen at safe simulation boundaries (e.g. district entry or between program runs), but their timing and content need not be announced at higher uncertainty levels. Quest NPCs or equivalent help remain accessible. Store the map seed, player location, accepted quests, entity state, saved creations, settings and journal locally. No real-time resource decay or time-based losses. At opted-in uncertainty levels, unannounced changes may occur within the selected bounds; a player can pause, undo the practice event or switch levels.

## U00–U09 / Progressive, tunable unpredictability

### U00 / Educational objective and boundaries

The child learns that the world does not always follow their original plan, and that multiple reasonable responses may exist. The intended practice loop is **plan → encounter change → notice what changed → choose a response → try → reflect or continue**. The goal is agency and flexible problem-solving, not compliance, emotional suppression, tolerance of distress, or clinical treatment. Asking for help, taking a break, declining an activity and returning later are valid responses. Do not require a child to accept an unwanted event to finish the episode.

Keep geography, controls, home, save data, safety boundaries and previously earned progress stable. Vary situations rather than arbitrarily breaking the rules of the world. Make the cause discoverable even when the event itself was not announced. Preserve a safe and reachable completion path. Sensory intensity, language demands, programming complexity and uncertainty are separate settings.

### U01 / Uncertainty progression

| Level | Announcement | Event budget per opted-in activity | Example | Scope |
|---|---|---|---|---|
| U0 Stable | No disruptive change | 0 | Flower stock and destination remain fixed | P0 |
| U1 Announced | Explain specific change before it occurs; confirm readiness | 1 | Merchant tells player the next delivery will have red rather than yellow flowers | P0 |
| U2 Surprise | Player opts into the level, but no advance announcement of the specific change | 1 | Yellow flowers are unavailable when the player returns | P0 |
| U3 Adaptive | Specific changes may be unannounced; consequences discoverable | Up to 2 sequential changes, one resolved before another | Merchant moves to a nearby stall; stock differs | P1 |
| U4 Dynamic | Interconnected changes with readable causal clues | Up to 3 sequential changes, bounded across districts | Rain alters garden tasks and redirects a delivery | P2 |

Budgets are proposed maxima, not targets. A session may generate no change. U0 remains permanently available and does not block rewards, narrative progression or coding learning. Start a new profile at U0 unless the child selects another level after previewing examples. U1 is an invitation, not an automatic escalation. At U2+ uncertainty is real within declared limits: do not preview the exact event. Do not increase complexity merely because the player is older, has completed more quests or types Python correctly.

### U02 / Player controls and progression policy

- Settings: uncertainty level, event frequency (off/occasional/standard within level caps), allowed event types (availability, route, routine, weather where supported), hints and sensory options. Show an example and maximum number of changes, not an event spoiler.
- A practice invitation after a stable successful run: “Would you like to try a version where something might change?” Options: try, stay here, later. No repeated nagging in the same session.
- Offer advancement only after an observed successful recovery or explicit request, with affirmative choice. Never auto-escalate from latency, diagnosis, inferred anxiety or task completion alone. Reduce level on request immediately; pause new events and offer to keep or revert an active practice change safely.
- At any point: inspect what changed, get help, pause, return home, resume, restore the practice checkpoint, or choose an equivalent activity. No penalty, reward reduction, streak loss or visible resilience ranking. Keep a stable baseline for future practice.
- Do not make changes while the editor is open, a program is running, a hint is being read, a previous change is unresolved, the player is in the home nook or the finale is committing. Show changed facts after resume; never surprise a player with changes accumulated during a disconnect.

### U03 / Concrete branching interactions — P0

These branches extend B02–B05 and reuse the same action API. None requires mandatory dialogue; inspectable world cues expose the changed state and available actions.

| Event ID | Trigger and world change | Observable cue | Valid response branches | Learning link |
|---|---|---|---|---|
| UC-FLOWER | After a flower plan is saved and player leaves the bed, one optional colour becomes unavailable at the supply stall; preserve planted flowers | Empty labelled basket; stock display updates | Substitute another colour and edit program; collect available stock from market; request replenishment; choose own pattern; restore checkpoint | Update parameter or revise a plan |
| UC-DELIVERY | After accepting an order, before loading or between runs, recipient moves to a reachable nearby stall; order ID and contents unchanged | Old stall sign and map marker identify new stall | Inspect sign; ask merchant; update destination in code; follow marked route; request return to original destination or alternate order | Update a variable or sequence; verify current state |
| UC-GARDEN | After planning a watering route, one optional path segment becomes unavailable for maintenance; all trees still reachable from an alternate route | Visible barrier and map link; no collision damage | Choose another path; edit movement commands; water in different order; ask gardener for route; restore | Debug a route; separate goal from plan |
| UC-FINALE | Before selecting contribution, one uncommitted display position changes for maintenance | Clear sign; other display positions remain | Use alternative position; bring saved creation elsewhere; choose different contribution | Transfer learning to a new situation |

P0 must implement the first three templates; finale change is optional. U1 announces the specific change and allows confirmation before application; U2 applies it at the next eligible boundary without announcement. The player may inspect the explanation afterward. A requested colour never becomes permanently impossible when it is a required objective; provide guaranteed replenishment or equivalent accepted goal. A route change never blocks all district exits. No change confiscates a carried item, invalidates earned program evidence or destroys a creation.

### U04 / Worked playthrough — The flowers have changed

1. The player chooses a yellow/red pattern. The original plan and its required colours are visible. At U0, stock remains unchanged and the plan succeeds.
2. At U1, the gardener explains that the next basket contains red flowers instead of yellow; the player may choose to try this version. At U2, the player discovers the changed stock after opting into surprise mode earlier.
3. The player inspects the empty yellow basket. The game shows “Yellow flowers are not here right now.” It does not imply the player made a mistake.
4. Branch A: substitute red or white flowers and modify `place_flower("yellow")` to `place_flower("white")` (white guaranteed available for this instance). The new pattern grows in the world.
5. Branch B: retain the original plan, obtain a guaranteed replacement basket from the market and return. Branch C: choose an alternative design. Branch D: ask for help or restore the practice checkpoint. Branch E: pause and return later.
6. On success, reflect optionally: “Your plan changed when the flowers changed. You found another way.” Other responses: “I asked for help”, “I took a break”, “I want to explore”. No forced verbal or emotional self-report.

Intermediate and advanced children can inspect the current stock and use a conditional instead of assuming a colour is always available. Optional API extension (P1):

```python
if stock_available("yellow"):
    place_flower("yellow")
else:
    place_flower("white")
```

The P0 challenge works with a parameter edit alone; do not add conditional syntax or stock APIs as a release prerequisite. The same event is playable directly or using blocks.

### U05 / Later progression — interacting changes

In U3, a child intending to collect flowers may discover the seller is now at another stall. After resolving that change, the available colours might differ. In U4, an authored rain event may cause gardeners to suspend watering and request a different activity, while a delivery moves under shelter. The task goal and substitute activities remain discoverable. Weather events use static icons/text if motion and sound are reduced. These are expansion concepts, not P0 simulation requirements.

### U06 / Engine contract and deterministic event selection

Use seeded, bounded event selection independent from map generation. The same seed, policy version, event counter and action history should reproduce the same event for QA; the player need not know the outcome in advance. Do not let an LLM select or mutate uncertainty events. Recheck eligibility and solveability immediately before committing. Apply state changes atomically, refresh interaction predicates, keep a scoped recovery checkpoint and persist an event receipt before display.

```yaml
id: UC-DELIVERY
min_level: U1
max_per_activity: 1
category: routine
trigger: district_enter_after_order_accepted
preconditions:
  - order_open
  - cart_not_loaded
  - no_program_running
  - no_active_unresolved_change
  - uncertainty_allowed
changes:
  - move_recipient_to_valid_nearby_stall
preserve:
  - order_id
  - required_items
  - prior_rewards
validation:
  - destination_reachable
  - at_least_one_supported_completion_path
  - original_plan_or_equivalent_goal_recoverable
recovery:
  - inspect_new_destination
  - update_route
  - ask_for_help
  - restore_practice_checkpoint
```

Persist `uncertainty_level`, `event_frequency`, `allowed_categories`, `policy_version`, `event_seed`, `event_counter`, `active_event_id`, `event_receipts`, and scoped checkpoint delta. Restore uses idempotent compensating changes and does not roll back unrelated work or duplicate supplies. Suppress resampling an event the child declined in that activity. If a candidate event cannot pass validation within bounded retries, skip it. On reload, restore the exact active event and do not trigger it twice. Changing the uncertainty setting never regenerates the city.

### U07 / Progress and feedback

Track locally, if enabled, whether a child noticed a change, found an alternative, requested a hint, chose help, revised a program or chose to restore/pause. Treat all as descriptive observations, not a score of distress tolerance. Optional reflection asks whether the change was understandable and whether the player wants more, less or the same level next time. Do not infer a diagnosis or emotional state from play behaviour. No cloud upload of child-specific interaction histories by default. Transfer can be explored in later everyday-life scenario packs (shop out of stock, changed bus route, cancelled activity) but real-world generalisation is an untested hypothesis.

### U08 / Release acceptance criteria

| ID | Test |
|---|---|
| UC-01 | U0 never injects a plan-disrupting event; all core quests and finale remain completable at U0. |
| UC-02 | U1 announces the concrete event and waits for affirmative readiness; decline leaves original state intact. |
| UC-03 | U2 can change one eligible situation without advance event-specific warning, within opted-in categories and budget. |
| UC-04 | All three required event templates expose at least two distinct recovery actions, including an accessible completion path and pause/restore. |
| UC-05 | Generated event candidates with unreachable goals, depleted required resources or no legal solution are rejected. |
| UC-06 | No event commits during code execution, home use, pause, or an unresolved event. No events accumulate during disconnection. |
| UC-07 | Changing uncertainty level does not change editor mode, sensory settings, world seed, completed rewards or unrelated work. |
| UC-08 | Save/reload reproduces active event and checkpoint; no duplicated stock or events. |
| UC-09 | A player who declines escalation or restores a practice event retains equal narrative and reward access. |
| UC-10 | Test all three events in each P0 level and editor mode; direct and coded recovery actions yield equivalent world effects. |
| UC-11 | Pilot participants can identify changed facts and find help or alternatives; record observed usability issues without clinical claims. |
| UC-12 | U2 events have discoverable causes and clear current state; the UI distinguishes world changes from player coding errors. |

### U09 / P0 scope and pilot

Build a single event controller, three authored change templates and three settings levels (U0–U2); no generative NPC simulation or unrestricted random events. Include U0 and U1 first in the vertical slice, then U2 before the episode pilot. Validate with children of different preferences, with appropriate guardian consent and child assent, including the ability to decline or stop. Review difficulty and event budgets with autistic advisors and relevant educators. No claim of therapeutic benefit or improved real-life flexibility is established by this specification.

## Programming & learning design

Episode 1 teaches causality, sequencing, print(), comments, text and number parameters, and safe debugging. Turtle-style movement is introduced through grid helpers. Loops and conditions are optional enrichment; no later episode should assume mastery of advanced concepts from this introduction.

| **Mode**         | **Interaction**                                                    | **Syntax and feedback**                                            |
|------------------|--------------------------------------------------------------------|--------------------------------------------------------------------|
| Visual (6–8)     | Icon/text blocks; 1–4 actions; tap-to-add alternative to dragging. | Valid blocks only; trace animation.                                |
| Hybrid (8–10)    | Text blocks and editable values; optional repeat block.            | Display corresponding Python.                                      |
| Forgiving (9–12) | Typed commands plus suggestions; blocks remain available.          | Repair only whitelisted, unambiguous forms; show interpreted code. |
| Python (13–16)   | Standard Python syntax for the supported subset.                   | Show line-specific syntax/runtime errors and hints.                |

Ages are initial recommendations, not eligibility rules. Hybrid is a presentation of the visual interface, not a fourth execution engine. Users can switch modes without losing supported programs; unsupported constructs retain the original source and explain conversion limits.

### One action, three representations

> Block: MOVE FORWARD \[2\]<br>
> Forgiving input: move forward 2<br>
> Canonical Python: move_forward(2)<br>
> Action: {"type":"move", "direction":"forward", "steps":2}

### Execution rules

Parse -\> canonical instruction representation -\> validate capabilities and bounds -\> execute one action -\> emit event -\> check objective. A run can be paused, stepped, slowed, stopped or reset. Preview uses an isolated state copy; no reward or persistence until execution commits. Comments are ignored by the runtime and can describe intent.

### Repair examples

| **Input**      | **Expected handling**                            |
|----------------|--------------------------------------------------|
| Print("Hello") | Suggest print("Hello"); show normalized form.    |
| print Hello    | Offer print("Hello") in forgiving mode only.     |
| repeat 3:      | Offer a loop block / valid for-loop translation. |
| move sideways  | Ask the child to select an allowed direction.    |
| Unbounded loop | Stop at execution budget, preserve safe state.   |

## Accessibility, UX & safety

### Player experience controls

| **Setting**           | **Baseline behaviour**                                                                                      |
|-----------------------|-------------------------------------------------------------------------------------------------------------|
| Calm preset           | Low crowd density, reduced movement, optional narration/music, explicit prompts.                            |
| Discovery preset      | Moderate activity and optional guidance; uncertainty separately configured.                                           |
| Living city (P1+)     | More NPC routines and ambient variety; same safety rules and independent uncertainty settings.                                                   |
| Input and readability | Keyboard, pointer and touch; tap-to-add blocks; readable text, scalable UI, icon + label, focus visibility. |
| Sensory options       | Separate music/effects/narration controls; reduced motion; no required audio or colour-only information.    |

### UI wireframe • desktop/tablet

> \+ Map \| Journal \| Home \| Settings \| Pause --------+<br>
> \| GAME WORLD \| PROGRAM (on select)\|<br>
> \| Avatar, NPC, object \| Commands / script \|<br>
> \| Interaction prompt \| Run \| Step \| Stop \|<br>
> \| \| Preview \| Reset \|<br>
> + Explore \| Interact \| Create \| Current activity --+

The program panel is hidden during exploration; only context-appropriate actions appear. Current instruction and target object are highlighted together. Home, pause and map remain accessible. On small screens, use a collapsible editor with an execution view rather than shrinking controls.

### Error recovery and consent

No countdowns, streak loss, loud error sounds, forced dialogue or public leaderboards. Give a concrete explanation, highlight the relevant instruction, offer one hint and enable retry. Example: “The cart reached the path edge. Turn before moving again.” Pause animations while menus are open; preserve state on exit.

### Privacy and child safety

Local-only nickname, settings and progress by default. No microphone, external chat, behavioural diagnosis, advertising or unnecessary collection. Optional future public LLM receives only allowlisted task fields, never raw child text or identity; use deterministic hints during play. Review applicable child privacy requirements before release. This is educational software, not a clinical assessment or treatment.

## Online-only play and recovery

The game requires an internet connection even when the browser has all assets and a saved profile. Explain this before launch. P0 remains single-player. A child can play as a guest without signing in. Saves belong to this browser on this device. Clearing site data removes them. No cloud sync is implied.

| ID | Required behavior and acceptance test |
| --- | --- |
| NET-01 | Open a fresh or previously cached game with the service unreachable. Show an accessible connection message and Retry. Block new games and saved games until the service confirms availability. |
| NET-02 | Check the service periodically during play. On a failed check, browser disconnect or expired confirmation, pause movement, program execution and events. Discard uncommitted effects. Keep the last complete checkpoint and current editor draft. Never queue actions for later replay. |
| NET-03 | Keep Retry, sound controls and exit accessible by keyboard and touch. Announce the interruption without alarm sounds, countdown or penalty. After a successful check, offer Resume. Never restart a program automatically. |
| NET-04 | Interrupt a delivery, animation and finale at commit boundaries. Retry repeatedly and reload. Restore the same seed, choices, earned progress and pending event. Apply each reward and stock adjustment once. |
| NET-05 | Test timeouts, server errors, stale cached responses and background tabs. Recheck before returning to play. Cached content, a device connectivity flag or an unrelated website responding cannot authorize play. |

Use first-party checks without nicknames, program text or progress payloads. The host application manages connectivity. Child programs have no network capability.

## Implementation guide • engine contracts

### Reusable architecture

> Content pack (maps, entities, quest templates, dialogue)<br>
> \|<br>
> World + entity store \<-\> Action dispatcher \<-\> Event log<br>
> \| ^<br>
> Quest validator Canonical instruction engine<br>
> ^ ^ ^<br>
> Blocks Forgiving Python

| **Module**         | **P0 implementation contract**                                                                  |
|--------------------|-------------------------------------------------------------------------------------------------|
| World / navigation | Fixed district graph; grid or waypoints; pathfinding and collision checks.                      |
| Entity system      | Stable ID, type, location, capabilities and mutable state; no arbitrary object methods.         |
| Action dispatcher  | Allowlist typed action + target; check bounds, resources and capabilities; emit result event.   |
| Editor adapters    | Visual and forgiving inputs normalize to shared IR; restricted Python parser uses same actions. |
| Quest manager      | Offered -\> active -\> completed; pause/resume; deterministic validator, reward once.           |
| Connection | Require fresh service confirmation for entry and resume. Pause on failure or expiry and block action dispatch until explicit resume. |
| Save store         | Versioned local data, atomic commit after action or checkpoint, recovery for partial runs.      |
| Journal / hints    | Authored entries; hints based on last failed action and quest state. No LLM dependency.         |

### Example action contract

> {"type":"move", "target":"garden_cart",<br>
> "direction":"forward", "steps":2}<br>
> Result: {"status":"ok", "events":\["cart_moved"\]}

Resolve “forward” against the cart’s current orientation. Define per-object capabilities (e.g., watering cart: move/turn/water; merchant cart: pick_up/go_to/deliver). Invalid actions return a structured reason and never mutate state. Use action IDs for idempotent reward and save processing.

### Runtime guardrails

Do not use unrestricted eval/exec on child code. Use a restricted interpreter or isolated runtime with allowlisted syntax/actions, no network/files/imports, bounded loops and instruction/time budgets. Proposed P0 limits: 100 actions per run, 50 loop iterations, configurable animation speed. Stop cleanly; separate logical execution from animation. Test isolation before enabling typed Python.

## Requirements & acceptance criteria

P0 release gate • identifiers map directly to engineering tickets and QA tests. ART-01–ART-10 in the art section are additional mandatory release criteria, alongside branching and uncertainty criteria.

| **ID / priority** | **Acceptance test**                                                                                                                      |
|-------------------|------------------------------------------------------------------------------------------------------------------------------------------|
| EP1-01 / Must     | New connected guest profile reaches all five districts after greeting or skip; map and Home work from each.                                        |
| EP1-02 / Must     | Four quest templates available; at least 12 seeded variants pass reachability, resource and solution validation.                         |
| EP1-03 / Must     | Each supported visual, forgiving and Python command produces equivalent canonical actions and world effects.                             |
| EP1-04 / Must     | Invalid syntax, wrong delivery, blocked movement and execution-budget overflow recover without loss of prior rewards.                    |
| EP1-05 / Must     | Run, pause, step, stop and reset work; preview never changes live state; reset does not erase unrelated work.                            |
| EP1-06 / Must     | Completing any two distinct participation quests (one advanced by a successful program) unlocks invitation; finale can be deferred and completed in any order. |
| EP1-07 / Must     | Save/reload preserves seed, location, quest status, creations, settings and completed rewards; interrupted run can recover.              |
| EP1-08 / Must     | Calm preset, mute, reduced motion, readable labels, keyboard and tap alternatives work; all required tasks solvable without audio.       |
| EP1-09 / Must     | Live service required to start, play and resume. No LLM required. Typed code cannot access network, host files or unapproved functions.                      |
| EP1-10 / Must     | Journal distinguishes literary inspiration from invented content; source references available and cultural review recorded.              |
| EP1-11 / Should   | Each district has at least one optional inspectable discovery; at least 10–12 reusable object types across map.                          |
| EP1-12 / Should   | NPCs respond to completed task state; simple courtyard creation remains visible on revisit.                                              |

### Out of scope for P0

Full 3D, combat, multiplayer, monetization, complex autonomous NPCs, open-ended LLM dialogue, external accounts, all expansion districts, full Python language compatibility and clinical outcome claims.

### QA matrix

Test each quest across all editor modes, calm and discovery presets, U0–U2 and allowed event categories, minimum and maximum coding difficulty, multiple seeds, saved/resumed state, network loss and recovery, and keyboard/touch input. Include malformed instructions, unavailable targets, reset and repeated completion. Record failed seed and template version for reproduction.

## Delivery plan & open decisions

### Build order • no schedule assumed

| **Milestone**            | **Exit evidence**                                                                                 |
|--------------------------|---------------------------------------------------------------------------------------------------|
| M0 / Vertical slice      | Online start, disconnect and resume tests, gate + avenue, walk/inspect, greeting and flower action, U0/U1 flower change; realistic animated sample scene, sourced assets, asset manifest validation and two-pack replacement spike.    |
| M1 / Playable episode    | Five spaces, four templates, finale, journal, save/resume; three change templates and U2; full required animation coverage and alternate art pack.                              |
| M2 / Learning interfaces | Forgiving adapter and restricted Python; parity tests, validation and hints.                      |
| M3 / Inclusive pilot     | Calm controls, accessibility QA, cultural review, observed child playtests and prioritized fixes. |

### Pilot measures and observation guide

Observe with appropriate guardian consent and child assent: voluntary exploration, ability to predict an action, first successful run, hint use, independent recovery, optional creativity and transfer to a second object. Separately observe responses to changed situations, ability to discover alternatives, use of help and preference for uncertainty level; never make endurance of discomfort a metric. Ask whether the child understood where to go and could control sound/motion. Prefer local or consented aggregate measurements. Do not score social conformity or interpret results clinically. Session duration and age bands are hypotheses, not established outcomes.

### Decisions requiring product approval

Confirm realistic versus grounded semi-realistic visual finish, exact camera profile, target device and art review owner; approve original work for remaining culturally specific assets. Confirm independent explorer vs. Rama; 2.5D camera vs. alternate perspective; hybrid map vs. fully fixed world; narrative fidelity and review process; optional programming vs. strict required coding; supported browsers and input targets; intended mix of coding and everyday-life learning. P0 proposes no external LLM dependency; future AI can begin with a public provider under privacy constraints.

### Literary references and limitations

Valmiki Ramayana, Bala Kanda, Sarga 5 (1.5.5–18):<br>
https://sanskritdocuments.org/sites/valmikiramayan/baala/sarga5/balaroman5.htm

Valmiki Ramayana, Bala Kanda, Sarga 6:<br>
https://sanskritdocuments.org/sites/valmikiramayan/baala/sarga6/balaroman6.htm

Text references verified against the online rendering on 13 Dec 2026. Verse interpretations, translations and recensions may vary; review before production. The latest full project PRD was not available as a separate file. This guide consolidates the preceding gameplay proposal; it is not a tested build or an approved clinical or historical specification. All numerical targets and scope choices are proposed. v0.3 adds progressive uncertainty as a core product objective at the user’s direction; level definitions, event budgets and event types are proposed design choices, not validated educational or clinical protocols.


v0.4 adds realistic art, complete gameplay-relevant sample animations, a free-first sourcing catalogue and no-code asset-pack replacement as requested. Sprite baking, eight-direction facings, sample clip lists, pack layout and budgets are proposed implementation decisions. Source/pack pages were reviewed 15 Dec 2026; assets have not been downloaded, retargeted, rendered, licensed at individual-file level or integrated. No implementation or animation-quality test is claimed.

v0.5 requires online play throughout the episode and adds NET-01–05. Same-device guest saves remain the proposed privacy default.
