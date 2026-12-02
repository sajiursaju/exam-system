
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

interface JitsiParticipant {
  participantId?: string;
  id?: string;
  displayName?: string;
}

interface JitsiWhiteboardAPI {
  executeCommand: (command: string, ...args: unknown[]) => void;
  addEventListener: (
    event: string,
    callback: (data: any) => void
  ) => void;
  removeEventListener?: (
    event: string,
    callback: (data: any) => void
  ) => void;
  getParticipantsInfo: () => JitsiParticipant[];
}

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  id: string;
  points: Point[];
  color: string;
  size: number;
  tool: "pen" | "eraser";
}

interface WriteRequest {
  id: string;
  name: string;
}

interface WhiteboardMessage {
  type:
    | "stroke"
    | "clear"
    | "board_state"
    | "permission_request"
    | "permission_grant"
    | "permission_revoke";
  stroke?: Stroke;
  strokes?: Stroke[];
  name?: string;
}

interface ClassroomWhiteboardProps {
  api: JitsiWhiteboardAPI | null;
  isTeacher: boolean;
}

const BOARD_WIDTH = 1200;
const BOARD_HEIGHT = 650;

const MAX_STROKES = 5000;
const MAX_POINTS_PER_STROKE = 1000;

const COLORS = [
  "#111827",
  "#ffffff",
  "#ef4444",
  "#f97316",
  "#eab308",
  "#22c55e",
  "#06b6d4",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
];

function isValidPoint(point: any): point is Point {
  return (
    point &&
    typeof point.x === "number" &&
    typeof point.y === "number" &&
    Number.isFinite(point.x) &&
    Number.isFinite(point.y) &&
    point.x >= 0 &&
    point.x <= 1 &&
    point.y >= 0 &&
    point.y <= 1
  );
}

function isValidStroke(stroke: any): stroke is Stroke {
  return (
    stroke &&
    typeof stroke.id === "string" &&
    typeof stroke.color === "string" &&
    typeof stroke.size === "number" &&
    Number.isFinite(stroke.size) &&
    stroke.size >= 1 &&
    stroke.size <= 24 &&
    (stroke.tool === "pen" || stroke.tool === "eraser") &&
    Array.isArray(stroke.points) &&
    stroke.points.length > 0 &&
    stroke.points.length <= MAX_POINTS_PER_STROKE &&
    stroke.points.every(isValidPoint)
  );
}

function parseMessage(raw: any): WhiteboardMessage | null {
  try {
    const message =
      typeof raw === "string" ? JSON.parse(raw) : raw;

    if (!message || typeof message !== "object") {
      return null;
    }

    const allowedTypes = [
      "stroke",
      "clear",
      "board_state",
      "permission_request",
      "permission_grant",
      "permission_revoke",
    ];

    if (!allowedTypes.includes(message.type)) {
      return null;
    }

    if (
      message.type === "stroke" &&
      !isValidStroke(message.stroke)
    ) {
      return null;
    }

    if (
      message.type === "board_state" &&
      (!Array.isArray(message.strokes) ||
        message.strokes.length > MAX_STROKES ||
        !message.strokes.every(isValidStroke))
    ) {
      return null;
    }

    return message as WhiteboardMessage;
  } catch {
    return null;
  }
}

