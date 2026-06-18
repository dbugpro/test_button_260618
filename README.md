# TIANGAN ARCHITECTURE & Test Button Workspace

This workspace demonstrates the high-fidelity **TIANGAN ARCHITECTURE** via an interactive, synthesizable test bench button. The design leverages physical layout feedback, multi-axis kinetic energy computation, and audio synth engines to model structured tactile testing inside modern environments.

---

## 🛠️ The TIANGAN Layer Split

According to the **TIANGAN-Standard**, high-fidelity interactive components must decompose into discrete layers of abstraction to prevent stale state and keep computational services decoupled from the presentational canopy:

```
┌────────────────────────────────────────────────────────┐
│             UI / Tactile View Block                     │  ◄── /src/App.tsx
│   (Vibe Profiles, Particle Canvas, Acoustic Waveforms) │
└───────────────────────────┬────────────────────────────┘
                            │ Dispatches Impulses
                            ▼
┌────────────────────────────────────────────────────────┐
│               Commands & Bindings                      │
│   (Context-Driven CommandSets, Multitap Resolvers)     │
└───────────────────────────┬────────────────────────────┘
                            │ Resolves Bounds
                            ▼
┌────────────────────────────────────────────────────────┐
│            Adata Services & Workspaces                 │
│  (6,000-bit Chunk Streamers, RangeAxis Controllers)    │
└────────────────────────────────────────────────────────┘
```

1. **`ui/` (Tactile Canvas)**: Renders the mechanical geometry, handles touch/click triggers, and simulates physical feedback (sparks dispersion, micro-animations, audio synth waveforms). 
   * *Physical Center-point:* You can view and edit the live implementation blocks in the primary React workspace: **[src/App.tsx](./src/App.tsx)**.
2. **`commands/` (Dynamic Execution)**: Resolves triggers (single taps, rapid double/triple multi-clicks) to separate command handlers dynamically, preventing components from bloating.
3. **`workspace/` (Workspace & Telemetry)**: Real-time telemetry tracking system storing current click velocity (CPS), total mechanical energy released, longest contact hold duration, and continuous diagnostic streams.
4. **`services/` (Acoustic System)**: Injectable oscillator controllers producing low-latency PCM audio waves (clicks, pops, sweeps, sawtooth synth waves) directly in-app.

---

## 🎛️ Multidimensional Adata Ranges & Binary Chunking

A core capability of the TIANGAN specification is the telemetry and transport of complex coordinate values across bounding volumes:

- **6,000-bit Source Chunking**: To optimize delivery across socket routes and stream-boundaries without blowing memory heaps, binary data is split into sequential packets of up to 6,000 bits.
- **Axis Definition Boundaries**: Telemetry parameters utilize explicit `RangeAxis` boundaries defining strict operational limits, ensuring high precision even under continuous hold cycles.
- **API & Webhook Hybrids**: Real-time evaluation (e.g. "Is the button's dynamic path valid?") runs synchronously via direct service interfaces, while async metrics dispatch over simulated webhooks to notify outer handlers without slowing client-side rendering.

---

## 🎨 WordPress Block Editor Analogy (WSA)

Aligning with modern modular interfaces, the interactive button acts as a clean, stand-alone item in a **design layout**. It operates strictly by emitting physical occurrences, remaining unaware of its surrounding container script. This allows you to hot-swap colors, springs, sounds, and text profiles directly inside the **Tactile Hardware Configurator**.

---

## 🔗 Code Reference Pointer

To view, expand, or customize the primary React code block running this architecture, go to:
- 👉 **[The Test Button React Component: /src/App.tsx](./src/App.tsx)**
