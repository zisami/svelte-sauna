# Smart Sauna Controller - Project Specification

## 1. Project Overview
Development of a high-end, automated Sauna Controller with web-based management, safety features, and "Event" capabilities (Automated Aufguss). 
The system is designed for an outdoor sauna environment, utilizing industrial-grade hardware for reliability and safety.

## 2. Core Features

### 2.1 Temperature Control
*   **Method**: High-precision control via Solid State Relays (SSR).
*   **Logic**: Software-based Hysteresis or PID control (silent operation).
*   **Sensors**: Multiple digital temperature sensors (Bank, Ceiling, Heater).

### 2.2 Safety Functions (Hardware & Software)
*   **Hard-Wired Safety Chain**: Physically cuts power to the Main Contactor if safety is compromised.
    *   **STB**: Safety Temperature Limiter (Mechanical, ~140°C).
    *   **Door Lock**: Monitoring of door status. Prevents remote start if door was opened (IEC 60335-2-53).
    *   **Watchdog**: Hardware Timer that opens the safety circuit if the software stops sending "Heartbeat" pulses.

### 2.3 Guest Detection & Experience
*   **Presence Detection**: Invisible HF Radar (Steinel HF 3360) detects guests.
*   **Automation**: Activates specific light scenes or audio when guests enter.
*   **PWA Interface**: Web App for control (Temp, Light, Aufguss) via Tablet/Phone.

### 2.4 Automated Aufguss (Infusion)
*   **Water/Scent Dosing**: Precise dosing of water and fragrances via 24V Peristaltic Pumps.
*   **"Wacheln" (Air Distribution)**: Automated mechanical fan/paddle to distribute steam ("Löyly") downwards.
*   **Sequences**: Programmable "Aufguss Events" combining light, scent, and air movement.

### 2.5 Climate Control & Hygiene
*   **Ventilation**: Variable speed fan (0-10V EC-Motor) regulated by CO2 or Humidity levels.
*   **Lighting**: RGBW Mood Lighting controlled via DMX512 for smooth fading and color mixing.
*   **Post-Session Drying**: Automatic drying cycle after use to prevent mold (Feature).

---

## 3. Hardware Architecture

### 3.1 Main Controller: UniPi Neuron L203
Selected for its high I/O count and industrial ruggedness.

```mermaid
graph TD
    subgraph "UniPi Neuron L203"
        CPU[Raspberry Pi Compute Module]
        IO_Board[IO Circuit Board]
    end
    
    subgraph "Inputs"
        T[Temp Sensors DS18B20] --1-Wire--> IO_Board
        R[Radar Steinel HF3360] --DI--> IO_Board
        D[Door Switch] --DI--> IO_Board
        S[STB Status] --DI--> IO_Board
    end
    
    subgraph "Outputs"
        IO_Board --RO--> P[Pumps & Wacheln]
        IO_Board --AO 0-10V--> F[Fan]
        IO_Board --RS485--> L[DMX Light]
        IO_Board --DO--> SSR[Heater SSRs]
    end
```

### 3.2 Key Components specification
*   **Digital Inputs (20x)**: Radar, Door Switch, Buttons, STB Status.
*   **Relay Outputs (14x)**: Pumps, Wacheln-Motor, Auxiliary.
*   **Digital Outputs (4x)**: SSR Control (Heater), Watchdog Pulse.
*   **Interfaces**: 1-Wire (Temp), RS485 (DMX).

---

## 4. Software Architecture

### 4.1 Technology Stack & Data Flow

```mermaid
graph LR
    User[Tablet/Phone] --WebSocket--> Frontend
    
    subgraph "Sauna Controller Software"
        Frontend[Svelte PWA] --HTTP/WS--> Backend[Node.js Backend]
        Backend --> Logic[State Machine]
        Logic --> HAL[HAL Hardware Abstraction]
        Backend --> DB[(SQLite Config)]
    end
    
    HAL --Modbus RTU--> Hardware[UniPi Hardware]
```

### 4.2 Module Structure
1.  **HAL**: Maps physical pins to logical objects (`Heater.on()`).
2.  **Safety Supervisor**: High-priority loop checking limits.
3.  **Program Engine**: Executes stepped sauna programs.

---

## 5. Wiring Concept (Safety Chain)

**Serie Connection (Power Cut):**
The Safety Chain is a hardware interlock series.

```mermaid
graph TD
    Power[24V Source] --> STB[STB Safety Switch NC]
    STB --> Watchdog[Watchdog Relay NO]
    Watchdog --> Door[Door Switch NC]
    Door --> Coil[Main Contactor Coil 230V]
    
    Coil -.->|Magnetic Force| MainContactor[Main Safety Contactor 400V]
    
    subgraph "Heater Circuit"
        L1_L2_L3[Mains Power] --> MainContactor
        MainContactor --> SSRs[Solid State Relays]
        SSRs --> Elements[Heating Elements]
    end
```

*   If **STB** triggers: Power Cut.
*   If **Controller** crashes (Watchdog drops): Power Cut.
*   If **Door** opens (during Remote Start check): Remote Start disabled / Power Cut.
