
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import type { Role, User, UserStatus } from "@/lib/types";

type ListResponse = {
  users: User[];
  total: number;
  page: number;
  pages: number;
  viewerRole: Role;
};

type PermissionKey =
  | "DASHBOARD_VIEW"
  | "EXAMS_VIEW"
  | "EXAMS_CREATE"
  | "EXAMS_EDIT"
  | "EXAMS_DELETE"
  | "QUESTIONS_MANAGE"
  | "STUDENTS_VIEW"
  | "LIVE_CLASSES_VIEW"
  | "LIVE_CLASSES_MANAGE"
  | "MATERIALS_VIEW"
  | "MATERIALS_MANAGE"
  | "NOTICES_VIEW"
  | "NOTICES_MANAGE"
  | "PAYMENTS_VIEW"
  | "PAYMENTS_MANAGE"
  | "SETTINGS_VIEW";

type PermissionGroup = {
  title: string;
  permissions: {
    key: PermissionKey;
    label: string;
    description: string;
  }[];
};

type TeacherPermissionsResponse = {
  teacher: {
    id: number;
    name: string;
    email: string;
    status: UserStatus;
  };
  permissions: PermissionKey[];
  availablePermissions: PermissionKey[];
  updatedAt: string | null;
};

type TeacherForm = {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
  designation: string;
  subject: string;
  qualification: string;
  bio: string;
};

const emptyTeacherForm: TeacherForm = {
  name: "",
  email: "",
  password: "",
  phone: "",
  address: "",
  designation: "",
  subject: "",
  qualification: "",
  bio: "",
};

const permissionGroups: PermissionGroup[] = [
  {
    title: "Dashboard",
    permissions: [
      {
        key: "DASHBOARD_VIEW",
        label: "View Dashboard",
        description: "Access the staff dashboard.",
      },
    ],
  },
  {
    title: "Exams",
    permissions: [
      {
        key: "EXAMS_VIEW",
        label: "View Exams",
        description: "View the exam list and exam details.",
      },
      {
        key: "EXAMS_CREATE",
        label: "Create Exams",
        description: "Create new exams.",
      },
      {
        key: "EXAMS_EDIT",
        label: "Edit Exams",
        description: "Edit existing exams.",
      },
      {
        key: "EXAMS_DELETE",
        label: "Delete Exams",
        description: "Delete exams.",
      },
    ],
  },
  {
    title: "Questions",
    permissions: [
      {
        key: "QUESTIONS_MANAGE",
        label: "Manage Questions",
        description: "View, add, edit and delete exam questions.",
      },
    ],
  },
  {
    title: "Students",
    permissions: [
      {
        key: "STUDENTS_VIEW",
        label: "View Students",
        description: "Access the student list.",
      },
    ],
  },
  {
    title: "Live Classes",
    permissions: [
      {
        key: "LIVE_CLASSES_VIEW",
        label: "View Live Classes",
        description: "View live classroom information.",
      },
      {
        key: "LIVE_CLASSES_MANAGE",
        label: "Manage Live Classes",
        description: "Create, edit and manage live classes.",
      },
    ],
  },
  {
    title: "Study Materials",
    permissions: [
      {
        key: "MATERIALS_VIEW",
        label: "View Materials",
        description: "View study materials.",
      },
      {
        key: "MATERIALS_MANAGE",
        label: "Manage Materials",
        description: "Upload and delete study materials.",
      },
    ],
  },
  {
    title: "Notice Board",
    permissions: [
      {
        key: "NOTICES_VIEW",
        label: "View Notices",
        description: "View the notice board.",
      },
      {
        key: "NOTICES_MANAGE",
        label: "Manage Notices",
        description: "Create, edit, publish and delete notices.",
      },
    ],
  },
  {
    title: "Payments",
    permissions: [
      {
        key: "PAYMENTS_VIEW",
        label: "View Payments",
        description: "View payment information.",
      },
      {
        key: "PAYMENTS_MANAGE",
        label: "Manage Payments",
        description: "Manage payment requests and settings.",
      },
    ],
  },
  {
    title: "Settings",
    permissions: [
      {
        key: "SETTINGS_VIEW",
        label: "View Settings",
        description: "Access permitted settings pages.",
      },
    ],
  },
];

