# Sauna Controller Implementation Plan

## User Review Required
> [!IMPORTANT]
> **Safety Critical**: This project controls high-power heating elements (9kW+). The **Safety Chain** design must be followed strictly. A certified electrician must verify the final wiring.

## 1. Safety Hardware Concepts

### Why the Door Switch? (IEC 60335-2-53)
The "Door Switch Logic" is a mandatory safety feature for saunas with **Remote Start**.
*   **Risk**: Someone places a towel on the cold heater. You turn on the sauna from the office. The towel catches fire.
*   **Logic**: If the door detects an opening event, the system switches to "Not Ready". You must physically go to the sauna, check it's empty/safe, and close the door. Only then is "Remote Start" enabled again.

### Safety Circuit Diagram (Series Logic)
*The hardware safety chain directly cuts the power to the Contactor Coil.*

```mermaid
graph TD
    Power[24V Control Circuit] --> STB[STB Safety Switch NC]
    STB --> Watchdog[Watchdog Relay NO]
    Watchdog --> Door[Door Switch NC]
    Door --> Coil[Main Contactor Coil]
    
    Coil -.->|Magnetic Force| MainContactor[Main 400V Contactor]
```

## 2. Hardware Selection: UniPi Neuron L203

### I/O Configuration
*   **Heater Control**: **Solid State Relays (SSR)**.
    *   *Why*: Silent operation and allows for Hysteresis OR PID. Mechanical relays click and wear out fast with frequent switching.
*   **RGBW Light**: **DMX Interface**.
    *   *Hardware*: DMX Decoder (24V) connected to the UniPi RS485 port.
*   **Ventilation**: 0-10V EC Fan control.
*   **Radar / Presence**: **Steinel HF 3360** (or similar 24V HF Sensor).
    *   *Upgrade*: Instead of the cheap PCB module, we use a professional "High Frequency" (Radar) presence detector from the building automation sector.
    *   *Integration*: Connected to a Digital Input (24V).
*   **Wacheln & Scents**: Relay Outputs (RO).

## 3. Technology Stack

```mermaid
graph TD
    User[User Tablet/Mobile] <-->|WebSocket| Frontend[Frontend Svelte PWA]
    Frontend <-->|HTTP/API| Backend[Backend Node.js]
    
    subgraph "Backend Architecture"
        Backend --> StateMachine[State Machine Logic]
        StateMachine --> HAL[Hardware Abstraction Layer]
        Backend --> DB[(SQLite DB)]
    end
    
    HAL <-->|Modbus RTU / SysFS| UniPi[UniPi Hardware L203]
    UniPi --> Actors[SSRs / Lights / Fans]
    Sensors[Temp / Door / Radar] --> UniPi
```

### Backend
*   **Runtime**: Node.js + TypeScript
*   **Protocol**: Modbus RTU (internal) to talk to the Relay/IO cards.

## 4. Work Packages (Sequential)

1.  **Project Reboot**: Initialize Node/Svelte repo.
2.  **HAL (Hardware Abstraction Layer)**: Create the TypeScript classes to talk to the UniPi.
    *   *Simulation*: Allow developing without the physical board.
3.  **Core Logic**: Implement the "Safety Check" (Software side) and "State Machine".
4.  **UI**: Build the Svelte Dashboard.

---
**Next Steps**: If diagrams are visible and the "Steinel HF" sensor is acceptable as a high-quality alternative, we start coding.