export default function ClassroomWhiteboard({
  api,
  isTeacher,
}: ClassroomWhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const trustedTeacherIdRef = useRef("");

  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [color, setColor] = useState("#111827");
  const [brushSize, setBrushSize] = useState(4);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const [canWrite, setCanWrite] = useState(isTeacher);
  const [requests, setRequests] = useState<WriteRequest[]>([]);
  const [requestSent, setRequestSent] = useState(false);
  const [status, setStatus] = useState("Connecting to classroom...");

  const updateStrokes = useCallback((next: Stroke[]) => {
    const safeStrokes = next.slice(-MAX_STROKES);

    strokesRef.current = safeStrokes;
    setStrokes(safeStrokes);
  }, []);

  const sendToParticipants = useCallback(
    (message: WhiteboardMessage) => {
      if (!api) return;

      try {
        const participants = api.getParticipantsInfo();
        const payload = JSON.stringify(message);

        participants.forEach((participant) => {
          const id = participant.participantId || participant.id;

          if (!id) return;

          api.executeCommand(
            "sendEndpointTextMessage",
            id,
            payload
          );
        });
      } catch (error) {
        console.error("Whiteboard broadcast error:", error);
        setStatus("Could not synchronize with the classroom");
      }
    },
    [api]
  );

  const sendToParticipant = useCallback(
    (participantId: string, message: WhiteboardMessage) => {
      if (!api || !participantId) return;

      try {
        api.executeCommand(
          "sendEndpointTextMessage",
          participantId,
          JSON.stringify(message)
        );
      } catch (error) {
        console.error("Whiteboard private message error:", error);
      }
    },
    [api]
  );

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    context.clearRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

    strokesRef.current.forEach((stroke) => {
      if (!stroke.points.length) return;

      context.beginPath();
      context.lineCap = "round";
      context.lineJoin = "round";
      context.lineWidth = stroke.size;

      if (stroke.tool === "eraser") {
        context.globalCompositeOperation = "destination-out";
        context.strokeStyle = "#ffffff";
      } else {
        context.globalCompositeOperation = "source-over";
        context.strokeStyle = stroke.color;
      }

      const first = stroke.points[0];

      context.moveTo(
        first.x * BOARD_WIDTH,
        first.y * BOARD_HEIGHT
      );

      stroke.points.forEach((point) => {
        context.lineTo(
          point.x * BOARD_WIDTH,
          point.y * BOARD_HEIGHT
        );
      });

      if (stroke.points.length === 1) {
        context.lineTo(
          first.x * BOARD_WIDTH + 0.1,
          first.y * BOARD_HEIGHT + 0.1
        );
      }

      context.stroke();
    });

    context.globalCompositeOperation = "source-over";
  }, []);

  useEffect(() => {
    redrawCanvas();
  }, [strokes, redrawCanvas]);

  // Keep local writing permission synchronized with the role prop.
  useEffect(() => {
    setCanWrite(isTeacher);
  }, [isTeacher]);

  // Reset classroom-specific state when the Jitsi connection changes.
  useEffect(() => {
    drawingRef.current = false;
    currentStrokeRef.current = null;
    trustedTeacherIdRef.current = "";

    updateStrokes([]);
    setRequests([]);
    setRequestSent(false);
    setCanWrite(isTeacher);
    setStatus(
      api ? "Connecting to classroom..." : "Waiting for classroom connection..."
    );
  }, [api, isTeacher, updateStrokes]);

  useEffect(() => {
    if (!api) return;

    let active = true;

    try {
      const participants = api.getParticipantsInfo();

      setStatus(
        `Whiteboard ready · ${participants.length} participant(s)`
      );

      // Give existing students the current board when the teacher connects.
      if (isTeacher) {
        participants.forEach((participant) => {
          const id = participant.participantId || participant.id;

          if (!id) return;

          sendToParticipant(id, {
            type: "board_state",
            strokes: strokesRef.current,
          });
        });
      }
    } catch {
      setStatus("Whiteboard ready");
    }

    const handleMessage = (event: any) => {
      if (!active) return;

      const message = parseMessage(event?.message);
      if (!message) return;

      const senderId =
        event?.senderInfo?.participantId ||
        event?.senderInfo?.id ||
        "";

      if (senderId === "") {
        console.warn("Whiteboard message has no sender information");
      }

      if (message.type === "stroke" && message.stroke) {
        updateStrokes([
          ...strokesRef.current,
          message.stroke,
        ]);
      }

      if (message.type === "clear") {
        updateStrokes([]);
      }

      if (
        message.type === "board_state" &&
        Array.isArray(message.strokes)
      ) {
        updateStrokes(message.strokes);
      }

      if (
        message.type === "permission_request" &&
        isTeacher &&
        senderId
      ) {
        setRequests((previous) => {
          if (previous.some((item) => item.id === senderId)) {
            return previous;
          }

          return [
            ...previous,
            {
              id: senderId,
              name:
                event?.senderInfo?.displayName ||
                message.name ||
                "Student",
            },
          ];
        });
      }

      // A student only accepts permission messages from the
      // teacher participant ID previously identified in this session.
      if (
        message.type === "permission_grant" &&
        !isTeacher &&
        senderId &&
        senderId === trustedTeacherIdRef.current
      ) {
        setCanWrite(true);
        setRequestSent(false);
        setStatus("The teacher granted you writing access");
      }

      if (
        message.type === "permission_revoke" &&
        !isTeacher &&
        senderId &&
        senderId === trustedTeacherIdRef.current
      ) {
        setCanWrite(false);
        setRequestSent(false);
        setStatus("Your writing permission was revoked");
      }
    };

    const handleParticipantJoined = (event: any) => {
      if (!isTeacher || !active) return;

      const participantId =
        event?.id || event?.participantId;

      if (!participantId) return;

      // Send the current board to the newly joined participant.
      window.setTimeout(() => {
        if (!active) return;

        sendToParticipant(participantId, {
          type: "board_state",
          strokes: strokesRef.current,
        });
      }, 1200);
    };

    api.addEventListener(
      "endpointTextMessageReceived",
      handleMessage
    );

    api.addEventListener(
      "participantJoined",
      handleParticipantJoined
    );

    return () => {
      active = false;

      api.removeEventListener?.(
        "endpointTextMessageReceived",
        handleMessage
      );

      api.removeEventListener?.(
        "participantJoined",
        handleParticipantJoined
      );
    };
  }, [
    api,
    isTeacher,
    sendToParticipant,
    updateStrokes,
  ]);

  const getPoint = (
    event: React.PointerEvent<HTMLCanvasElement>
  ): Point => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return { x: 0, y: 0 };
    }

    const rect = canvas.getBoundingClientRect();

    return {
      x: Math.max(
        0,
        Math.min(1, (event.clientX - rect.left) / rect.width)
      ),
      y: Math.max(
        0,
        Math.min(1, (event.clientY - rect.top) / rect.height)
      ),
    };
  };

  const startDrawing = (
    event: React.PointerEvent<HTMLCanvasElement>
  ) => {
    if (!canWrite || !api) return;

    event.preventDefault();

    const point = getPoint(event);

    drawingRef.current = true;

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture may not be available on every device.
    }

    currentStrokeRef.current = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      points: [point],
      color,
      size: brushSize,
      tool,
    };

    updateStrokes([
      ...strokesRef.current,
      currentStrokeRef.current,
    ]);
  };

  const continueDrawing = (
    event: React.PointerEvent<HTMLCanvasElement>
  ) => {
    if (!drawingRef.current || !currentStrokeRef.current) {
      return;
    }

    event.preventDefault();

    const point = getPoint(event);

    const updatedStroke: Stroke = {
      ...currentStrokeRef.current,
      points: [
        ...currentStrokeRef.current.points,
        point,
      ].slice(-MAX_POINTS_PER_STROKE),
    };

    currentStrokeRef.current = updatedStroke;

    updateStrokes([
      ...strokesRef.current.slice(0, -1),
      updatedStroke,
    ]);
  };

  const stopDrawing = (
    event?: React.PointerEvent<HTMLCanvasElement>
  ) => {
    if (!drawingRef.current || !currentStrokeRef.current) {
      return;
    }

    drawingRef.current = false;

    const completedStroke = currentStrokeRef.current;
    currentStrokeRef.current = null;

    if (event) {
      try {
        if (
          event.currentTarget.hasPointerCapture(event.pointerId)
        ) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore unsupported pointer capture.
      }
    }

    sendToParticipants({
      type: "stroke",
      stroke: completedStroke,
    });
  };

  const undo = () => {
    if (!canWrite || !strokesRef.current.length) return;

    const next = strokesRef.current.slice(0, -1);

    updateStrokes(next);

    sendToParticipants({
      type: "board_state",
      strokes: next,
    });
  };

  const clearBoard = () => {
    if (!isTeacher) return;

    updateStrokes([]);

    sendToParticipants({
      type: "clear",
    });
  };

  const requestPermission = () => {
    if (isTeacher || canWrite || requestSent) return;

    sendToParticipants({
      type: "permission_request",
      name: "Student",
    });

    setRequestSent(true);
    setStatus("Writing permission requested");
  };

  const grantPermission = (request: WriteRequest) => {
    if (!isTeacher) return;

    sendToParticipant(request.id, {
      type: "permission_grant",
    });

    setRequests((previous) =>
      previous.filter((item) => item.id !== request.id)
    );
  };

  const revokePermission = (request: WriteRequest) => {
    if (!isTeacher) return;

    sendToParticipant(request.id, {
      type: "permission_revoke",
    });

    setRequests((previous) =>
      previous.filter((item) => item.id !== request.id)
    );
  };

  return (
    <section className="flex h-full min-h-[520px] flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 text-white">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 px-4 py-3">
        <div>
          <h2 className="text-lg font-bold">
            Interactive Smart Board
          </h2>

          <p className="text-xs text-slate-400">
            {status}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isTeacher ? (
            <span className="rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              Teacher controls
            </span>
          ) : canWrite ? (
            <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              Writing enabled
            </span>
          ) : (
            <span className="rounded-full bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
              View only
            </span>
          )}
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-2 border-b border-slate-700 bg-slate-800 px-3 py-3">
        {canWrite && (
          <>
            <button
              type="button"
              onClick={() => setTool("pen")}
              className={`rounded-lg px-3 py-2 text-sm ${
                tool === "pen"
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-700 text-white"
              }`}
            >
              Pen
            </button>

            <button
              type="button"
              onClick={() => setTool("eraser")}
              className={`rounded-lg px-3 py-2 text-sm ${
                tool === "eraser"
                  ? "bg-cyan-500 text-slate-950"
                  : "bg-slate-700 text-white"
              }`}
            >
              Eraser
            </button>

            <div className="mx-1 h-7 w-px bg-slate-600" />

            {COLORS.map((item) => (
              <button
                key={item}
                type="button"
                aria-label={`Select ${item}`}
                onClick={() => {
                  setColor(item);
                  setTool("pen");
                }}
                className={`h-7 w-7 rounded-full border-2 ${
                  color === item && tool === "pen"
                    ? "border-cyan-400 ring-2 ring-cyan-400/30"
                    : "border-slate-500"
                }`}
                style={{ backgroundColor: item }}
              />
            ))}

            <div className="mx-1 h-7 w-px bg-slate-600" />

            <label className="flex items-center gap-2 text-xs text-slate-300">
              Size

              <input
                type="range"
                min="1"
                max="24"
                value={brushSize}
                onChange={(event) =>
                  setBrushSize(Number(event.target.value))
                }
                className="w-20 accent-cyan-400"
              />
            </label>

            <button
              type="button"
              onClick={undo}
              className="rounded-lg bg-slate-700 px-3 py-2 text-sm hover:bg-slate-600"
            >
              Undo
            </button>

            {isTeacher && (
              <button
                type="button"
                onClick={clearBoard}
                className="rounded-lg bg-red-500/15 px-3 py-2 text-sm text-red-300 hover:bg-red-500/25"
              >
                Clear board
              </button>
            )}
          </>
        )}

        {!isTeacher && !canWrite && (
          <button
            type="button"
            onClick={requestPermission}
            disabled={requestSent || !api}
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {requestSent
              ? "Request sent"
              : "Request writing permission"}
          </button>
        )}
      </div>

      <div className="relative min-h-0 flex-1 bg-slate-200 p-3">
        <div className="h-full min-h-[360px] overflow-hidden rounded-lg bg-white shadow-inner">
          <canvas
            ref={canvasRef}
            width={BOARD_WIDTH}
            height={BOARD_HEIGHT}
            className={`h-full w-full touch-none ${
              canWrite ? "cursor-crosshair" : "cursor-default"
            }`}
            onPointerDown={startDrawing}
            onPointerMove={continueDrawing}
            onPointerUp={stopDrawing}
            onPointerCancel={stopDrawing}
          />
        </div>

        {!canWrite && (
          <div className="pointer-events-none absolute bottom-6 left-6 rounded-lg bg-slate-900/85 px-3 py-2 text-xs text-white">
            View only — ask the teacher for writing access
          </div>
        )}
      </div>

      {isTeacher && (
        <footer className="border-t border-slate-700 bg-slate-900 px-4 py-3">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold">
              Student writing requests
            </h3>

            <span className="rounded-full bg-cyan-500/15 px-2 py-1 text-xs text-cyan-300">
              {requests.length} pending
            </span>
          </div>

          {requests.length === 0 ? (
            <p className="text-xs text-slate-400">
              No pending requests.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-800 p-3"
                >
                  <span className="text-sm">
                    {request.name} wants to write
                  </span>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => grantPermission(request)}
                      className="rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950"
                    >
                      Allow
                    </button>

                    <button
                      type="button"
                      onClick={() => revokePermission(request)}
                      className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </footer>
      )}
    </section>
  );
}
