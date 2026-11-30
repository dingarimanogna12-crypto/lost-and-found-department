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
  X,
} from "lucide-react";
import { LOST_PARCELS } from "@/data/parcels";
import { generateSmartParcel } from "@/lib/smartParcelGenerator";
import {
  type InspectableParcel,
  isGeneratedParcel,
  type PipkinAnimationState,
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
import { PipkinDialogue } from "@/components/ui/PipkinDialogue";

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
      className="flex min-h-[300px] w-full flex-col items-center justify-center rounded-3xl border-2 border-brown/15 bg-gradient-to-b from-gold-soft/45 via-parchment to-cream p-6 text-center shadow-[0_24px_60px_-28px_rgba(92,64,51,0.3)] sm:min-h-[360px] sm:p-8"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-brown/15 bg-cream text-berry">
        <Package className="h-6 w-6" aria-hidden="true" />
      </div>
      <h2 className="font-display text-2xl font-semibold text-brown">
        3D View Unavailable
      </h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-brown-muted">
        {reason} You can still inspect the parcel recovered for your URL or
        return to the Main Hall below.
      </p>
    </div>
  );
}

interface LostFoundSceneProps {
  missingPathname?: string | null;
}

/**
 * Interactive 3D Lost & Found Department office scene with Pipkin and the
 * URL-aware generated parcel.
 */
