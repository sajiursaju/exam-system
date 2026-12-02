
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import ClassroomWhiteboard from "@/components/ClassroomWhiteboard";

interface JitsiRoomProps {
  roomName: string;
  displayName: string;
  onClose?: () => void;
  isTeacher?: boolean;
}

interface ParticipantInfo {
  participantId: string;
  displayName?: string;
  formattedDisplayName?: string;
}

interface JitsiMessage {
  from?: string;
  nick?: string;
  message?: string;
  privateMessage?: boolean;
  timestamp?: number;
}

interface JitsiAPI {
  addEventListener: (event: string, callback: (data?: any) => void) => void;
  removeEventListener?: (
    event: string,
    callback: (data?: any) => void
  ) => void;
  executeCommand: (command: string, ...args: any[]) => void;
  getParticipantsInfo: () => ParticipantInfo[];
  dispose: () => void;
}

interface JitsiConstructorOptions {
  roomName: string;
  parentNode: HTMLElement;
  jwt: string;
  userInfo: {
    displayName: string;
  };
  configOverwrite?: Record<string, any>;
  interfaceConfigOverwrite?: Record<string, any>;
}

declare global {
  interface Window {
    JitsiMeetExternalAPI?: new (
      domain: string,
      options: JitsiConstructorOptions
    ) => JitsiAPI;
  }
}

interface TokenResponse {
  token: string;
  domain: string;
  appId: string;
  roomName: string;
  expiresAt: number;
  moderator: boolean;
}

interface ChatMessage {
  id: string;
  sender: string;
  message: string;
  time: string;
  own: boolean;
}

const JAAS_APP_ID =
  "vpaas-magic-cookie-d3639d173be44d5f90560d105ba2755c";

const JAAS_SCRIPT_URL =
  `https://8x8.vc/${JAAS_APP_ID}/external_api.js`;

let jitsiScriptPromise: Promise<void> | null = null;

function loadJitsiScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Jitsi requires a browser."));
  }

  if (window.JitsiMeetExternalAPI) {
    return Promise.resolve();
  }

  if (jitsiScriptPromise) {
    return jitsiScriptPromise;
  }

  jitsiScriptPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${JAAS_SCRIPT_URL}"]`
    );

    const script = existingScript || document.createElement("script");

    const handleLoad = () => {
      if (window.JitsiMeetExternalAPI) {
        resolve();
      } else {
        jitsiScriptPromise = null;
        reject(new Error("JaaS loaded, but its API was not available."));
      }
    };

    const handleError = () => {
      jitsiScriptPromise = null;
      reject(new Error("Could not load the JaaS video service."));
    };

    script.addEventListener("load", handleLoad, { once: true });
    script.addEventListener("error", handleError, { once: true });

    if (!existingScript) {
      script.src = JAAS_SCRIPT_URL;
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return jitsiScriptPromise;
}

function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!configuredUrl) {
    throw new Error(
      "NEXT_PUBLIC_API_URL is missing from your frontend environment."
    );
  }

  return configuredUrl.replace(/\/+$/, "");
}

