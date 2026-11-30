"use client";

import {
  Component,
  type ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { Canvas } from "@react-three/fiber";
import { motion } from "framer-motion";
import * as THREE from "three";
import {
  ArrowUpRight,
  Bell,
  Compass,
  Home,
  LampDesk,
  Loader2,
  Package,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { LOST_PARCELS } from "@/data/parcels";
import { generateSmartParcel } from "@/lib/smartParcelGenerator";
import {
  buildMysteryClues,
  buildSortingChallenge,
  IMPOSSIBLE_PARCEL_LABEL,
  MYSTERY_DIALOGUE_PROMPTS,
  SHELF_PARCEL_HUMOR,
} from "@/lib/mysteryData";
import {
  type CameraFocusPreset,
  type ClueId,
  type DialogueChoiceOption,
  type DialogueChoicePrompt,
  type InspectableParcel,
  isGeneratedParcel,
  type MysteryClue,
  type PipkinAnimationState,
  type SortingOption,
} from "@/types/lost-and-found";
import { RoomShell } from "@/components/scene/RoomShell";
import { RoundWindow } from "@/components/scene/RoundWindow";
import { ReceptionCounter } from "@/components/scene/ReceptionCounter";
import { ParcelShelves } from "@/components/scene/ParcelShelves";
import { ParcelItem } from "@/components/scene/ParcelItem";
import { PottedPlant } from "@/components/scene/PottedPlant";
import { AtmosphereEffects } from "@/components/scene/AtmosphereEffects";
import {
  CameraRig,
  DEFAULT_CAMERA_POSITION,
} from "@/components/scene/CameraRig";
import { Pipkin3D } from "@/components/scene/Pipkin3D";
import { ConfettiBurst } from "@/components/scene/ConfettiBurst";
import { PipkinDialogue } from "@/components/ui/PipkinDialogue";
import { CaseNotebook } from "@/components/ui/CaseNotebook";
import {
  playCelebrationFanfare,
  playClueDiscoverySound,
  playComedicBoingSound,
  playCrashThudSound,
} from "@/components/scene/audio";

function checkWebGLAvailability(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function WebGLFallback({ reason }: { reason: string }) {
  return (
    <div
      role="region"
      aria-label="3D Office Fallback"
      className="flex min-h-[280px] w-full flex-col items-center justify-center rounded-3xl border-2 border-brown/15 bg-gradient-to-b from-gold-soft/45 via-parchment to-cream p-6 text-center shadow-[0_24px_60px_-28px_rgba(92,64,51,0.3)] sm:min-h-[340px] sm:p-8"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-brown/15 bg-cream text-berry">
        <Package className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="font-display text-2xl font-semibold text-brown">
        3D View Unavailable
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-brown-muted">
        {reason} You can still investigate all clues, talk with Pipkin, and
        solve the Case File below.
      </p>
    </div>
  );
}

interface LostFoundSceneProps {
  missingPathname?: string | null;
}

/**
 * Interactive 3D Lost & Found Department adventure scene starring Pipkin
 * and The Case of the Impossible Parcel.
 */
export function LostFoundScene({ missingPathname }: LostFoundSceneProps) {
  const [webglSupported] = useState<boolean>(() => checkWebGLAvailability());
  const [sceneReady, setSceneReady] = useState(false);
  const [muted, setMuted] = useState(false);

  const [selectedParcel, setSelectedParcel] =
    useState<InspectableParcel | null>(null);
  const [lampOn, setLampOn] = useState(true);
  const [bellCount, setBellCount] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [focusPreset, setFocusPreset] =
    useState<CameraFocusPreset>("overview");
  const [focusNonce, setFocusNonce] = useState(0);

  const [pipkinState, setPipkinState] =
    useState<PipkinAnimationState>("panic");
  const [customDialogue, setCustomDialogue] = useState<string | null>(
    "OH NO. NOT THIS ONE AGAIN.",
  );
  const [activePrompt, setActivePrompt] =
    useState<DialogueChoicePrompt | null>(null);

  const [discoveredClues, setDiscoveredClues] = useState<ClueId[]>([]);
  const [clueBanner, setClueBanner] = useState<string | null>(null);
  const [showTip, setShowTip] = useState(true);

  const [crashNonce, setCrashNonce] = useState(0);
  const [wobbleNonce, setWobbleNonce] = useState(0);
  const [shelfSurpriseNonce, setShelfSurpriseNonce] = useState(0);

  const [wrongChoiceMessage, setWrongChoiceMessage] = useState<string | null>(
    null,
  );
  const [caseSolved, setCaseSolved] = useState(false);

  const generatedParcel = useMemo(
    () => generateSmartParcel(missingPathname),
    [missingPathname],
  );
  const clues = useMemo(
    () => buildMysteryClues(generatedParcel),
    [generatedParcel],
  );
  const sortingChallenge = useMemo(
    () => buildSortingChallenge(generatedParcel),
    [generatedParcel],
  );

  const stateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const secondaryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bellBurstRef = useRef<{ count: number; lastTime: number }>({
    count: 0,
    lastTime: 0,
  });

  const clearStateTimers = useCallback(() => {
    if (stateTimerRef.current) {
      clearTimeout(stateTimerRef.current);
      stateTimerRef.current = null;
    }
    if (secondaryTimerRef.current) {
      clearTimeout(secondaryTimerRef.current);
      secondaryTimerRef.current = null;
    }
  }, []);

  const showTimedBanner = useCallback((message: string) => {
    setClueBanner(message);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => {
      setClueBanner(null);
    }, 3600);
  }, []);

  const scheduleOpeningFollowup = useCallback(() => {
    clearStateTimers();
    stateTimerRef.current = setTimeout(() => {
      setPipkinState("confused");
      setCustomDialogue(
        `That parcel labeled "${IMPOSSIBLE_PARCEL_LABEL}" just crashed onto my desk! The address for "${generatedParcel.originalPath}" is incomplete—help me find 3 clues!`,
      );
      setActivePrompt(MYSTERY_DIALOGUE_PROMPTS.contents);
    }, 2400);
  }, [clearStateTimers, generatedParcel.originalPath]);

  const runOpeningSequence = useCallback(() => {
    clearStateTimers();
    setPipkinState("panic");
    setCustomDialogue("OH NO. NOT THIS ONE AGAIN.");
    setActivePrompt(null);
    scheduleOpeningFollowup();
  }, [clearStateTimers, scheduleOpeningFollowup]);

  useEffect(() => {
    scheduleOpeningFollowup();
    return () => {
      clearStateTimers();
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, [clearStateTimers, scheduleOpeningFollowup]);

  function focusCamera(preset: CameraFocusPreset) {
    setFocusPreset(preset);
    setFocusNonce((n) => n + 1);
  }

  const discoverClue = useCallback(
    (id: ClueId) => {
      setShowTip(false);
      setDiscoveredClues((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        const clueObj = clues.find((c) => c.id === id);
        if (clueObj) {
          playClueDiscoverySound(muted);
          showTimedBanner(`Clue #${clueObj.number} Found: ${clueObj.title}!`);
        }
        return next;
      });
    },
    [clues, muted, showTimedBanner],
  );

  const handlePutParcelBack = useCallback(() => {
    clearStateTimers();
    setSelectedParcel(null);
    setCustomDialogue(null);
    setPipkinState(caseSolved ? "celebration" : "idle");
  }, [caseSolved, clearStateTimers]);

  function handleSelectParcel(parcel: InspectableParcel) {
    clearStateTimers();
    setShowTip(false);
    if (selectedParcel?.id === parcel.id) {
      handlePutParcelBack();
      return;
    }

    setSelectedParcel(parcel);

    if (isGeneratedParcel(parcel)) {
      focusCamera("counter-parcel");
      setCustomDialogue(
        `Careful with ${parcel.title}! Look at that label—let's check its clues before sorting it.`,
      );
      setPipkinState("thinking");
      if (!activePrompt && discoveredClues.length < 3) {
        setActivePrompt(MYSTERY_DIALOGUE_PROMPTS.contents);
      }
    } else {
      focusCamera("shelves");
      setShelfSurpriseNonce((n) => n + 1);
      const humor = SHELF_PARCEL_HUMOR[parcel.id];
      if (humor) {
        setPipkinState(humor.reaction);
        setCustomDialogue(humor.pipkinLine);
      } else {
        setPipkinState("thinking");
        setCustomDialogue(`Hmm... ${parcel.title} is curious, isn't it?`);
      }
    }
  }

  function handleInspectDesk() {
    clearStateTimers();
    focusCamera("desk");
    const alreadyFound = discoveredClues.includes("ticket");
    discoverClue("ticket");

    setPipkinState(alreadyFound ? "thinking" : "excited");
    setCustomDialogue(
      alreadyFound
        ? `That delivery ticket still reads "${generatedParcel.originalPath}"—and "CONTAINS PURE AUDACITY"!`
        : "AHA! Look at that delivery ticket under the magnifier! That's Clue #1 in your Case Notebook!",
    );

    if (!alreadyFound) {
      stateTimerRef.current = setTimeout(() => {
        setActivePrompt(MYSTERY_DIALOGUE_PROMPTS.fourthWall);
      }, 1800);
    }
  }

  function handleToggleLamp() {
    clearStateTimers();
    focusCamera("lamp");
    const nextLamp = !lampOn;
    setLampOn(nextLamp);

    const alreadyFound = discoveredClues.includes("postcard");
    discoverClue("postcard");

    if (!nextLamp) {
      setPipkinState(alreadyFound ? "panic" : "excited");
      setCustomDialogue(
        alreadyFound
          ? "WHO TURNED OUT THE SUN?! Everything's spooky! Switch it back on!"
          : "EEEEK! Wait—in the dim light, invisible ink just lit up on that postcard! Clue #2 logged in your notebook!",
      );
      return;
    }

    if (!alreadyFound) {
      setPipkinState("laughing");
      setCustomDialogue(
        "AHA! Warm golden light revealed hidden ink on the postcard! Clue #2 logged in your notebook!",
      );
    } else {
      setPipkinState("success");
      setCustomDialogue("Much brighter! Now I can actually read my stamp ledger.");
    }
  }

  function handleInspectWindow() {
    clearStateTimers();
    focusCamera("window");
    playComedicBoingSound(muted);
    const alreadyFound = discoveredClues.includes("stamp");
    discoverClue("stamp");

    setPipkinState(alreadyFound ? "laughing" : "excited");
    setCustomDialogue(
      alreadyFound
        ? "That carrier pigeon is back for a second lap! Still refuses to sign receipts."
        : "WHOA! A winged envelope just bonked the window and dropped Clue #3—an official parcel stamp!",
    );
  }

  function handleRingBell() {
    clearStateTimers();
    setShowTip(false);
    const now = Date.now();
    if (now - bellBurstRef.current.lastTime < 4500) {
      bellBurstRef.current.count += 1;
    } else {
      bellBurstRef.current.count = 1;
    }
    bellBurstRef.current.lastTime = now;

    const burst = bellBurstRef.current.count;
    setBellCount((c) => c + 1);

    if (burst === 1) {
      setPipkinState("welcome");
      setCustomDialogue(
        "Present and accounted for! Have you checked the desk ticket, lamp, and round window?",
      );
    } else if (burst === 2) {
      setPipkinState("suspicion");
      setCustomDialogue(
        "Yes, hello again—I am literally standing three feet away!",
      );
    } else {
      setPipkinState("annoyance");
      setCustomDialogue(
        "STOP RINGING THAT! My ears are plush, not brass! Let's solve this impossible parcel!",
      );
    }

    stateTimerRef.current = setTimeout(() => {
      setCustomDialogue(null);
      setPipkinState(caseSolved ? "celebration" : "idle");
    }, 3400);
  }

  function handlePipkinInteract() {
    clearStateTimers();
    focusCamera("pipkin");
    setPipkinState("laughing");
    setCustomDialogue(
      "Hehe! That tickles! Keep investigating or pick an answer below!",
    );
    if (!activePrompt && !caseSolved) {
      setActivePrompt(
        discoveredClues.includes("ticket")
          ? MYSTERY_DIALOGUE_PROMPTS.fourthWall
          : MYSTERY_DIALOGUE_PROMPTS.contents,
      );
    }
  }

  function handleChooseDialogueOption(option: DialogueChoiceOption) {
    clearStateTimers();
    setShowTip(false);
    setPipkinState(option.pipkinReaction);
    setCustomDialogue(option.pipkinReply);
    setActivePrompt(null);

    if (option.parcelWobble) {
      setWobbleNonce((n) => n + 1);
      playComedicBoingSound(muted);
    }
  }

  function handleOpenDialoguePrompt() {
    const nextPrompt =
      activePrompt?.id === "contents"
        ? MYSTERY_DIALOGUE_PROMPTS.fourthWall
        : MYSTERY_DIALOGUE_PROMPTS.contents;
    setActivePrompt(nextPrompt);
    setPipkinState("thinking");
    setCustomDialogue(nextPrompt.question);
  }

  function handleManualPipkinState(nextState: PipkinAnimationState) {
    clearStateTimers();
    setCustomDialogue(null);
    setPipkinState(nextState);
  }

  function handleRevisitClue(clue: MysteryClue) {
    clearStateTimers();
    setPipkinState("thinking");
    setCustomDialogue(`Clue #${clue.number} (${clue.title}): ${clue.summary}`);
    focusCamera(
      clue.id === "ticket"
        ? "desk"
        : clue.id === "postcard"
          ? "lamp"
          : "window",
    );
  }

  function handleSelectSortingOption(option: SortingOption) {
    clearStateTimers();
    setPipkinState(option.pipkinReaction);
    setCustomDialogue(option.pipkinFeedback);

    if (!option.isCorrect) {
      playComedicBoingSound(muted);
      setWrongChoiceMessage(`${option.feedbackTitle} ${option.pipkinFeedback}`);
      return;
    }

    setWrongChoiceMessage(null);
    setCaseSolved(true);
    setSelectedParcel(null);
    playCelebrationFanfare(muted);
    focusCamera("overview");
    showTimedBanner(`Case Solved! "${generatedParcel.title}" Unsealed!`);
  }

  function handleRestartCase() {
    clearStateTimers();
    setSelectedParcel(null);
    setDiscoveredClues([]);
    setWrongChoiceMessage(null);
    setCaseSolved(false);
    setLampOn(true);
    setBellCount(0);
    setShowTip(true);
    setClueBanner(null);
    setCrashNonce((n) => n + 1);
    playCrashThudSound(muted);
    focusCamera("overview");
    runOpeningSequence();
  }

  function handleRecoveryNavigate() {
    clearStateTimers();
    setCustomDialogue(generatedParcel.pipkinRecoveryMessage);
    setPipkinState("celebration");
  }

  function handleResetCamera() {
    setResetSignal((count) => count + 1);
  }

  const objectiveText = caseSolved
    ? "Case Solved! Parcel unsealed!"
    : discoveredClues.length === 3
      ? "All 3 clues found! Sort the parcel below!"
      : `Find 3 clues (${discoveredClues.length}/3) · Desk, Lamp & Window`;

  return (
    <div className="space-y-3.5 sm:space-y-4">
      {webglSupported === false ? (
        <WebGLFallback reason="Your browser or device does not currently have WebGL enabled for the interactive 3D office." />
      ) : (
        <section
          aria-label="Interactive 3D Lost and Found Office"
          className="relative h-[350px] w-full overflow-hidden rounded-3xl border-2 border-brown/15 bg-parchment shadow-[0_24px_56px_-26px_rgba(92,64,51,0.34)] sm:h-[500px] lg:h-[560px]"
        >
          {!sceneReady && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-gold-soft/75 via-parchment to-cream px-4 text-center text-brown"
            >
              <Loader2
                className="h-7 w-7 animate-spin text-berry"
                aria-hidden="true"
              />
              <p className="font-display text-base font-medium sm:text-lg">
                Unlocking the Lost &amp; Found Office…
              </p>
            </div>
          )}

          {webglSupported && (
            <SceneErrorBoundary
              fallback={
                <WebGLFallback reason="The 3D office encountered a graphics context issue on this device." />
              }
            >
              <Canvas
                shadows
                dpr={[1, 2]}
                camera={{
                  position: [
                    DEFAULT_CAMERA_POSITION.x,
                    DEFAULT_CAMERA_POSITION.y,
                    DEFAULT_CAMERA_POSITION.z,
                  ],
                  fov: 42,
                  near: 0.1,
                  far: 35,
                }}
                gl={{
                  antialias: true,
                  toneMapping: THREE.ACESFilmicToneMapping,
                  toneMappingExposure: 1.04,
                }}
                onCreated={() => setSceneReady(true)}
                onPointerMissed={handlePutParcelBack}
              >
                <Suspense fallback={null}>
                  <AtmosphereEffects />
                  <RoomShell />
                  <RoundWindow
                    clueDiscovered={discoveredClues.includes("stamp")}
                    onInspectWindow={handleInspectWindow}
                  />
                  <ParcelShelves
                    parcels={LOST_PARCELS}
                    selectedParcelId={selectedParcel?.id ?? null}
                    shelfSurpriseNonce={shelfSurpriseNonce}
                    onSelectParcel={handleSelectParcel}
                  />
                  <ReceptionCounter
                    lampOn={lampOn}
                    muted={muted}
                    ticketDiscovered={discoveredClues.includes("ticket")}
                    postcardDiscovered={discoveredClues.includes("postcard")}
                    onToggleLamp={handleToggleLamp}
                    onRingBell={handleRingBell}
                    onInspectDesk={handleInspectDesk}
                  />

                  {/* Arrival Cushion & URL-Aware Impossible Parcel */}
                  <group position={[-0.55, 1.04, -0.02]}>
                    <mesh position={[0, 0.014, 0]} castShadow receiveShadow>
                      <cylinderGeometry args={[0.25, 0.27, 0.028, 28]} />
                      <meshStandardMaterial
                        color="#D8A24A"
                        metalness={0.72}
                        roughness={0.3}
                      />
                    </mesh>
                    <mesh position={[0, 0.028, 0]} receiveShadow>
                      <cylinderGeometry args={[0.22, 0.22, 0.012, 28]} />
                      <meshStandardMaterial color="#A34063" roughness={0.85} />
                    </mesh>
                  </group>

                  <ParcelItem
                    parcel={generatedParcel}
                    isFeatured
                    isSelected={selectedParcel?.id === generatedParcel.id}
                    crashNonce={crashNonce}
                    wobbleNonce={wobbleNonce}
                    isOpened={caseSolved}
                    onSelect={handleSelectParcel}
                  />

                  <ConfettiBurst active={caseSolved} />

                  <Pipkin3D
                    animationState={pipkinState}
                    position={[1.74, 0, 0.16]}
                    rotationY={-0.34}
                    onInteract={handlePipkinInteract}
                  />

                  <PottedPlant
                    position={[-2.62, 0, 1.38]}
                    scale={1.32}
                    style="broadleaf"
                    potColor="#C96D53"
                    rotationY={0.4}
                  />
                  <PottedPlant
                    position={[-3.06, 1.28, -0.35]}
                    scale={0.68}
                    style="fern"
                    potColor="#F2DFC8"
                    rotationY={0.9}
                  />
                  <PottedPlant
                    position={[2.56, 0, -1.96]}
                    scale={1.22}
                    style="fern"
                    potColor="#A34063"
                    rotationY={-0.6}
                  />
                  <PottedPlant
                    position={[1.45, 2.83, -2.18]}
                    scale={0.55}
                    style="succulent"
                    potColor="#D48B6A"
                  />

                  <CameraRig
                    resetSignal={resetSignal}
                    focusPreset={focusPreset}
                    focusNonce={focusNonce}
                  />
                </Suspense>
              </Canvas>
            </SceneErrorBoundary>
          )}

          {/* Top HUD Bar: Live Objective + Sound & Camera Controls */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-2.5 sm:p-4">
            <div className="pointer-events-auto inline-flex min-w-0 items-center gap-1.5 rounded-full border border-brown/15 bg-cream/95 px-3 py-1 text-[11px] font-medium text-brown shadow-xs backdrop-blur-sm sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs">
              <Sparkles
                className="h-3.5 w-3.5 shrink-0 text-berry"
                aria-hidden="true"
              />
              <span className="truncate">{objectiveText}</span>
            </div>

            <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-pressed={muted}
                aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border border-brown/20 bg-cream/95 px-2.5 py-1 text-xs font-medium text-brown shadow-xs backdrop-blur-sm transition-all hover:border-berry/40 hover:bg-parchment active:scale-95 sm:px-3 sm:py-1.5"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5 text-brown-muted" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {muted ? "Sound Off" : "Sound On"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleResetCamera}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-full border border-brown/20 bg-cream/95 px-2.5 py-1 text-xs font-medium text-brown shadow-xs backdrop-blur-sm transition-all hover:border-berry/40 hover:bg-parchment active:scale-95 sm:px-3.5 sm:py-1.5"
              >
                <RotateCcw
                  className="h-3.5 w-3.5 text-berry"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Reset Camera</span>
                <span className="sm:hidden">Reset</span>
              </button>
            </div>
          </div>

          {/* Clue Discovery Toast */}
          {clueBanner && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="pointer-events-none absolute top-13 left-1/2 z-10 -translate-x-1/2 rounded-full border-2 border-gold bg-cream/96 px-4 py-1.5 text-xs font-semibold text-brown shadow-md whitespace-nowrap"
            >
              ✨ {clueBanner}
            </motion.div>
          )}

          {/* First-Time Visitor Quick Guide or Bell/Lamp Status */}
          {!selectedParcel && (showTip || bellCount > 0 || !lampOn) && (
            <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-2 sm:bottom-4 sm:left-4">
              {showTip && (
                <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-brown/15 bg-cream/92 px-3 py-1 text-[11px] font-medium text-brown shadow-xs backdrop-blur-sm">
                  <span>
                    Tap the glowing beacons (desk, lamp, window), shelves, or
                    bell!
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTip(false)}
                    aria-label="Dismiss hint"
                    className="cursor-pointer rounded-full p-0.5 text-brown-muted hover:text-berry"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              )}
              {bellCount > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-brown/15 bg-cream/92 px-3 py-1 text-xs font-medium text-brown shadow-xs backdrop-blur-sm">
                  <Bell className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
                  <span>Bell rung ({bellCount})</span>
                </div>
              )}
              {!lampOn && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-brown/15 bg-cream/92 px-3 py-1 text-xs font-medium text-brown-muted shadow-xs backdrop-blur-sm">
                  <LampDesk
                    className="h-3.5 w-3.5 text-brown"
                    aria-hidden="true"
                  />
                  <span>
                    {discoveredClues.includes("postcard")
                      ? "Banker's lamp dimmed"
                      : "Lamp off (toggle on for clue!)"}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Desktop Floating Inspection Card */}
          {selectedParcel && (
            <div className="hidden sm:block">
              <ParcelInspectionCard
                parcel={selectedParcel}
                cluesFoundCount={discoveredClues.length}
                onClose={handlePutParcelBack}
                onRecoverNavigate={handleRecoveryNavigate}
              />
            </div>
          )}
        </section>
      )}

      {/* Mobile Inline Inspection Card */}
      {selectedParcel && (
        <div className="sm:hidden">
          <ParcelInspectionCard
            parcel={selectedParcel}
            cluesFoundCount={discoveredClues.length}
            onClose={handlePutParcelBack}
            onRecoverNavigate={handleRecoveryNavigate}
            mobileInline
          />
        </div>
      )}

      {/* Pipkin Dialogue & Interactive Choices */}
      <PipkinDialogue
        state={pipkinState}
        customLine={customDialogue}
        generatedParcel={generatedParcel}
        activePrompt={activePrompt}
        onChooseOption={handleChooseDialogueOption}
        onSelectState={handleManualPipkinState}
      />

      {/* Interactive Case Notebook, Clue Tracker, Final Sorting & Completion */}
      <CaseNotebook
        parcel={generatedParcel}
        clues={clues}
        discoveredClues={discoveredClues}
        sortingOptions={sortingChallenge.options}
        sortingPrompt={sortingChallenge.prompt}
        revealedContents={sortingChallenge.revealedContents}
        wrongChoiceMessage={wrongChoiceMessage}
        caseSolved={caseSolved}
        onFocusHotspot={focusCamera}
        onRevisitClue={handleRevisitClue}
        onSelectSortingOption={handleSelectSortingOption}
        onOpenDialoguePrompt={handleOpenDialoguePrompt}
        onRestartCase={handleRestartCase}
        onRecoverNavigate={handleRecoveryNavigate}
      />
    </div>
  );
}

interface ParcelInspectionCardProps {
  parcel: InspectableParcel;
  cluesFoundCount: number;
  onClose: () => void;
  onRecoverNavigate: () => void;
  inline?: boolean;
  mobileInline?: boolean;
}

function ParcelInspectionCard({
  parcel,
  cluesFoundCount,
  onClose,
  onRecoverNavigate,
  inline = false,
  mobileInline = false,
}: ParcelInspectionCardProps) {
  const generated = isGeneratedParcel(parcel);
  const topSuggestion = generated ? parcel.recovery.suggestions[0] : undefined;
  const shelfHumor = !generated ? SHELF_PARCEL_HUMOR[parcel.id] : undefined;

  return (
    <motion.aside
      key={parcel.id}
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      aria-live="polite"
      aria-label="Selected parcel details"
      className={
        inline || mobileInline
          ? "rounded-2xl border-2 border-brown/20 bg-cream/95 p-4 shadow-md"
          : "absolute bottom-3 left-3 z-10 max-h-[82%] w-[355px] max-w-[calc(100%-1.5rem)] overflow-y-auto rounded-2xl border-2 border-brown/20 bg-cream/96 p-3.5 shadow-[0_18px_40px_-16px_rgba(92,64,51,0.4)] backdrop-blur-md"
      }
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-wider text-berry uppercase">
            {parcel.catalogCode} ·{" "}
            {generated ? parcel.objectType : parcel.cubbyLabel} ·{" "}
            {parcel.weightLabel}
          </p>
          <h3 className="font-display text-base font-semibold leading-snug text-brown sm:text-lg">
            {parcel.title}
          </h3>
          {generated && (
            <p className="mt-0.5 text-xs text-brown-muted">
              Missing URL:{" "}
              <code className="rounded bg-parchment px-1.5 py-0.5 font-mono text-[11px] text-berry">
                {parcel.originalPath}
              </code>
            </p>
          )}
        </div>
        {!inline && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Put parcel back"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-brown/15 bg-parchment text-brown transition-all hover:bg-berry hover:text-cream active:scale-95"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {generated ? (
        <div className="mt-2 space-y-2 text-xs leading-relaxed text-brown-muted sm:text-[13px]">
          <p className="rounded-xl border border-berry/20 bg-berry/8 px-3 py-1.5 text-[11px] font-semibold text-berry">
            Label: &ldquo;{IMPOSSIBLE_PARCEL_LABEL}&rdquo;
          </p>
          <p>{parcel.backstory}</p>
          <p className="rounded-xl border border-brown/10 bg-parchment/75 px-3 py-2 text-xs text-brown">
            <span className="font-semibold text-berry">
              Mystery Progress ({cluesFoundCount}/3 Clues):{" "}
            </span>
            {cluesFoundCount < 3
              ? "Explore the desk ticket, banker's lamp, and round window to unlock the sorting chute!"
              : "All 3 clues discovered! Sort this parcel in Case File #404 below!"}
          </p>

          <div
            className={`rounded-xl border p-2.5 ${
              parcel.recovery.hasMatch
                ? "border-sage/80 bg-sage-soft/55"
                : "border-brown/15 bg-gold-soft/35"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-brown">
              <Compass className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
              <span>Where might this belong?</span>
            </div>

            {parcel.recovery.hasMatch && topSuggestion ? (
              <div className="mt-1.5 space-y-2">
                {parcel.recovery.suggestions.map((suggestion) => (
                  <div
                    key={suggestion.path}
                    className="rounded-lg border border-brown/10 bg-cream/95 px-2.5 py-1.5 text-xs text-brown"
                  >
                    <div className="flex items-center justify-between gap-2 font-medium">
                      <span>{suggestion.label}</span>
                      <code className="font-mono text-[11px] text-berry">
                        {suggestion.path}
                      </code>
                    </div>
                    <p className="mt-0.5 text-[11px] text-brown-muted">
                      {suggestion.reason}
                    </p>
                  </div>
                ))}

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <Link
                    href={topSuggestion.path}
                    onClick={onRecoverNavigate}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-berry px-3.5 py-1.5 text-xs font-medium text-cream shadow-xs transition-all hover:bg-berry-hover active:scale-95"
                  >
                    <span>Recover this page</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/"
                    onClick={onRecoverNavigate}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-brown/20 bg-cream px-3.5 py-1.5 text-xs font-medium text-brown transition-all hover:bg-parchment active:scale-95"
                  >
                    <Home className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Return to Home</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-1.5 space-y-2">
                <p className="text-xs text-brown-muted">
                  {parcel.recovery.fallbackMessage}
                </p>
                <Link
                  href={parcel.recovery.homeRoute.path}
                  onClick={onRecoverNavigate}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-berry px-3.5 py-1.5 text-xs font-medium text-cream shadow-xs transition-all hover:bg-berry-hover active:scale-95"
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Return to Home</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-1.5 space-y-2 text-sm leading-relaxed text-brown-muted">
          <p>{parcel.clue}</p>
          {shelfHumor && (
            <p className="rounded-xl border border-gold/60 bg-gold-soft/45 px-3 py-1.5 text-xs font-medium text-brown">
              ✨ {shelfHumor.surpriseTag}
            </p>
          )}
        </div>
      )}

      {!inline && (
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-brown/10 pt-2 text-xs text-brown-muted">
          <span>
            {generated
              ? "Explore hotspots to solve the mystery"
              : "Shelf curio · Click another parcel to compare"}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded px-1.5 py-0.5 font-medium text-berry transition-colors hover:bg-parchment hover:underline active:scale-95"
          >
            Put Back
          </button>
        </div>
      )}
    </motion.aside>
  );
}
