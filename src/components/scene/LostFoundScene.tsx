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
  FastForward,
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
  playMechanicalRumbleSound,
} from "@/components/scene/audio";

type IntroPhase =
  | "closeup"
  | "push"
  | "impact"
  | "settle"
  | "pipkin-react"
  | "label-focus"
  | "done";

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

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      className="flex min-h-[280px] w-full flex-col items-center justify-center rounded-2xl border border-gold/30 bg-gradient-to-b from-[#2b1e18] via-parchment to-cream p-6 text-center shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)] sm:min-h-[340px] sm:p-8"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-gold/35 bg-cream text-gold">
        <Package className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="font-display text-2xl font-semibold text-brown">
        Archive Chamber Offline
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-brown-muted">
        {reason} You may still review the evidence, question Pipkin, and close
        Dossier #404 below.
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
    useState<CameraFocusPreset>("intro-closeup");
  const [focusNonce, setFocusNonce] = useState(0);
  const [snapImmediate, setSnapImmediate] = useState(true);

  const [introPhase, setIntroPhase] = useState<IntroPhase>("closeup");
  const [featuredParcelVisible, setFeaturedParcelVisible] = useState(false);

  const [pipkinState, setPipkinState] =
    useState<PipkinAnimationState>("idle");
  const [customDialogue, setCustomDialogue] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activePrompt, setActivePrompt] =
    useState<DialogueChoicePrompt | null>(null);

  const [discoveredClues, setDiscoveredClues] = useState<ClueId[]>([]);
  const [clueBanner, setClueBanner] = useState<string | null>(null);
  const [showTip, setShowTip] = useState(true);

  const [crashNonce, setCrashNonce] = useState(0);
  const [impactNonce, setImpactNonce] = useState(0);
  const [wobbleNonce, setWobbleNonce] = useState(0);
  const [shelfSurpriseNonce, setShelfSurpriseNonce] = useState(0);

  const [wrongChoiceMessage, setWrongChoiceMessage] = useState<string | null>(
    null,
  );
  const [isAnticipating, setIsAnticipating] = useState(false);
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

  const introTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const hasBootedIntroRef = useRef(false);
  const stateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mutedRef = useRef(muted);
  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  const bellBurstRef = useRef<{ count: number; lastTime: number }>({
    count: 0,
    lastTime: 0,
  });

  const introActive = introPhase !== "done";

  const clearIntroTimers = useCallback(() => {
    introTimersRef.current.forEach((timer) => clearTimeout(timer));
    introTimersRef.current = [];
  }, []);

  const clearStateTimers = useCallback(() => {
    if (stateTimerRef.current) {
      clearTimeout(stateTimerRef.current);
      stateTimerRef.current = null;
    }
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
  }, []);

  const triggerDialogue = useCallback((line: string | null) => {
    setCustomDialogue(line);
    if (speakTimerRef.current) {
      clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (line) {
      setIsSpeaking(true);
      speakTimerRef.current = setTimeout(() => {
        setIsSpeaking(false);
      }, 2100);
    } else {
      setIsSpeaking(false);
    }
  }, []);

  const focusCamera = useCallback(
    (preset: CameraFocusPreset, immediate = false) => {
      if (snapTimerRef.current) {
        clearTimeout(snapTimerRef.current);
        snapTimerRef.current = null;
      }
      setSnapImmediate(immediate);
      setFocusPreset(preset);
      setFocusNonce((n) => n + 1);
      if (immediate) {
        snapTimerRef.current = setTimeout(() => {
          setSnapImmediate(false);
        }, 120);
      }
    },
    [],
  );

  const showTimedBanner = useCallback((message: string) => {
    setClueBanner(message);
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    bannerTimerRef.current = setTimeout(() => {
      setClueBanner(null);
    }, 3600);
  }, []);

  const finishIntroImmediate = useCallback(() => {
    clearIntroTimers();
    clearStateTimers();
    setIntroPhase("done");
    setFeaturedParcelVisible(true);
    focusCamera("overview", true);
    setPipkinState("confused");
    triggerDialogue(
      `Stamped "${IMPOSSIBLE_PARCEL_LABEL}". Destination "${generatedParcel.originalPath}" isn't on any ledger. Inspect the desk, lamp, and window for three corroborating clues.`,
    );
    setActivePrompt(MYSTERY_DIALOGUE_PROMPTS.contents);
  }, [
    clearIntroTimers,
    clearStateTimers,
    focusCamera,
    generatedParcel.originalPath,
    triggerDialogue,
  ]);

  const startOpeningSequence = useCallback(() => {
    clearIntroTimers();
    clearStateTimers();

    if (prefersReducedMotion()) {
      finishIntroImmediate();
      return;
    }

    setIntroPhase("closeup");
    setFeaturedParcelVisible(false);
    focusCamera("intro-closeup", true);
    setPipkinState("idle");
    triggerDialogue(null);
    setActivePrompt(null);
    playMechanicalRumbleSound(mutedRef.current);

    const schedule = (delay: number, fn: () => void) => {
      const id = setTimeout(fn, delay);
      introTimersRef.current.push(id);
    };

    schedule(520, () => {
      setIntroPhase("push");
      focusCamera("intro-push", false);
    });

    schedule(1450, () => {
      setIntroPhase("impact");
      setFeaturedParcelVisible(true);
      setCrashNonce((n) => n + 1);
      setImpactNonce((n) => n + 1);
      playCrashThudSound(mutedRef.current);
      setPipkinState("panic");
    });

    schedule(2150, () => {
      setIntroPhase("settle");
      focusCamera("intro-pipkin", false);
    });

    schedule(3100, () => {
      setIntroPhase("pipkin-react");
      setPipkinState("suspicion");
      triggerDialogue(
        "Not again. Unregistered weight, brass-bound, and entirely unannounced.",
      );
    });

    schedule(3950, () => {
      setIntroPhase("label-focus");
      focusCamera("intro-label", false);
    });

    schedule(5250, () => {
      setIntroPhase("done");
      focusCamera("overview", false);
      setPipkinState("confused");
      triggerDialogue(
        `Stamped "${IMPOSSIBLE_PARCEL_LABEL}". Destination "${generatedParcel.originalPath}" isn't on any ledger. Inspect the desk, lamp, and window for three corroborating clues.`,
      );
      setActivePrompt(MYSTERY_DIALOGUE_PROMPTS.contents);
    });
  }, [
    clearIntroTimers,
    clearStateTimers,
    finishIntroImmediate,
    focusCamera,
    generatedParcel.originalPath,
    triggerDialogue,
  ]);

  useEffect(() => {
    if (!sceneReady || hasBootedIntroRef.current) return;
    hasBootedIntroRef.current = true;
    const bootTimer = setTimeout(() => {
      startOpeningSequence();
    }, 40);

    return () => {
      clearTimeout(bootTimer);
    };
  }, [sceneReady, startOpeningSequence]);

  useEffect(() => {
    return () => {
      clearIntroTimers();
      clearStateTimers();
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    };
  }, [clearIntroTimers, clearStateTimers]);

  useEffect(() => {
    if (!introActive) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        finishIntroImmediate();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finishIntroImmediate, introActive]);

  const discoverClue = useCallback(
    (id: ClueId) => {
      setShowTip(false);
      setDiscoveredClues((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        const clueObj = clues.find((c) => c.id === id);
        if (clueObj) {
          playClueDiscoverySound(muted);
          showTimedBanner(`Exhibit #${clueObj.number}: ${clueObj.title}`);
        }
        return next;
      });
    },
    [clues, muted, showTimedBanner],
  );

  const handlePutParcelBack = useCallback(() => {
    if (introActive || isAnticipating) return;
    clearStateTimers();
    setSelectedParcel(null);
    triggerDialogue(null);
    setPipkinState(caseSolved ? "celebration" : "idle");
  }, [caseSolved, clearStateTimers, introActive, isAnticipating, triggerDialogue]);

  function handleSelectParcel(parcel: InspectableParcel) {
    if (introActive || isAnticipating) return;
    clearStateTimers();
    setShowTip(false);
    if (selectedParcel?.id === parcel.id) {
      handlePutParcelBack();
      return;
    }

    setSelectedParcel(parcel);

    if (isGeneratedParcel(parcel)) {
      focusCamera("counter-parcel");
      triggerDialogue(
        `Handle ${parcel.title} carefully. Check its tag, then gather three exhibits around the room before filing it.`,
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
        triggerDialogue(humor.pipkinLine);
      } else {
        setPipkinState("thinking");
        triggerDialogue(`Logged under shelf curios: ${parcel.title}.`);
      }
    }
  }

  function handleInspectDesk() {
    if (introActive || isAnticipating) return;
    clearStateTimers();
    focusCamera("desk");
    const alreadyFound = discoveredClues.includes("ticket");
    discoverClue("ticket");

    setPipkinState(alreadyFound ? "thinking" : "excited");
    triggerDialogue(
      alreadyFound
        ? `The carbon slip still reads "${generatedParcel.originalPath}"—flagged "NO RETURN ADDRESS / QUESTIONABLE AERODYNAMICS."`
        : "Exhibit 01 under the magnifier: a carbon delivery slip bearing your missing route.",
    );

    if (!alreadyFound) {
      stateTimerRef.current = setTimeout(() => {
        setActivePrompt(MYSTERY_DIALOGUE_PROMPTS.fourthWall);
      }, 1700);
    }
  }

  function handleToggleLamp() {
    if (introActive || isAnticipating) return;
    clearStateTimers();
    focusCamera("lamp");
    const nextLamp = !lampOn;
    setLampOn(nextLamp);

    const alreadyFound = discoveredClues.includes("postcard");
    discoverClue("postcard");

    if (!nextLamp) {
      setPipkinState(alreadyFound ? "panic" : "excited");
      triggerDialogue(
        alreadyFound
          ? "Lamp off. The shadow on that back wall is doing my composure no favors."
          : "Look—in the dim glow, heat-sensitive ink surfaced across the postcard. Exhibit 02 logged.",
      );
      return;
    }

    if (!alreadyFound) {
      setPipkinState("laughing");
      triggerDialogue(
        "The warm filament revealed cipher ink on the postcard. Exhibit 02 logged in the dossier.",
      );
    } else {
      setPipkinState("success");
      triggerDialogue("Amber light restored. The ledger columns are readable again.");
    }
  }

  function handleInspectWindow() {
    if (introActive || isAnticipating) return;
    clearStateTimers();
    focusCamera("window");
    playComedicBoingSound(muted);
    const alreadyFound = discoveredClues.includes("stamp");
    discoverClue("stamp");

    setPipkinState(alreadyFound ? "laughing" : "excited");
    triggerDialogue(
      alreadyFound
        ? "Courier pigeon completed another unscheduled flyby. Still won't sign a manifest."
        : "An express-wing envelope just tapped the glass and left Exhibit 03 on the sill—an official route stamp.",
    );
  }

  function handleRingBell() {
    if (introActive || isAnticipating) return;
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
      triggerDialogue(
        "At the desk. Have you inspected the magnifier slip, banker's lamp, and window sill yet?",
      );
    } else if (burst === 2) {
      setPipkinState("suspicion");
      triggerDialogue(
        "Yes, acknowledged. I am still standing three feet from the brass bell.",
      );
    } else {
      setPipkinState("annoyance");
      triggerDialogue(
        "Kindly spare the brass bell. It chimes louder than this case deserves.",
      );
    }

    stateTimerRef.current = setTimeout(() => {
      triggerDialogue(null);
      setPipkinState(caseSolved ? "celebration" : "idle");
    }, 3400);
  }

  function handlePipkinInteract() {
    if (introActive || isAnticipating) return;
    clearStateTimers();
    focusCamera("pipkin");
    setPipkinState("laughing");
    triggerDialogue(
      "Inspector Pipkin, Senior Night Clerk. Pick an angle below or inspect the room.",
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
    triggerDialogue(option.pipkinReply);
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
    triggerDialogue(nextPrompt.question);
  }

  function handleManualPipkinState(nextState: PipkinAnimationState) {
    if (introActive || isAnticipating) return;
    clearStateTimers();
    triggerDialogue(null);
    setPipkinState(nextState);
  }

  function handleRevisitClue(clue: MysteryClue) {
    if (introActive || isAnticipating) return;
    clearStateTimers();
    setPipkinState("thinking");
    triggerDialogue(`Exhibit #${clue.number} (${clue.title}): ${clue.summary}`);
    focusCamera(
      clue.id === "ticket"
        ? "desk"
        : clue.id === "postcard"
          ? "lamp"
          : "window",
    );
  }

  function handleSelectSortingOption(option: SortingOption) {
    if (introActive || isAnticipating) return;
    clearStateTimers();
    setPipkinState(option.pipkinReaction);

    if (!option.isCorrect) {
      playComedicBoingSound(muted);
      triggerDialogue(option.pipkinFeedback);
      setWrongChoiceMessage(`${option.feedbackTitle} ${option.pipkinFeedback}`);
      return;
    }

    setWrongChoiceMessage(null);
    setSelectedParcel(null);
    setIsAnticipating(true);
    setPipkinState("thinking");
    triggerDialogue("Steady now—breaking the brass wax seal…");
    focusCamera("final-closeup");

    stateTimerRef.current = setTimeout(() => {
      setIsAnticipating(false);
      setCaseSolved(true);
      setPipkinState("celebration");
      triggerDialogue(option.pipkinFeedback);
      playCelebrationFanfare(mutedRef.current);
      showTimedBanner(`Case Closed · "${generatedParcel.title}" Unsealed`);
    }, 1150);
  }

  function handleRestartCase() {
    clearIntroTimers();
    clearStateTimers();
    setSelectedParcel(null);
    setDiscoveredClues([]);
    setWrongChoiceMessage(null);
    setIsAnticipating(false);
    setCaseSolved(false);
    setLampOn(true);
    setBellCount(0);
    setShowTip(true);
    setClueBanner(null);
    startOpeningSequence();
  }

  function handleRecoveryNavigate() {
    clearStateTimers();
    triggerDialogue(generatedParcel.pipkinRecoveryMessage);
    setPipkinState("celebration");
  }

  function handleResetCamera() {
    if (introActive) return;
    setResetSignal((count) => count + 1);
  }

  const objectiveText = caseSolved
    ? "Case Closed · Parcel unsealed"
    : isAnticipating
      ? "Unsealing brass parcel…"
      : discoveredClues.length === 3
        ? "All 3 exhibits logged · Final filing below"
        : `Evidence ${discoveredClues.length}/3 · Desk, Lamp & Window`;

  const introCaption =
    introPhase === "closeup" || introPhase === "push"
      ? "Chambers Street Station · 11:42 PM · Counter Empty"
      : introPhase === "impact" || introPhase === "settle"
        ? "Unscheduled arrival detected on Intake Counter…"
        : introPhase === "pipkin-react"
          ? "Inspector Pipkin assesses the situation…"
          : introPhase === "label-focus"
            ? `Parcel Tag: "${IMPOSSIBLE_PARCEL_LABEL}"`
            : "";

  return (
    <div className="space-y-4">
      {webglSupported === false ? (
        <WebGLFallback reason="Your browser or device does not currently have WebGL enabled for the interactive 3D office." />
      ) : (
        <section
          aria-label="Interactive 3D Lost and Found Office"
          className="relative h-[390px] w-full overflow-hidden rounded-2xl border border-gold/30 bg-cream shadow-[0_28px_72px_-24px_rgba(0,0,0,0.88)] sm:h-[520px] lg:h-[580px]"
        >
          {!sceneReady && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#2b1e18] via-parchment to-[#140d0a] px-4 text-center text-brown"
            >
              <Loader2
                className="h-7 w-7 animate-spin text-gold"
                aria-hidden="true"
              />
              <p className="font-display text-base font-medium tracking-wide sm:text-lg">
                Lighting the Archive Chamber…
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
                  toneMappingExposure: 1.02,
                }}
                onCreated={() => setSceneReady(true)}
                onPointerMissed={handlePutParcelBack}
              >
                <Suspense fallback={null}>
                  <AtmosphereEffects
                    impactBurstNonce={impactNonce}
                    caseSolved={caseSolved}
                  />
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
                    impactNonce={impactNonce}
                    ticketDiscovered={discoveredClues.includes("ticket")}
                    postcardDiscovered={discoveredClues.includes("postcard")}
                    onToggleLamp={handleToggleLamp}
                    onRingBell={handleRingBell}
                    onInspectDesk={handleInspectDesk}
                  />

                  {/* Brass & Burgundy Arrival Cushion + URL-Aware Impossible Parcel */}
                  <group position={[-0.55, 1.04, -0.02]}>
                    <mesh position={[0, 0.014, 0]} castShadow receiveShadow>
                      <cylinderGeometry args={[0.25, 0.27, 0.028, 28]} />
                      <meshStandardMaterial
                        color="#CFA15A"
                        metalness={0.78}
                        roughness={0.28}
                      />
                    </mesh>
                    <mesh position={[0, 0.028, 0]} receiveShadow>
                      <cylinderGeometry args={[0.22, 0.22, 0.012, 28]} />
                      <meshStandardMaterial color="#6D2239" roughness={0.85} />
                    </mesh>
                  </group>

                  {featuredParcelVisible && (
                    <ParcelItem
                      parcel={generatedParcel}
                      isFeatured
                      isSelected={selectedParcel?.id === generatedParcel.id}
                      crashNonce={crashNonce}
                      wobbleNonce={wobbleNonce}
                      isAnticipating={isAnticipating}
                      isOpened={caseSolved}
                      onSelect={handleSelectParcel}
                    />
                  )}

                  <ConfettiBurst active={caseSolved} />

                  <Pipkin3D
                    animationState={pipkinState}
                    focusPreset={focusPreset}
                    isSpeaking={isSpeaking}
                    position={[1.56, 0, 0.24]}
                    rotationY={-0.36}
                    onInteract={handlePipkinInteract}
                  />

                  <PottedPlant
                    position={[-2.62, 0, 1.38]}
                    scale={1.32}
                    style="broadleaf"
                    potColor="#8F4C39"
                    rotationY={0.4}
                  />
                  <PottedPlant
                    position={[-3.06, 1.28, -0.35]}
                    scale={0.68}
                    style="fern"
                    potColor="#CFA986"
                    rotationY={0.9}
                  />
                  <PottedPlant
                    position={[2.56, 0, -1.96]}
                    scale={1.22}
                    style="fern"
                    potColor="#6D2239"
                    rotationY={-0.6}
                  />
                  <PottedPlant
                    position={[1.45, 2.83, -2.18]}
                    scale={0.55}
                    style="succulent"
                    potColor="#996144"
                  />

                  <CameraRig
                    resetSignal={resetSignal}
                    focusPreset={focusPreset}
                    focusNonce={focusNonce}
                    introActive={introActive}
                    snapImmediate={snapImmediate}
                  />
                </Suspense>
              </Canvas>
            </SceneErrorBoundary>
          )}

          {/* Top HUD Bar */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-2.5 sm:p-4">
            {!introActive ? (
              <div className="pointer-events-auto inline-flex min-w-0 items-center gap-1.5 rounded-lg border border-gold/30 bg-[#1a110e]/90 px-3 py-1.5 text-[11px] font-medium text-brown shadow-md backdrop-blur-md sm:gap-2 sm:px-3.5 sm:text-xs">
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0 text-gold"
                  aria-hidden="true"
                />
                <span className="truncate">{objectiveText}</span>
              </div>
            ) : (
              <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-[#140d0a]/88 px-3 py-1.5 text-[11px] font-medium tracking-wide text-brown/90 shadow-md backdrop-blur-md sm:text-xs">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
                <span>{introCaption}</span>
              </div>
            )}

            <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-pressed={muted}
                aria-label={muted ? "Unmute sound effects" : "Mute sound effects"}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-lg border border-gold/30 bg-[#1a110e]/90 px-2.5 py-1 text-xs font-medium text-brown shadow-md backdrop-blur-md transition-all hover:border-gold/60 hover:bg-[#2b1e18] active:scale-95 sm:px-3 sm:py-1.5"
              >
                {muted ? (
                  <VolumeX
                    className="h-3.5 w-3.5 text-brown-muted"
                    aria-hidden="true"
                  />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {muted ? "Sound Off" : "Sound On"}
                </span>
              </button>

              {introActive ? (
                <button
                  type="button"
                  onClick={finishIntroImmediate}
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-lg border border-gold/55 bg-[#2a1c17]/95 px-3 py-1 text-xs font-semibold text-gold shadow-md backdrop-blur-md transition-all hover:bg-[#3a2720] active:scale-95 sm:px-3.5 sm:py-1.5"
                >
                  <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Skip Intro</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleResetCamera}
                  className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-lg border border-gold/30 bg-[#1a110e]/90 px-2.5 py-1 text-xs font-medium text-brown shadow-md backdrop-blur-md transition-all hover:border-gold/60 hover:bg-[#2b1e18] active:scale-95 sm:px-3.5 sm:py-1.5"
                >
                  <RotateCcw
                    className="h-3.5 w-3.5 text-gold"
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">Reset View</span>
                  <span className="sm:hidden">Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* Clue Discovery Toast */}
          {clueBanner && !introActive && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              role="status"
              className="pointer-events-none absolute top-14 left-1/2 z-10 -translate-x-1/2 rounded-lg border border-gold/60 bg-[#1a110e]/95 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold shadow-lg backdrop-blur-md whitespace-nowrap"
            >
              {clueBanner}
            </motion.div>
          )}

          {/* First-Time Visitor Quick Guide or Bell/Lamp Status */}
          {!introActive && !selectedParcel && (showTip || bellCount > 0 || !lampOn) && (
            <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-2 sm:bottom-4 sm:left-4">
              {showTip && (
                <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-gold/25 bg-[#1a110e]/90 px-3 py-1.5 text-[11px] font-medium text-brown/90 shadow-md backdrop-blur-md">
                  <span>
                    Inspect the lit markers on the desk, banker&apos;s lamp, and
                    round window—or tap the shelves and brass bell.
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTip(false)}
                    aria-label="Dismiss hint"
                    className="cursor-pointer rounded p-0.5 text-brown-muted hover:text-gold"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              )}
              {bellCount > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-gold/25 bg-[#1a110e]/90 px-3 py-1.5 text-xs font-medium text-brown shadow-md backdrop-blur-md">
                  <Bell className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>Bell rung ({bellCount})</span>
                </div>
              )}
              {!lampOn && (
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-gold/25 bg-[#1a110e]/90 px-3 py-1.5 text-xs font-medium text-brown-muted shadow-md backdrop-blur-md">
                  <LampDesk
                    className="h-3.5 w-3.5 text-gold"
                    aria-hidden="true"
                  />
                  <span>
                    {discoveredClues.includes("postcard")
                      ? "Banker's lamp dimmed"
                      : "Lamp dimmed — switch on for cipher"}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Desktop Floating Inspection Card */}
          {!introActive && selectedParcel && (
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
      {!introActive && selectedParcel && (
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

      {/* Mystery Controls Fade In Cleanly After Opening Sequence */}
      <div
        className={`space-y-4 transition-opacity duration-700 ${
          introActive
            ? "pointer-events-none opacity-25 select-none"
            : "opacity-100"
        }`}
      >
        <PipkinDialogue
          state={pipkinState}
          customLine={customDialogue}
          generatedParcel={generatedParcel}
          activePrompt={activePrompt}
          onChooseOption={handleChooseDialogueOption}
          onSelectState={handleManualPipkinState}
        />

        <CaseNotebook
          parcel={generatedParcel}
          clues={clues}
          discoveredClues={discoveredClues}
          sortingOptions={sortingChallenge.options}
          sortingPrompt={sortingChallenge.prompt}
          revealedContents={sortingChallenge.revealedContents}
          wrongChoiceMessage={wrongChoiceMessage}
          caseSolved={caseSolved}
          onFocusHotspot={(preset) => focusCamera(preset)}
          onRevisitClue={handleRevisitClue}
          onSelectSortingOption={handleSelectSortingOption}
          onOpenDialoguePrompt={handleOpenDialoguePrompt}
          onRestartCase={handleRestartCase}
          onRecoverNavigate={handleRecoveryNavigate}
        />
      </div>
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
          ? "rounded-xl border border-gold/35 bg-[#1b120f]/95 p-4 shadow-xl"
          : "absolute bottom-3 left-3 z-10 max-h-[82%] w-[360px] max-w-[calc(100%-1.5rem)] overflow-y-auto rounded-xl border border-gold/35 bg-[#1b120f]/94 p-4 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.82)] backdrop-blur-md"
      }
    >
      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold tracking-[0.14em] text-gold uppercase">
            {parcel.catalogCode} ·{" "}
            {generated ? parcel.objectType : parcel.cubbyLabel} ·{" "}
            {parcel.weightLabel}
          </p>
          <h3 className="font-display text-base font-semibold leading-snug text-brown sm:text-lg">
            {parcel.title}
          </h3>
          {generated && (
            <p className="mt-0.5 text-xs text-brown-muted">
              Unresolved Path:{" "}
              <code className="rounded border border-gold/20 bg-cream px-1.5 py-0.5 font-mono text-[11px] text-gold">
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
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-gold/25 bg-cream text-brown transition-all hover:border-gold/60 hover:bg-berry hover:text-brown active:scale-95"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {generated ? (
        <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-brown-muted sm:text-[13px]">
          <p className="rounded-lg border border-berry/45 bg-berry/15 px-3 py-1.5 text-[11px] font-semibold text-brown">
            TAG: &ldquo;{IMPOSSIBLE_PARCEL_LABEL}&rdquo;
          </p>
          <p>{parcel.backstory}</p>
          <p className="rounded-lg border border-gold/20 bg-cream/70 px-3 py-2 text-xs text-brown">
            <span className="font-semibold text-gold">
              Case Progress ({cluesFoundCount}/3 Exhibits):{" "}
            </span>
            {cluesFoundCount < 3
              ? "Examine the desk slip, banker's lamp, and window sill to unlock final filing."
              : "All three exhibits logged. Complete final filing in Dossier #404 below."}
          </p>

          <div
            className={`rounded-lg border p-3 ${
              parcel.recovery.hasMatch
                ? "border-sage/45 bg-sage-soft/55"
                : "border-gold/25 bg-gold-soft/20"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-semibold text-brown">
              <Compass className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>Verified Destinations</span>
            </div>

            {parcel.recovery.hasMatch && topSuggestion ? (
              <div className="mt-2 space-y-2">
                {parcel.recovery.suggestions.map((suggestion) => (
                  <div
                    key={suggestion.path}
                    className="rounded-lg border border-gold/20 bg-cream/90 px-2.5 py-2 text-xs text-brown"
                  >
                    <div className="flex items-center justify-between gap-2 font-medium">
                      <span>{suggestion.label}</span>
                      <code className="font-mono text-[11px] text-gold">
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
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-berry px-3.5 py-1.5 text-xs font-medium text-brown shadow-xs transition-all hover:bg-berry-hover active:scale-95"
                  >
                    <span>Open Verified Route</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/"
                    onClick={onRecoverNavigate}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-gold/25 bg-cream px-3.5 py-1.5 text-xs font-medium text-brown transition-all hover:border-gold/50 hover:bg-parchment active:scale-95"
                  >
                    <Home className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    <span>Front Desk</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-2 space-y-2">
                <p className="text-xs text-brown-muted">
                  {parcel.recovery.fallbackMessage}
                </p>
                <Link
                  href={parcel.recovery.homeRoute.path}
                  onClick={onRecoverNavigate}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-berry px-3.5 py-1.5 text-xs font-medium text-brown shadow-xs transition-all hover:bg-berry-hover active:scale-95"
                >
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Return to Front Desk</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-2 space-y-2 text-sm leading-relaxed text-brown-muted">
          <p>{parcel.clue}</p>
          {shelfHumor && (
            <p className="rounded-lg border border-gold/30 bg-gold-soft/25 px-3 py-1.5 text-xs font-medium text-brown">
              Note: {shelfHumor.surpriseTag}
            </p>
          )}
        </div>
      )}

      {!inline && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-gold/20 pt-2.5 text-xs text-brown-muted">
          <span>
            {generated
              ? "Inspect exhibits to close Case #404"
              : "Shelf exhibit · Select another to compare"}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded px-2 py-0.5 font-medium text-gold transition-colors hover:bg-cream hover:underline active:scale-95"
          >
            Put Back
          </button>
        </div>
      )}
    </motion.aside>
  );
}