function formatTime(timestamp?: number): string {
  return new Date(timestamp || Date.now()).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function JitsiRoom({
  roomName,
  displayName,
  onClose,
  isTeacher = false,
}: JitsiRoomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<JitsiAPI | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);

  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(true);
  const [error, setError] = useState("");
  const [activeView, setActiveView] = useState<"video" | "board">("video");
  const [activePanel, setActivePanel] = useState<
    "participants" | "chat" | null
  >("participants");

  const [moderator, setModerator] = useState(false);
  const [participants, setParticipants] = useState<ParticipantInfo[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");

  const [micMuted, setMicMuted] = useState(false);
  const [cameraMuted, setCameraMuted] = useState(false);
  const [sharingScreen, setSharingScreen] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refreshParticipants = useCallback(() => {
    try {
      const current = apiRef.current?.getParticipantsInfo() || [];
      setParticipants(current);
    } catch {
      // Participant information may not be available during connection.
    }
  }, []);

  const leaveClass = useCallback(() => {
    if (elapsedRef.current) {
      clearInterval(elapsedRef.current);
      elapsedRef.current = null;
    }

    if (apiRef.current) {
      try {
        apiRef.current.executeCommand("hangup");
      } catch {
        // The conference may already have ended.
      }

      try {
        apiRef.current.dispose();
      } catch {
        // Ignore disposal errors while leaving.
      }

      apiRef.current = null;
    }

    setConnected(false);
    setConnecting(false);

    onClose?.();
  }, [onClose]);

  useEffect(() => {
    mountedRef.current = true;
    let cancelled = false;
    let api: JitsiAPI | null = null;

    const initialize = async () => {
      try {
        setConnecting(true);
        setError("");

        if (!roomName?.trim()) {
          throw new Error("The classroom room name is missing.");
        }

        // Obtain a fresh JWT from the authenticated backend.
        const apiBase = getApiBaseUrl();

        const tokenResponse = await fetch(
          `${apiBase}/live-class/${encodeURIComponent(roomName)}/token`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
          }
        );

        const tokenData = await tokenResponse.json();

        if (!tokenResponse.ok) {
          throw new Error(
            tokenData?.message || "Could not authorize entry to this classroom."
          );
        }

        const credentials = tokenData as TokenResponse;

        if (!credentials.token || !credentials.roomName) {
          throw new Error("The server returned incomplete JaaS credentials.");
        }

        if (cancelled) return;

        await loadJitsiScript();

        if (cancelled) return;

        if (!containerRef.current || !window.JitsiMeetExternalAPI) {
          throw new Error("The video classroom could not be initialized.");
        }

        api = new window.JitsiMeetExternalAPI(
          credentials.domain || "8x8.vc",
          {
            roomName: credentials.roomName,
            jwt: credentials.token,
            parentNode: containerRef.current,
            userInfo: {
              displayName: displayName || "Classroom User",
            },
            configOverwrite: {
              prejoinPageEnabled: false,
              disableDeepLinking: true,
              startWithAudioMuted: false,
              startWithVideoMuted: false,
              enableWelcomePage: false,
              enableClosePage: false,
              disableInviteFunctions: true,
              toolbarButtons: [
                "microphone",
                "camera",
                "desktop",
                "chat",
                "raisehand",
                "participants-pane",
                "tileview",
                "fullscreen",
                "hangup",
                "settings",
              ],
              disableReactions: false,
              subject: "Mr Exam Mentor Mainul - Live Classroom",
            },
            interfaceConfigOverwrite: {
              APP_NAME: "Mr Exam Mentor Mainul",
              SHOW_JITSI_WATERMARK: false,
              SHOW_WATERMARK_FOR_GUESTS: false,
              SHOW_BRAND_WATERMARK: false,
              SHOW_POWERED_BY: false,
              DEFAULT_BACKGROUND: "#0f172a",
              TOOLBAR_ALWAYS_VISIBLE: true,
              MOBILE_APP_PROMO: false,
              HIDE_INVITE_MORE_HEADER: true,
            },
          }
        );

        apiRef.current = api;

        api.addEventListener("videoConferenceJoined", () => {
          if (cancelled) return;

          setConnected(true);
          setConnecting(false);
          setError("");

          try {
            setParticipants(api?.getParticipantsInfo() || []);
          } catch {
            setParticipants([]);
          }

          if (!elapsedRef.current) {
            elapsedRef.current = setInterval(() => {
              setElapsedSeconds((seconds) => seconds + 1);
            }, 1000);
          }
        });

        api.addEventListener("videoConferenceLeft", () => {
          if (elapsedRef.current) {
            clearInterval(elapsedRef.current);
            elapsedRef.current = null;
          }

          setConnected(false);
          setConnecting(false);
        });

        api.addEventListener("participantJoined", () => {
          refreshParticipants();
        });

        api.addEventListener("participantLeft", () => {
          refreshParticipants();
        });

        api.addEventListener("audioMuteStatusChanged", (event) => {
          if (typeof event?.muted === "boolean") {
            setMicMuted(event.muted);
          }
        });

        api.addEventListener("videoMuteStatusChanged", (event) => {
          if (typeof event?.muted === "boolean") {
            setCameraMuted(event.muted);
          }
        });

        api.addEventListener("screenSharingStatusChanged", (event) => {
          setSharingScreen(Boolean(event?.on));
        });

        api.addEventListener("raiseHandUpdated", (event) => {
          if (event?.id) {
            refreshParticipants();
          }
        });

        api.addEventListener("incomingMessage", (event: JitsiMessage) => {
          const message = event?.message?.trim();

          if (!message) return;

          setMessages((current) => [
            ...current,
            {
              id: `${Date.now()}-${Math.random()}`,
              sender: event.nick || "Participant",
              message,
              time: formatTime(event.timestamp),
              own: false,
            },
          ]);
        });

        // The backend determines moderator status from the authenticated role.
        setModerator(Boolean(credentials.moderator));
      } catch (err) {
        if (!cancelled) {
          setConnecting(false);
          setError(
            err instanceof Error
              ? err.message
              : "An unexpected classroom connection error occurred."
          );
        }
      }
    };

    initialize();

    return () => {
      cancelled = true;
      mountedRef.current = false;

      if (elapsedRef.current) {
        clearInterval(elapsedRef.current);
        elapsedRef.current = null;
      }

      if (api) {
        try {
          api.dispose();
        } catch {
          // Ignore cleanup errors.
        }
      }

      if (apiRef.current === api) {
        apiRef.current = null;
      }
    };
  }, [roomName, displayName, refreshParticipants]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const execute = useCallback((command: string) => {
    if (!apiRef.current) return;

    try {
      apiRef.current.executeCommand(command);
    } catch (err) {
      console.error(`Jitsi command failed: ${command}`, err);
    }
  }, []);

  const sendMessage = useCallback(() => {
    const message = chatInput.trim();

    if (!message || !apiRef.current) return;

    try {
      apiRef.current.executeCommand("sendChatMessage", message);

      setMessages((current) => [
        ...current,
        {
          id: `${Date.now()}-${Math.random()}`,
          sender: displayName || "You",
          message,
          time: formatTime(),
          own: true,
        },
      ]);

      setChatInput("");
    } catch {
      setError("Unable to send the chat message.");
    }
  }, [chatInput, displayName]);

  const toggleMic = () => {
    execute("toggleAudio");
    setMicMuted((value) => !value);
  };

  const toggleCamera = () => {
    execute("toggleVideo");
    setCameraMuted((value) => !value);
  };

  const toggleScreen = () => {
    execute("toggleShareScreen");
  };

  const toggleHand = () => {
    execute("toggleRaiseHand");
    setHandRaised((value) => !value);
  };

  const formattedDuration = [
    Math.floor(elapsedSeconds / 3600).toString().padStart(2, "0"),
    Math.floor((elapsedSeconds % 3600) / 60).toString().padStart(2, "0"),
    (elapsedSeconds % 60).toString().padStart(2, "0"),
  ].join(":");

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-slate-950 text-white">
      {/* Header */}
      <header className="flex min-h-[64px] items-center justify-between gap-3 border-b border-white/10 bg-slate-900 px-4 py-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500 font-bold text-slate-950">
              M
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold sm:text-base">
                Mr Exam Mentor Mainul
              </h2>
              <p className="text-xs text-slate-400">
                {roomName}
              </p>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {connected && (
            <span className="hidden items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-400 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Live · {formattedDuration}
            </span>
          )}

          {moderator && (
            <span className="rounded-full bg-amber-400/10 px-2.5 py-1.5 text-xs font-semibold text-amber-300">
              Moderator
            </span>
          )}

          <button
            onClick={leaveClass}
            className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold hover:bg-red-700 sm:text-sm"
          >
            Leave class
          </button>
        </div>
      </header>

      {/* Main area */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <main className="relative flex min-w-0 flex-1 flex-col">
          {/* View tabs */}
          <div className="flex items-center gap-2 border-b border-white/10 bg-slate-900/70 px-3 py-2">
            <button
              onClick={() => setActiveView("video")}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                activeView === "video"
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Video Classroom
            </button>

            <button
              onClick={() => setActiveView("board")}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                activeView === "board"
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              Smart Board
            </button>
          </div>

          {/* Jitsi remains mounted when the board is selected */}
          <div
            className={`relative min-h-0 flex-1 ${
              activeView === "video" ? "block" : "hidden"
            }`}
          >
            <div
              ref={containerRef}
              className="absolute inset-0 h-full w-full"
            />

            {connecting && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-cyan-400" />
                <p className="mt-5 text-base font-semibold">
                  Connecting to classroom...
                </p>
                <p className="mt-2 text-sm text-slate-400">
                  Preparing your secure JaaS meeting
                </p>
              </div>
            )}

            {error && !connected && !connecting && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950 p-6">
                <div className="max-w-md rounded-2xl border border-red-500/30 bg-slate-900 p-6 text-center">
                  <div className="text-3xl">⚠️</div>
                  <h3 className="mt-3 text-lg font-bold">
                    Unable to join classroom
                  </h3>
                  <p className="mt-2 break-words text-sm text-slate-300">
                    {error}
                  </p>
                  <button
                    onClick={() => window.location.reload()}
                    className="mt-5 rounded-lg bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950"
                  >
                    Try again
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Smart Board */}
          <div
            className={`min-h-0 flex-1 overflow-auto bg-white ${
              activeView === "board" ? "block" : "hidden"
            }`}
          >
            {activeView === "board" && (
              <ClassroomWhiteboard
                api={apiRef.current}
                isTeacher={moderator || isTeacher}
              />
            )}
          </div>

          {/* Bottom controls */}
          <div className="flex flex-wrap items-center justify-center gap-2 border-t border-white/10 bg-slate-900 px-3 py-3">
            <button
              onClick={toggleMic}
              disabled={!connected}
              className={`rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-40 ${
                micMuted
                  ? "bg-red-600"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              {micMuted ? "Unmute mic" : "Mute mic"}
            </button>

            <button
              onClick={toggleCamera}
              disabled={!connected}
              className={`rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-40 ${
                cameraMuted
                  ? "bg-red-600"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              {cameraMuted ? "Start camera" : "Stop camera"}
            </button>

            <button
              onClick={toggleScreen}
              disabled={!connected}
              className={`rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-40 ${
                sharingScreen
                  ? "bg-cyan-600"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              {sharingScreen ? "Stop sharing" : "Share screen"}
            </button>

            <button
              onClick={toggleHand}
              disabled={!connected}
              className={`rounded-xl px-4 py-3 text-sm font-semibold disabled:opacity-40 ${
                handRaised
                  ? "bg-amber-500 text-slate-950"
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              {handRaised ? "Lower hand" : "Raise hand"}
            </button>

            <button
              onClick={() =>
                setActivePanel((value) =>
                  value === "participants" ? null : "participants"
                )
              }
              className="rounded-xl bg-slate-700 px-4 py-3 text-sm font-semibold hover:bg-slate-600"
            >
              Participants ({participants.length})
            </button>

            <button
              onClick={() =>
                setActivePanel((value) => (value === "chat" ? null : "chat"))
              }
              className="rounded-xl bg-slate-700 px-4 py-3 text-sm font-semibold hover:bg-slate-600"
            >
              Chat
            </button>
          </div>
        </main>

        {/* Right sidebar */}
        {activePanel && (
          <aside className="flex w-[300px] shrink-0 flex-col border-l border-white/10 bg-slate-900 max-md:absolute max-md:bottom-0 max-md:right-0 max-md:top-[64px] max-md:z-20 max-md:w-[min(88vw,340px)]">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <h3 className="font-bold">
                {activePanel === "chat" ? "Classroom Chat" : "Participants"}
              </h3>
              <button
                onClick={() => setActivePanel(null)}
                className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                aria-label="Close panel"
              >
                ✕
              </button>
            </div>

            {activePanel === "participants" ? (
              <div className="flex-1 overflow-y-auto p-3">
                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  In this classroom
                </div>

                <div className="mb-2 flex items-center gap-3 rounded-xl bg-slate-800 p-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-500 font-bold text-slate-950">
                    {(displayName || "U").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {displayName} (You)
                    </p>
                    <p className="text-xs text-slate-400">
                      {moderator ? "Moderator" : "Participant"}
                    </p>
                  </div>
                </div>

                {participants.map((participant) => (
                  <div
                    key={participant.participantId}
                    className="mb-2 flex items-center gap-3 rounded-xl p-3 hover:bg-slate-800"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-700 font-bold">
                      {(participant.displayName || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <p className="min-w-0 flex-1 truncate text-sm">
                      {participant.displayName ||
                        participant.formattedDisplayName ||
                        "Participant"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-3 overflow-y-auto p-3">
                  {messages.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-500">
                      No messages yet. Start the conversation.
                    </p>
                  )}

                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${
                        message.own ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[90%] rounded-xl px-3 py-2 ${
                          message.own
                            ? "bg-cyan-700"
                            : "bg-slate-800"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-xs font-bold text-cyan-200">
                            {message.sender}
                          </span>
                          <span className="text-[10px] text-slate-300">
                            {message.time}
                          </span>
                        </div>
                        <p className="mt-1 break-words text-sm">
                          {message.message}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    sendMessage();
                  }}
                  className="flex gap-2 border-t border-white/10 p-3"
                >
                  <input
                    value={chatInput}
                    onChange={(event) => setChatInput(event.target.value)}
                    placeholder="Write a message..."
                    className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-sm outline-none focus:border-cyan-500"
                  />
                  <button
                    type="submit"
                    disabled={!connected || !chatInput.trim()}
                    className="rounded-lg bg-cyan-500 px-3 py-2 text-sm font-bold text-slate-950 disabled:opacity-40"
                  >
                    Send
                  </button>
                </form>
              </>
            )}
          </aside>
        )}
      </div>

      <div className="border-t border-white/5 bg-slate-950 px-3 py-1.5 text-center text-[10px] text-slate-500">
        Mr Exam Mentor Mainul · Live Online Classroom
      </div>
    </div>
  );
}