export function LostFoundScene({ missingPathname }: LostFoundSceneProps) {
  const [webglSupported] = useState<boolean>(() => checkWebGLAvailability());
  const [sceneReady, setSceneReady] = useState(false);
  const [selectedParcel, setSelectedParcel] =
    useState<InspectableParcel | null>(null);
  const [lampOn, setLampOn] = useState(true);
  const [bellRings, setBellRings] = useState(0);
  const [resetSignal, setResetSignal] = useState(0);
  const [pipkinState, setPipkinState] =
    useState<PipkinAnimationState>("welcome");
  const [customDialogue, setCustomDialogue] = useState<string | null>(null);

  const generatedParcel = useMemo(
    () => generateSmartParcel(missingPathname),
    [missingPathname],
  );

  const stateTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const secondaryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  // Arrival sequence: Welcome -> Excited when spotting the URL parcel -> Idle
  useEffect(() => {
    clearStateTimers();
    stateTimerRef.current = setTimeout(() => {
      setCustomDialogue(generatedParcel.pipkinSpotMessage);
      setPipkinState("excited");

      secondaryTimerRef.current = setTimeout(() => {
        setCustomDialogue(null);
        setPipkinState("idle");
      }, 2800);
    }, 2400);

    return () => {
      clearStateTimers();
    };
  }, [clearStateTimers, generatedParcel]);

  const handlePutParcelBack = useCallback(() => {
    clearStateTimers();
    setSelectedParcel(null);
    setCustomDialogue(null);
    setPipkinState("idle");
  }, [clearStateTimers]);

  function handleSelectParcel(parcel: InspectableParcel) {
    clearStateTimers();
    if (selectedParcel?.id === parcel.id) {
      handlePutParcelBack();
      return;
    }

    setSelectedParcel(parcel);

    if (isGeneratedParcel(parcel)) {
      setCustomDialogue(parcel.pipkinSpotMessage);
      setPipkinState("excited");

      stateTimerRef.current = setTimeout(() => {
        setCustomDialogue(
          parcel.recovery.hasMatch
            ? parcel.pipkinRecoveryMessage
            : parcel.pipkinInspectMessage,
        );
        setPipkinState("thinking");
      }, 1450);
    } else {
      setCustomDialogue(`Look what we found — ${parcel.title}!`);
      setPipkinState("excited");

      stateTimerRef.current = setTimeout(() => {
        setCustomDialogue(null);
        setPipkinState("thinking");
      }, 1750);
    }
  }

  function handleRingBell() {
    clearStateTimers();
    setBellRings((count) => count + 1);
    setCustomDialogue("Oh! Hello there, little wanderer!");
    setPipkinState("welcome");

    stateTimerRef.current = setTimeout(() => {
      setCustomDialogue(null);
      setPipkinState(selectedParcel ? "thinking" : "idle");
    }, 2800);
  }

  function handleToggleLamp() {
    clearStateTimers();
    const nextLamp = !lampOn;
    setLampOn(nextLamp);

    if (!nextLamp) {
      setCustomDialogue("Huh? Did someone dim the desk lamp?");
      setPipkinState("confused");
    } else {
      setCustomDialogue("Yay! Another lost thing found!");
      setPipkinState("success");
    }

    stateTimerRef.current = setTimeout(() => {
      setCustomDialogue(null);
      setPipkinState(selectedParcel ? "thinking" : "idle");
    }, 2600);
  }

  function handlePipkinInteract() {
    clearStateTimers();
    const nextState: PipkinAnimationState =
      pipkinState === "welcome" ? "success" : "welcome";
    setCustomDialogue(null);
    setPipkinState(nextState);

    stateTimerRef.current = setTimeout(() => {
      setCustomDialogue(null);
      setPipkinState(selectedParcel ? "thinking" : "idle");
    }, 2800);
  }

  function handleManualPipkinState(nextState: PipkinAnimationState) {
    clearStateTimers();
    setCustomDialogue(null);
    setPipkinState(nextState);
  }

  function handleRecoveryNavigate() {
    clearStateTimers();
    setCustomDialogue(generatedParcel.pipkinRecoveryMessage);
    setPipkinState("success");
  }

  function handleResetCamera() {
    setResetSignal((count) => count + 1);
  }

  if (webglSupported === false) {
    return (
      <div className="space-y-3.5 sm:space-y-4">
        <WebGLFallback reason="Your browser or device does not currently have WebGL enabled for the interactive 3D office." />
        <ParcelInspectionCard
          parcel={generatedParcel}
          onClose={handlePutParcelBack}
          onRecoverNavigate={handleRecoveryNavigate}
          inline
        />
        <PipkinDialogue
          state={pipkinState}
          customLine={customDialogue}
          generatedParcel={generatedParcel}
          onSelectState={handleManualPipkinState}
        />
      </div>
    );
  }

  return (
    <div className="space-y-3.5 sm:space-y-4">
      <section
        aria-label="Interactive 3D Lost and Found Office"
        className="relative h-[340px] w-full overflow-hidden rounded-3xl border-2 border-brown/15 bg-parchment shadow-[0_24px_56px_-26px_rgba(92,64,51,0.34)] sm:h-[500px] lg:h-[560px]"
      >
        {/* Loading Overlay Until WebGL Canvas Initializes */}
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

        {/* Interactive 3D Canvas */}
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
                <RoundWindow />
                <ParcelShelves
                  parcels={LOST_PARCELS}
                  selectedParcelId={selectedParcel?.id ?? null}
                  onSelectParcel={handleSelectParcel}
                />
                <ReceptionCounter
                  lampOn={lampOn}
                  onToggleLamp={handleToggleLamp}
                  onRingBell={handleRingBell}
                />

                {/* Arrival Cushion & URL-Aware Featured Generated Parcel */}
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
                  onSelect={handleSelectParcel}
                />

                {/* Pipkin — Original Miniature Postal Clerk */}
                <Pipkin3D
                  animationState={pipkinState}
                  position={[1.74, 0, 0.16]}
                  rotationY={-0.34}
                  onInteract={handlePipkinInteract}
                />

                {/* Potted Plants Around the Cozy Office */}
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

                <CameraRig resetSignal={resetSignal} />
              </Suspense>
            </Canvas>
          </SceneErrorBoundary>
        )}

        {/* Top HUD Bar: Responsive Hint & Reset Camera Control */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 p-2.5 sm:p-4">
          <div className="pointer-events-auto inline-flex min-w-0 items-center gap-1.5 rounded-full border border-brown/15 bg-cream/92 px-2.5 py-1 text-[11px] font-medium text-brown shadow-xs backdrop-blur-sm sm:gap-2 sm:px-3 sm:py-1.5 sm:text-xs">
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-berry"
              aria-hidden="true"
            />
            <span className="truncate sm:hidden">
              Tap parcels, Pipkin, bell or lamp
            </span>
            <span className="hidden truncate sm:inline">
              Drag to orbit · Scroll to zoom · Click the counter parcel for{" "}
              <strong className="font-semibold text-berry">
                {generatedParcel.originalPath}
              </strong>
              , shelves, Pipkin, bell, or lamp
            </span>
          </div>

          <button
            type="button"
            onClick={handleResetCamera}
            className="pointer-events-auto inline-flex min-h-[32px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-brown/20 bg-cream/95 px-3 py-1 text-xs font-medium text-brown shadow-xs backdrop-blur-sm transition-all hover:border-berry/40 hover:bg-parchment active:scale-95 sm:px-3.5 sm:py-1.5"
          >
            <RotateCcw className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
            <span>Reset Camera</span>
          </button>
        </div>

        {/* Subtle Counter Feedback Badges (Bell & Lamp State) */}
        {(bellRings > 0 || !lampOn) && !selectedParcel && (
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap gap-2 sm:bottom-4 sm:left-4">
            {bellRings > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-brown/15 bg-cream/92 px-3 py-1 text-xs font-medium text-brown shadow-xs backdrop-blur-sm">
                <Bell className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
                <span>Service bell rung ({bellRings})</span>
              </div>
            )}
            {!lampOn && (
              <div className="inline-flex items-center gap-1.5 rounded-full border border-brown/15 bg-cream/92 px-3 py-1 text-xs font-medium text-brown-muted shadow-xs backdrop-blur-sm">
                <LampDesk
                  className="h-3.5 w-3.5 text-brown"
                  aria-hidden="true"
                />
                <span>Banker&apos;s lamp dimmed</span>
              </div>
            )}
          </div>
        )}

        {/* Desktop Floating Inspection Card (compact so counter parcel, shelves & Pipkin stay visible) */}
        {selectedParcel && (
          <div className="hidden sm:block">
            <ParcelInspectionCard
              parcel={selectedParcel}
              onClose={handlePutParcelBack}
              onRecoverNavigate={handleRecoveryNavigate}
            />
          </div>
        )}
      </section>

      {/* Mobile Inline Inspection Card (prevents covering the 3D scene on small viewports) */}
      {selectedParcel && (
        <div className="sm:hidden">
          <ParcelInspectionCard
            parcel={selectedParcel}
            onClose={handlePutParcelBack}
            onRecoverNavigate={handleRecoveryNavigate}
            mobileInline
          />
        </div>
      )}

      <PipkinDialogue
        state={pipkinState}
        customLine={customDialogue}
        generatedParcel={generatedParcel}
        onSelectState={handleManualPipkinState}
      />
    </div>
  );
}

interface ParcelInspectionCardProps {
  parcel: InspectableParcel;
  onClose: () => void;
  onRecoverNavigate: () => void;
  inline?: boolean;
  mobileInline?: boolean;
}

function ParcelInspectionCard({
  parcel,
  onClose,
  onRecoverNavigate,
  inline = false,
  mobileInline = false,
}: ParcelInspectionCardProps) {
  const generated = isGeneratedParcel(parcel);
  const topSuggestion = generated ? parcel.recovery.suggestions[0] : undefined;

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
          <p>{parcel.backstory}</p>
          <p className="rounded-xl border border-brown/10 bg-parchment/75 px-3 py-2 text-xs text-brown">
            <span className="font-semibold text-berry">Clue: </span>
            {parcel.clue}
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
        <p className="mt-1.5 text-sm leading-relaxed text-brown-muted">
          {parcel.clue}
        </p>
      )}

      {!inline && (
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-brown/10 pt-2 text-xs text-brown-muted">
          <span>
            {generated
              ? "Click any shelf parcel to compare"
              : "Cataloged on shelf · Click another parcel to compare"}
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