const statusTabs: { label: string; value: "" | UserStatus }[] = [
  { label: "All", value: "" },
  { label: "Pending", value: "PENDING" },
  { label: "Active", value: "ACTIVE" },
  { label: "Deactivated", value: "DEACTIVATED" },
];

const badgeStyle: Record<UserStatus, { background: string; color: string }> = {
  PENDING: { background: "#fef3c7", color: "#b45309" },
  ACTIVE: { background: "#dcfce7", color: "#15803d" },
  DEACTIVATED: { background: "#f1f5f9", color: "#64748b" },
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  fontSize: "14px",
  border: "1px solid var(--line)",
  borderRadius: "8px",
  background: "var(--surface)",
  color: "var(--fg)",
  outline: "none",
  boxSizing: "border-box",
};

const fieldLabelStyle: React.CSSProperties = {
  display: "block",
  fontSize: "13px",
  fontWeight: 600,
  marginBottom: "6px",
};

export default function PeopleList({
  role,
}: {
  role: "STUDENT" | "TEACHER";
}) {
  const router = useRouter();

  const [data, setData] = useState<ListResponse | null>(null);
  const [status, setStatus] = useState<"" | UserStatus>("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  // Add teacher state
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  const [teacherForm, setTeacherForm] =
    useState<TeacherForm>(emptyTeacherForm);
  const [teacherSaving, setTeacherSaving] = useState(false);
  const [teacherError, setTeacherError] = useState("");
  const [teacherMessage, setTeacherMessage] = useState("");

  // Permission manager state
  const [selectedTeacher, setSelectedTeacher] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<PermissionKey[]>([]);
  const [permissionLoading, setPermissionLoading] = useState(false);
  const [permissionSaving, setPermissionSaving] = useState(false);
  const [permissionError, setPermissionError] = useState("");
  const [permissionMessage, setPermissionMessage] = useState("");

  const isAdmin = data?.viewerRole === "ADMIN";
  const title = role === "STUDENT" ? "Students" : "Teachers";

  const extraLines = (
    u: User
  ): [string | null | undefined, string | null | undefined] => {
    return role === "STUDENT"
      ? [u.institute, u.targetExam]
      : [u.subject, u.designation];
  };

  // Debounce search input
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(t);
  }, [searchInput]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        role,
        page: String(page),
      });

      if (status) params.set("status", status);
      if (search) params.set("search", search);

      setData(
        await api<ListResponse>(
          `/admin/people?${params.toString()}`
        )
      );
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        router.replace("/login");
        return;
      }

      setError(
        e instanceof ApiError
          ? e.message
          : "Could not load the list."
      );
    } finally {
      setLoading(false);
    }
  }, [role, page, status, search, router]);

  useEffect(() => {
    load();
  }, [load]);

  // Update teacher form fields
  function updateTeacherField(
    field: keyof TeacherForm,
    value: string
  ) {
    setTeacherForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function closeAddTeacher() {
    if (teacherSaving) return;

    setShowAddTeacher(false);
    setTeacherForm(emptyTeacherForm);
    setTeacherError("");
    setTeacherMessage("");
  }

  // Create teacher account
  async function createTeacher(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setTeacherSaving(true);
    setTeacherError("");
    setTeacherMessage("");

    try {
      await api("/admin/people/teachers", {
        method: "POST",
        body: {
          name: teacherForm.name.trim(),
          email: teacherForm.email.trim().toLowerCase(),
          password: teacherForm.password,
          phone: teacherForm.phone.trim(),
          address: teacherForm.address.trim(),
          designation: teacherForm.designation.trim(),
          subject: teacherForm.subject.trim(),
          qualification: teacherForm.qualification.trim(),
          bio: teacherForm.bio.trim(),
        },
      });

      setTeacherMessage("Teacher account created successfully.");

      setTeacherForm(emptyTeacherForm);
      setShowAddTeacher(false);
      setStatus("");
      setSearch("");
      setSearchInput("");
      setPage(1);

      await load();
    } catch (e) {
      setTeacherError(
        e instanceof ApiError
          ? e.message
          : "Could not create teacher account."
      );
    } finally {
      setTeacherSaving(false);
    }
  }

  // Change student or teacher status
  async function changeStatus(
    user: User,
    next: "ACTIVE" | "DEACTIVATED"
  ) {
    if (
      next === "DEACTIVATED" &&
      !window.confirm(
        `Deactivate ${user.name}? They won't be able to log in.`
      )
    ) {
      return;
    }

    setBusyId(user.id);
    setError("");

    try {
      await api(`/admin/people/${user.id}/status`, {
        method: "PATCH",
        body: { role, status: next },
      });

      await load();
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : "Could not update the user."
      );
    } finally {
      setBusyId(null);
    }
  }

  // Open permission manager and load saved permissions
  async function openPermissionManager(teacher: User) {
    setSelectedTeacher(teacher);
    setPermissions([]);
    setPermissionError("");
    setPermissionMessage("");
    setPermissionLoading(true);

    try {
      const result = await api<TeacherPermissionsResponse>(
        `/admin/people/${teacher.id}/permissions`
      );

      setPermissions(result.permissions ?? []);
    } catch (e) {
      setPermissionError(
        e instanceof ApiError
          ? e.message
          : "Could not load teacher permissions."
      );
    } finally {
      setPermissionLoading(false);
    }
  }

  function closePermissionManager() {
    if (permissionSaving) return;

    setSelectedTeacher(null);
    setPermissions([]);
    setPermissionError("");
    setPermissionMessage("");
  }

  function togglePermission(key: PermissionKey) {
    setPermissions((current) =>
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    );

    setPermissionMessage("");
  }

  function toggleGroup(group: PermissionGroup, enabled: boolean) {
    const groupKeys = group.permissions.map((item) => item.key);

    setPermissions((current) => {
      if (enabled) {
        return [...new Set([...current, ...groupKeys])];
      }

      return current.filter((key) => !groupKeys.includes(key));
    });

    setPermissionMessage("");
  }

  // Save teacher permissions
  async function savePermissions() {
    if (!selectedTeacher) return;

    setPermissionSaving(true);
    setPermissionError("");
    setPermissionMessage("");

    try {
      await api(
        `/admin/people/${selectedTeacher.id}/permissions`,
        {
          method: "PUT",
          body: {
            permissions,
          },
        }
      );

      setPermissionMessage("Permissions saved successfully.");
    } catch (e) {
      setPermissionError(
        e instanceof ApiError
          ? e.message
          : "Could not save teacher permissions."
      );
    } finally {
      setPermissionSaving(false);
    }
  }

  const selectedCount = permissions.length;
  const totalPermissions = permissionGroups.reduce(
    (total, group) => total + group.permissions.length,
    0
  );

  return (
    <div>
      {/* Page header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: 700, margin: 0 }}>
            {title}
          </h1>

          <p
            style={{
              fontSize: "13px",
              color: "var(--muted)",
              marginTop: "4px",
            }}
          >
            {data ? `${data.total} total` : "Loading…"}
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          {isAdmin && role === "TEACHER" && (
            <button
              type="button"
              onClick={() => {
                setTeacherError("");
                setTeacherMessage("");
                setShowAddTeacher(true);
              }}
              style={{
                padding: "9px 15px",
                fontSize: "13px",
                fontWeight: 600,
                border: "none",
                borderRadius: "8px",
                background: "var(--accent)",
                color: "#fff",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              + Add Teacher
            </button>
          )}

          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, email or phone…"
            style={{
              padding: "8px 14px",
              fontSize: "14px",
              border: "1px solid var(--line)",
              borderRadius: "8px",
              background: "var(--surface)",
              color: "var(--fg)",
              width: "260px",
              maxWidth: "100%",
              outline: "none",
            }}
          />
        </div>
      </div>

      {teacherMessage && (
        <div
          style={{
            marginBottom: "12px",
            padding: "10px 14px",
            background: "#dcfce7",
            color: "#166534",
            borderRadius: "8px",
            fontSize: "13px",
          }}
        >
          {teacherMessage}
        </div>
      )}

      {/* Status tabs */}
      {isAdmin && (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            marginBottom: "16px",
          }}
        >
          {statusTabs.map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              style={{
                padding: "5px 16px",
                fontSize: "13px",
                borderRadius: "20px",
                border: "1px solid var(--line)",
                background:
                  status === tab.value
                    ? "var(--accent)"
                    : "var(--surface)",
                color:
                  status === tab.value ? "#fff" : "var(--fg)",
                cursor: "pointer",
                fontWeight: status === tab.value ? 600 : 400,
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div
          style={{
            marginBottom: "12px",
            padding: "10px 14px",
            background: "#fef2f2",
            color: "#b91c1c",
            borderRadius: "8px",
            fontSize: "13px",
          }}
        >
          {error}
        </div>
      )}

      {/* People cards */}
      {loading && !data ? (
        <p style={{ color: "var(--muted)", fontSize: "14px" }}>
          Loading…
        </p>
      ) : data?.users.length === 0 ? (
        <p style={{ color: "var(--muted)", fontSize: "14px" }}>
          No {title.toLowerCase()} found.
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          {data?.users.map((user) => {
            const [line1, line2] = extraLines(user);
            const st = (user.status ?? "PENDING") as UserStatus;
            const badge = badgeStyle[st];

            return (
              <div
                key={user.id}
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderRadius: "12px",
                  padding: "18px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                  }}
                >
                  {user.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        objectFit: "cover",
                        flexShrink: 0,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: "50%",
                        background: "var(--accent)",
                        color: "#fff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "16px",
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      {getInitials(user.name)}
                    </div>
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "15px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {user.name}
                    </div>

                    <div
                      style={{
                        fontSize: "12px",
                        color: "var(--muted)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {user.email}
                    </div>
                  </div>

                  <span
                    style={{
                      ...badge,
                      fontSize: "11px",
                      fontWeight: 600,
                      padding: "3px 10px",
                      borderRadius: "20px",
                      flexShrink: 0,
                    }}
                  >
                    {st}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: "13px",
                    color: "var(--muted)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "4px",
                  }}
                >
                  {user.phone && <div>📞 {user.phone}</div>}
                  {line1 && <div>🏫 {line1}</div>}

                  {line2 && (
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--fg)",
                        fontSize: "12px",
                      }}
                    >
                      🎯 {line2}
                    </div>
                  )}

                  {user.createdAt && (
                    <div>
                      📅 Joined{" "}
                      {new Date(user.createdAt).toLocaleDateString("en-GB")}
                    </div>
                  )}
                </div>

                {/* Admin actions */}
                {isAdmin && (
                  <div
                    style={{
                      marginTop: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    {role === "TEACHER" && (
                      <button
                        type="button"
                        onClick={() => openPermissionManager(user)}
                        style={{
                          width: "100%",
                          padding: "8px",
                          fontSize: "13px",
                          fontWeight: 600,
                          border: "1px solid var(--accent)",
                          borderRadius: "8px",
                          background: "var(--surface)",
                          color: "var(--accent)",
                          cursor: "pointer",
                        }}
                      >
                        ⚙ Manage Permissions
                      </button>
                    )}

                    {st === "ACTIVE" ? (
                      <button
                        type="button"
                        disabled={busyId === user.id}
                        onClick={() =>
                          changeStatus(user, "DEACTIVATED")
                        }
                        style={{
                          width: "100%",
                          padding: "7px",
                          fontSize: "13px",
                          fontWeight: 600,
                          border: "1px solid #fca5a5",
                          borderRadius: "8px",
                          background: "#fef2f2",
                          color: "#b91c1c",
                          cursor: "pointer",
                        }}
                      >
                        {busyId === user.id ? "Updating…" : "Deactivate"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === user.id}
                        onClick={() => changeStatus(user, "ACTIVE")}
                        style={{
                          width: "100%",
                          padding: "7px",
                          fontSize: "13px",
                          fontWeight: 600,
                          border: "none",
                          borderRadius: "8px",
                          background: "var(--accent)",
                          color: "#fff",
                          cursor: "pointer",
                        }}
                      >
                        {busyId === user.id
                          ? "Updating…"
                          : st === "PENDING"
                            ? "✓ Approve"
                            : "Activate"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {data && data.pages > 1 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "14px",
            color: "var(--muted)",
          }}
        >
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="btn"
            style={{ opacity: page <= 1 ? 0.4 : 1 }}
          >
            ← Previous
          </button>

          <span>
            Page {data.page} of {data.pages}
          </span>

          <button
            type="button"
            disabled={page >= data.pages}
            onClick={() => setPage(page + 1)}
            className="btn"
            style={{ opacity: page >= data.pages ? 0.4 : 1 }}
          >
            Next →
          </button>
        </div>
      )}

      {/* Add Teacher Modal */}
      {showAddTeacher && role === "TEACHER" && isAdmin && (
        <div
          onClick={closeAddTeacher}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1100,
            background: "rgba(15, 23, 42, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-teacher-title"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "650px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "var(--surface)",
              color: "var(--fg)",
              border: "1px solid var(--line)",
              borderRadius: "16px",
              padding: "22px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "12px",
                marginBottom: "18px",
              }}
            >
              <div>
                <h2
                  id="add-teacher-title"
                  style={{
                    fontSize: "20px",
                    fontWeight: 700,
                    margin: 0,
                  }}
                >
                  Add New Teacher
                </h2>
                <p
                  style={{
                    fontSize: "13px",
                    color: "var(--muted)",
                    margin: "6px 0 0",
                  }}
                >
                  Create a teacher account for your institution.
                </p>
              </div>

              <button
                type="button"
                onClick={closeAddTeacher}
                disabled={teacherSaving}
                aria-label="Close"
                style={{
                  border: "1px solid var(--line)",
                  background: "var(--surface)",
                  color: "var(--fg)",
                  borderRadius: "8px",
                  width: "34px",
                  height: "34px",
                  cursor: "pointer",
                  fontSize: "18px",
                  flexShrink: 0,
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={createTeacher}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "14px",
                }}
              >
                <div>
                  <label style={fieldLabelStyle}>Full Name *</label>
                  <input
                    required
                    minLength={2}
                    maxLength={100}
                    value={teacherForm.name}
                    onChange={(e) =>
                      updateTeacherField("name", e.target.value)
                    }
                    placeholder="Teacher's full name"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={fieldLabelStyle}>Email Address *</label>
                  <input
                    required
                    type="email"
                    maxLength={150}
                    value={teacherForm.email}
                    onChange={(e) =>
                      updateTeacherField("email", e.target.value)
                    }
                    placeholder="teacher@example.com"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={fieldLabelStyle}>Password *</label>
                  <input
                    required
                    type="password"
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    value={teacherForm.password}
                    onChange={(e) =>
                      updateTeacherField("password", e.target.value)
                    }
                    placeholder="At least 8 characters"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={fieldLabelStyle}>Phone</label>
                  <input
                    maxLength={20}
                    value={teacherForm.phone}
                    onChange={(e) =>
                      updateTeacherField("phone", e.target.value)
                    }
                    placeholder="Phone number"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={fieldLabelStyle}>Designation</label>
                  <input
                    maxLength={100}
                    value={teacherForm.designation}
                    onChange={(e) =>
                      updateTeacherField("designation", e.target.value)
                    }
                    placeholder="e.g. Senior Teacher"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={fieldLabelStyle}>Subject</label>
                  <input
                    maxLength={100}
                    value={teacherForm.subject}
                    onChange={(e) =>
                      updateTeacherField("subject", e.target.value)
                    }
                    placeholder="e.g. Mathematics"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={fieldLabelStyle}>Qualification</label>
                  <input
                    maxLength={150}
                    value={teacherForm.qualification}
                    onChange={(e) =>
                      updateTeacherField("qualification", e.target.value)
                    }
                    placeholder="e.g. BSc / MSc"
                    style={inputStyle}
                  />
                </div>

                <div>
                  <label style={fieldLabelStyle}>Address</label>
                  <input
                    value={teacherForm.address}
                    onChange={(e) =>
                      updateTeacherField("address", e.target.value)
                    }
                    placeholder="Teacher's address"
                    style={inputStyle}
                  />
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={fieldLabelStyle}>Bio</label>
                  <textarea
                    rows={3}
                    maxLength={5000}
                    value={teacherForm.bio}
                    onChange={(e) =>
                      updateTeacherField("bio", e.target.value)
                    }
                    placeholder="Short teacher biography or experience"
                    style={{
                      ...inputStyle,
                      resize: "vertical",
                      fontFamily: "inherit",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  marginTop: "14px",
                  padding: "11px 13px",
                  borderRadius: "8px",
                  background: "rgba(34, 197, 94, 0.08)",
                  fontSize: "12px",
                  color: "var(--muted)",
                }}
              >
                The new teacher account will be created as PENDING.
                Approve the teacher before they can log in. You can configure
                dashboard permissions after creating the account.
              </div>

              {teacherError && (
                <div
                  style={{
                    marginTop: "14px",
                    padding: "10px 12px",
                    background: "#fef2f2",
                    color: "#b91c1c",
                    borderRadius: "8px",
                    fontSize: "13px",
                  }}
                >
                  {teacherError}
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginTop: "20px",
                  paddingTop: "16px",
                  borderTop: "1px solid var(--line)",
                }}
              >
                <button
                  type="button"
                  disabled={teacherSaving}
                  onClick={closeAddTeacher}
                  style={{
                    padding: "9px 18px",
                    border: "1px solid var(--line)",
                    borderRadius: "8px",
                    background: "var(--surface)",
                    color: "var(--fg)",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={teacherSaving}
                  style={{
                    padding: "9px 20px",
                    border: "none",
                    borderRadius: "8px",
                    background: "var(--accent)",
                    color: "#fff",
                    fontWeight: 600,
                    cursor: teacherSaving ? "wait" : "pointer",
                    opacity: teacherSaving ? 0.6 : 1,
                  }}
                >
                  {teacherSaving ? "Creating…" : "Create Teacher"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Permission manager modal */}
      {selectedTeacher && (
        <div
          onClick={closePermissionManager}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(15, 23, 42, 0.65)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="permission-modal-title"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "680px",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "var(--surface)",
              color: "var(--fg)",
              border: "1px solid var(--line)",
              borderRadius: "16px",
              padding: "22px",
              boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: "12px",
                marginBottom: "18px",
              }}
            >
              <div>
                <h2
                  id="permission-modal-title"
                  style={{
                    fontSize: "20px",
                    fontWeight: 700,
                    margin: 0,
                  }}
                >
                  Teacher Permissions
                </h2>

                <p
                  style={{
                    fontSize: "13px",
                    color: "var(--muted)",
                    margin: "6px 0 0",
                  }}
                >
                  {selectedTeacher.name} · {selectedTeacher.email}
                </p>
              </div>

              <button
                type="button"
                onClick={closePermissionManager}
                disabled={permissionSaving}
                aria-label="Close permission manager"
                style={{
                  border: "1px solid var(--line)",
                  background: "var(--surface)",
                  color: "var(--fg)",
                  borderRadius: "8px",
                  width: "34px",
                  height: "34px",
                  cursor: "pointer",
                  fontSize: "18px",
                  flexShrink: 0,
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
                padding: "12px",
                borderRadius: "10px",
                background: "var(--background, var(--surface))",
                border: "1px solid var(--line)",
                marginBottom: "16px",
                fontSize: "13px",
              }}
            >
              <span>
                Selected permissions:{" "}
                <strong>
                  {selectedCount} / {totalPermissions}
                </strong>
              </span>

              <button
                type="button"
                disabled={permissionLoading || permissionSaving}
                onClick={() =>
                  setPermissions(
                    permissionGroups.flatMap((group) =>
                      group.permissions.map((item) => item.key)
                    )
                  )
                }
                style={{
                  border: "none",
                  background: "transparent",
                  color: "var(--accent)",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontSize: "13px",
                }}
              >
                Select All
              </button>

              <button
                type="button"
                disabled={permissionLoading || permissionSaving}
                onClick={() => setPermissions([])}
                style={{
                  border: "none",
                  background: "transparent",
                  color: "#dc2626",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontSize: "13px",
                }}
              >
                Clear All
              </button>
            </div>

            {permissionLoading ? (
              <p
                style={{
                  textAlign: "center",
                  padding: "35px 10px",
                  color: "var(--muted)",
                }}
              >
                Loading permissions…
              </p>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                {permissionGroups.map((group) => {
                  const groupKeys = group.permissions.map(
                    (item) => item.key
                  );

                  const allSelected = groupKeys.every((key) =>
                    permissions.includes(key)
                  );

                  return (
                    <section
                      key={group.title}
                      style={{
                        border: "1px solid var(--line)",
                        borderRadius: "10px",
                        padding: "14px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "10px",
                          marginBottom: "10px",
                        }}
                      >
                        <h3
                          style={{
                            margin: 0,
                            fontSize: "15px",
                            fontWeight: 700,
                          }}
                        >
                          {group.title}
                        </h3>

                        <button
                          type="button"
                          onClick={() =>
                            toggleGroup(group, !allSelected)
                          }
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "var(--accent)",
                            fontSize: "12px",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          {allSelected ? "Disable all" : "Enable all"}
                        </button>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "10px",
                        }}
                      >
                        {group.permissions.map((item) => {
                          const checked = permissions.includes(item.key);

                          return (
                            <label
                              key={item.key}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                cursor: "pointer",
                                padding: "8px",
                                borderRadius: "8px",
                                background: checked
                                  ? "rgba(34, 197, 94, 0.06)"
                                  : "transparent",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={permissionSaving}
                                onChange={() =>
                                  togglePermission(item.key)
                                }
                                style={{
                                  width: "17px",
                                  height: "17px",
                                  accentColor: "var(--accent)",
                                  flexShrink: 0,
                                  cursor: "pointer",
                                }}
                              />

                              <span style={{ flex: 1 }}>
                                <span
                                  style={{
                                    display: "block",
                                    fontSize: "13px",
                                    fontWeight: 600,
                                  }}
                                >
                                  {item.label}
                                </span>

                                <span
                                  style={{
                                    display: "block",
                                    fontSize: "12px",
                                    color: "var(--muted)",
                                    marginTop: "2px",
                                  }}
                                >
                                  {item.description}
                                </span>
                              </span>

                              <span
                                style={{
                                  fontSize: "11px",
                                  fontWeight: 600,
                                  color: checked ? "#15803d" : "var(--muted)",
                                }}
                              >
                                {checked ? "ON" : "OFF"}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {permissionError && (
              <div
                style={{
                  marginTop: "14px",
                  padding: "10px 12px",
                  background: "#fef2f2",
                  color: "#b91c1c",
                  borderRadius: "8px",
                  fontSize: "13px",
                }}
              >
                {permissionError}
              </div>
            )}

            {permissionMessage && (
              <div
                style={{
                  marginTop: "14px",
                  padding: "10px 12px",
                  background: "#dcfce7",
                  color: "#166534",
                  borderRadius: "8px",
                  fontSize: "13px",
                }}
              >
                {permissionMessage}
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "10px",
                flexWrap: "wrap",
                marginTop: "20px",
                paddingTop: "16px",
                borderTop: "1px solid var(--line)",
              }}
            >
              <button
                type="button"
                disabled={permissionSaving}
                onClick={closePermissionManager}
                style={{
                  padding: "9px 18px",
                  border: "1px solid var(--line)",
                  borderRadius: "8px",
                  background: "var(--surface)",
                  color: "var(--fg)",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Close
              </button>

              <button
                type="button"
                disabled={permissionLoading || permissionSaving}
                onClick={savePermissions}
                style={{
                  padding: "9px 20px",
                  border: "none",
                  borderRadius: "8px",
                  background: "var(--accent)",
                  color: "#fff",
                  fontWeight: 600,
                  cursor: permissionSaving ? "wait" : "pointer",
                  opacity:
                    permissionLoading || permissionSaving ? 0.6 : 1,
                }}
              >
                {permissionSaving ? "Saving…" : "Save Permissions"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
