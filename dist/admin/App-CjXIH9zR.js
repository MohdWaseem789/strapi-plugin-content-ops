"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const jsxRuntime = require("react/jsx-runtime");
const reactRouterDom = require("react-router-dom");
const react = require("react");
const designSystem = require("@strapi/design-system");
const admin = require("@strapi/strapi/admin");
const index = require("./index-CbXz4o32.js");
const linkStyle = ({ isActive }) => ({
  padding: "8px 12px",
  borderRadius: 4,
  textDecoration: "none",
  background: isActive ? "neutral150" : "transparent",
  color: "inherit"
});
const PluginLayout = ({ title, subtitle, children }) => /* @__PURE__ */ jsxRuntime.jsx(admin.Page.Protect, { permissions: index.pluginPermissions.access, children: /* @__PURE__ */ jsxRuntime.jsxs(admin.Layouts.Root, { children: [
  /* @__PURE__ */ jsxRuntime.jsx(admin.Layouts.Header, { title, subtitle }),
  /* @__PURE__ */ jsxRuntime.jsxs(admin.Layouts.Content, { children: [
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, marginBottom: 6, role: "navigation", "aria-label": "ContentOps sections", children: [
      /* @__PURE__ */ jsxRuntime.jsx(reactRouterDom.NavLink, { to: `/plugins/${index.PLUGIN_ID}`, style: linkStyle, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { children: "Operations" }) }),
      /* @__PURE__ */ jsxRuntime.jsx(reactRouterDom.NavLink, { to: `/plugins/${index.PLUGIN_ID}/explorer`, style: linkStyle, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { children: "Content explorer" }) }),
      /* @__PURE__ */ jsxRuntime.jsx(reactRouterDom.NavLink, { to: `/plugins/${index.PLUGIN_ID}/templates`, style: linkStyle, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { children: "Templates & schedules" }) })
    ] }),
    children
  ] })
] }) });
const ContentScopeFields = ({
  meta,
  contentTypeUid,
  onContentTypeChange,
  locale,
  onLocaleChange,
  statusScope,
  onStatusChange,
  filterJson,
  onFilterChange,
  showFilter = true
}) => {
  const [filterOpen, setFilterOpen] = react.useState(false);
  if (!meta) return null;
  return /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Content type" }),
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelect, { "aria-label": "Content type", value: contentTypeUid, onChange: onContentTypeChange, children: meta.contentTypes.map((c) => /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: c.uid, children: c.displayName }, c.uid)) })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 4, children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Locale" }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Hint, { children: 'Choose "All locales" for the same find/replace across every language; diff CSV exports are sorted by locale.' }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.SingleSelect, { "aria-label": "Locale scope", value: locale, onChange: onLocaleChange, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "*", children: "All locales (i18n campaign)" }),
          (meta.locales || ["en"]).map((l) => /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: l, children: l }, l))
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Publication status" }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.SingleSelect, { "aria-label": "Publication status", value: statusScope, onChange: onStatusChange, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "draft", children: "Draft" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "published", children: "Published" })
        ] })
      ] })
    ] }),
    showFilter ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Flex, { direction: "column", gap: 2, alignItems: "flex-start", children: !filterOpen ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", variant: "tertiary", onClick: () => setFilterOpen(true), children: "Add entry filter (optional)" }) : /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { width: "100%", children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Entry filter (JSON)" }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Hint, { children: [
        "Limit which entries are included — same format as Strapi Content API filters. Leave ",
        "{}",
        " to include all entries in the selected locale and status."
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx(
        designSystem.Textarea,
        {
          "aria-label": "Entry filter JSON",
          value: filterJson,
          onChange: (e) => onFilterChange(e.target.value)
        }
      )
    ] }) }) : null
  ] });
};
const ConfirmDialog = ({ open, title, message, confirmLabel, cancelLabel, onConfirm, onCancel }) => {
  if (!open) return null;
  return /* @__PURE__ */ jsxRuntime.jsx(designSystem.Modal.Root, { open, onOpenChange: (isOpen) => !isOpen && onCancel(), children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Modal.Content, { "aria-labelledby": "content-ops-confirm-title", children: [
    /* @__PURE__ */ jsxRuntime.jsx(designSystem.Modal.Header, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Modal.Title, { id: "content-ops-confirm-title", children: title }) }),
    /* @__PURE__ */ jsxRuntime.jsx(designSystem.Modal.Body, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { children: message }) }),
    /* @__PURE__ */ jsxRuntime.jsx(designSystem.Modal.Footer, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "flex-end", gap: 2, children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { variant: "tertiary", onClick: onCancel, children: cancelLabel || "Cancel" }),
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { onClick: onConfirm, children: confirmLabel || "Confirm" })
    ] }) })
  ] }) });
};
const LiveAnnouncer = ({ message }) => /* @__PURE__ */ jsxRuntime.jsx(
  "div",
  {
    role: "status",
    "aria-live": "polite",
    "aria-atomic": "true",
    style: {
      position: "absolute",
      width: 1,
      height: 1,
      padding: 0,
      margin: -1,
      overflow: "hidden",
      clip: "rect(0,0,0,0)",
      whiteSpace: "nowrap",
      border: 0
    },
    children: message || ""
  }
);
const TemplatePicker = ({ onApply }) => {
  const { get } = admin.useFetchClient();
  const [templates, setTemplates] = react.useState([]);
  const [selected, setSelected] = react.useState("");
  react.useEffect(() => {
    get("/content-ops/templates").then(({ data }) => setTemplates(data.results || []));
  }, [get]);
  return /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, alignItems: "flex-end", children: [
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Load template" }),
      /* @__PURE__ */ jsxRuntime.jsx(
        designSystem.SingleSelect,
        {
          "aria-label": "Load operation template",
          value: selected,
          onChange: setSelected,
          placeholder: "Select template",
          children: templates.map((t) => /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: t.documentId, children: t.name }, t.documentId))
        }
      )
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx(
      designSystem.Button,
      {
        variant: "secondary",
        disabled: !selected,
        onClick: () => {
          const tpl = templates.find((t) => t.documentId === selected);
          if (tpl) onApply(tpl);
        },
        children: "Apply"
      }
    )
  ] });
};
const PartialRollbackDialog = ({ open, publicId, get, onClose, onConfirm, applying }) => {
  const [items, setItems] = react.useState([]);
  const [selected, setSelected] = react.useState(/* @__PURE__ */ new Set());
  const [loading, setLoading] = react.useState(false);
  react.useEffect(() => {
    if (!open || !publicId) return void 0;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setSelected(/* @__PURE__ */ new Set());
      try {
        const { data } = await get(`/content-ops/operations/${publicId}/items`, {
          params: { itemStatus: "success" }
        });
        if (!cancelled) setItems(data.results || []);
      } catch {
        if (!cancelled) setItems([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, publicId, get]);
  const toggle = (targetDocumentId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(targetDocumentId)) next.delete(targetDocumentId);
      else next.add(targetDocumentId);
      return next;
    });
  };
  const toggleAll = () => {
    if (selected.size === items.length) setSelected(/* @__PURE__ */ new Set());
    else setSelected(new Set(items.map((i) => i.targetDocumentId)));
  };
  if (!open) return null;
  return /* @__PURE__ */ jsxRuntime.jsx(designSystem.Modal.Root, { open, onOpenChange: (isOpen) => !isOpen && onClose(), children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Modal.Content, { children: [
    /* @__PURE__ */ jsxRuntime.jsx(designSystem.Modal.Header, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Modal.Title, { children: "Rollback selected entries" }) }),
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Modal.Body, { children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { marginBottom: 4, textColor: "neutral600", children: "Restore snapshot values only for the entries you select. The rest of the operation stays unchanged." }),
      loading ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Loader, { children: "Loading entries…" }) : /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { maxHeight: "320px", overflow: "auto", children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Table, { colCount: 3, rowCount: items.length + 1, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Thead, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Checkbox, { checked: items.length > 0 && selected.size === items.length, onCheckedChange: toggleAll }) }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Document ID" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Locale" })
          ] }) }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Tbody, { children: items.map((row) => /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: /* @__PURE__ */ jsxRuntime.jsx(
              designSystem.Checkbox,
              {
                checked: selected.has(row.targetDocumentId),
                onCheckedChange: () => toggle(row.targetDocumentId)
              }
            ) }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.targetDocumentId }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.locale })
          ] }, `${row.targetDocumentId}-${row.locale}`)) })
        ] }),
        !items.length ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { marginTop: 2, textColor: "neutral600", children: "No entries left to roll back for this operation." }) : null
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsx(designSystem.Modal.Footer, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, justifyContent: "flex-end", children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { variant: "tertiary", onClick: onClose, children: "Cancel" }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Button, { disabled: !selected.size || applying, onClick: () => onConfirm([...selected]), children: [
        "Roll back selected (",
        selected.size,
        ")"
      ] })
    ] }) })
  ] }) });
};
const OPERATION_LABELS = {
  FIND_REPLACE: "Find and replace text",
  BULK_SET: "Set field value",
  RELATION_SET: "Update relations",
  MEDIA_SET: "Set media",
  CSV_IMPORT: "Import from CSV"
};
const HomePage = () => {
  const { get, post } = admin.useFetchClient();
  const { toggleNotification } = admin.useNotification();
  const [meta, setMeta] = react.useState(null);
  const [history, setHistory] = react.useState([]);
  const [loading, setLoading] = react.useState(true);
  const [preparing, setPreparing] = react.useState(false);
  const [applying, setApplying] = react.useState(false);
  const [activePublicId, setActivePublicId] = react.useState(null);
  const [status, setStatus] = react.useState(null);
  const [preview, setPreview] = react.useState(null);
  const [prepareMeta, setPrepareMeta] = react.useState(null);
  const [draftPublicId, setDraftPublicId] = react.useState(null);
  const [historyFilter, setHistoryFilter] = react.useState({ status: "", contentTypeUid: "" });
  const [announcement, setAnnouncement] = react.useState("");
  const [rollbackConfirm, setRollbackConfirm] = react.useState(null);
  const [partialRollback, setPartialRollback] = react.useState(null);
  const [form, setForm] = react.useState({
    label: "",
    contentTypeUid: "",
    fieldPath: "",
    localeScope: "en",
    statusScope: "draft",
    operationType: "FIND_REPLACE",
    find: "",
    replace: "",
    bulkValue: "",
    onlyIfEmpty: false,
    relationIds: "",
    relationMode: "set",
    filterJson: "{}",
    csvText: "documentId,locale,value\n",
    mediaFileId: "",
    mediaClear: false
  });
  const loadHistory = react.useCallback(async () => {
    try {
      const params = {};
      if (historyFilter.status) params.status = historyFilter.status;
      if (historyFilter.contentTypeUid) params.contentTypeUid = historyFilter.contentTypeUid;
      const { data: list } = await get("/content-ops/operations", { params });
      setHistory(list.results || []);
    } catch {
      toggleNotification({ type: "danger", message: "Failed to load operation history" });
    }
  }, [get, toggleNotification, historyFilter.contentTypeUid, historyFilter.status]);
  const loadMeta = react.useCallback(async () => {
    setLoading(true);
    try {
      const { data: metaData } = await get("/content-ops/meta");
      setMeta(metaData);
      setForm((f) => {
        if (f.contentTypeUid) return f;
        const ct = metaData.contentTypes?.[0];
        if (!ct) return f;
        return {
          ...f,
          contentTypeUid: ct.uid,
          fieldPath: ct.writableFields?.[0]?.path || "",
          localeScope: metaData.locales?.[0] || "en"
        };
      });
    } catch {
      toggleNotification({ type: "danger", message: "Failed to load ContentOps meta" });
    } finally {
      setLoading(false);
    }
  }, [get, toggleNotification]);
  react.useEffect(() => {
    loadMeta();
  }, [loadMeta]);
  react.useEffect(() => {
    if (!loading) loadHistory();
  }, [loadHistory, loading]);
  react.useEffect(() => {
    if (!activePublicId) return void 0;
    const id = setInterval(async () => {
      try {
        const { data } = await get(`/content-ops/operations/${activePublicId}/status`);
        setStatus(data);
        if (["completed", "partially_failed", "failed", "cancelled", "rolled_back"].includes(data.status)) {
          clearInterval(id);
          loadHistory();
        }
      } catch {
      }
    }, 1200);
    return () => clearInterval(id);
  }, [activePublicId, get, loadHistory]);
  const selectedCt = meta?.contentTypes?.find((c) => c.uid === form.contentTypeUid);
  const selectedField = react.useMemo(
    () => (selectedCt?.writableFields || []).find((f) => f.path === form.fieldPath),
    [selectedCt, form.fieldPath]
  );
  const operationTypes = react.useMemo(() => {
    if (selectedField?.kind === "relation") return ["RELATION_SET"];
    if (selectedField?.kind === "media") return ["MEDIA_SET"];
    return ["FIND_REPLACE", "BULK_SET", "CSV_IMPORT"];
  }, [selectedField]);
  react.useEffect(() => {
    if (operationTypes.length && !operationTypes.includes(form.operationType)) {
      setForm((f) => ({ ...f, operationType: operationTypes[0] }));
    }
  }, [operationTypes, form.operationType]);
  const buildPayload = () => {
    let filter = {};
    try {
      filter = JSON.parse(form.filterJson || "{}");
    } catch {
      throw new Error("Filter JSON is invalid");
    }
    if (form.operationType === "FIND_REPLACE" && form.find && !form.fieldPath.includes(".") && !form.fieldPath.includes("@")) {
      filter = { ...filter, [form.fieldPath]: { $containsi: form.find } };
    }
    const parameters = form.operationType === "FIND_REPLACE" ? { find: form.find, replace: form.replace, matchMode: "contains", caseSensitive: false } : form.operationType === "BULK_SET" ? { value: form.bulkValue, onlyIfEmpty: form.onlyIfEmpty } : form.operationType === "RELATION_SET" ? {
      documentIds: form.relationIds.split(",").map((s) => s.trim()).filter(Boolean),
      mode: form.relationMode
    } : form.operationType === "MEDIA_SET" ? {
      fileDocumentId: form.mediaFileId || void 0,
      clear: form.mediaClear
    } : { csvText: form.csvText };
    return {
      label: form.label || "Bulk operation",
      operationType: form.operationType,
      contentTypeUid: form.contentTypeUid,
      localeScope: form.localeScope,
      statusScope: form.statusScope,
      fieldPath: form.fieldPath,
      filter,
      parameters
    };
  };
  const runPrepare = async () => {
    setPreparing(true);
    setPreview(null);
    setPrepareMeta(null);
    setDraftPublicId(null);
    setStatus(null);
    try {
      const payload = buildPayload();
      const { data } = await post("/content-ops/operations/prepare", payload);
      setDraftPublicId(data.publicId);
      if (!data.ok) {
        toggleNotification({ type: "danger", message: (data.errors || []).join(", ") || "Preview failed validation" });
        return;
      }
      setPrepareMeta({
        estimatedAffected: data.estimatedAffected,
        requiresExtraConfirmation: data.requiresExtraConfirmation
      });
      setPreview(data.preview);
      toggleNotification({ type: "success", message: "Preview ready — review changes before applying" });
    } catch (e) {
      toggleNotification({
        type: "danger",
        message: e?.response?.data?.error?.message || e.message || "Preview failed"
      });
    } finally {
      setPreparing(false);
    }
  };
  const runApply = async () => {
    const publicId = draftPublicId;
    if (!publicId) return;
    setApplying(true);
    try {
      const { data } = await post(`/content-ops/operations/${publicId}/apply`);
      if (data.needsApproval) {
        toggleNotification({
          type: "warning",
          message: "This operation affects many entries. A second administrator must approve it in History."
        });
        loadHistory();
        return;
      }
      setActivePublicId(publicId);
      toggleNotification({ type: "success", message: "Changes are being applied in the background" });
    } catch (e) {
      toggleNotification({ type: "danger", message: e?.response?.data?.error?.message || "Apply failed" });
    } finally {
      setApplying(false);
    }
  };
  const saveTemplate = async () => {
    try {
      const payload = buildPayload();
      await post("/content-ops/templates", {
        name: payload.label || `Template ${payload.fieldPath}`,
        operationType: payload.operationType,
        contentTypeUid: payload.contentTypeUid,
        localeScope: payload.localeScope,
        statusScope: payload.statusScope,
        fieldPath: payload.fieldPath,
        filter: payload.filter,
        parameters: payload.parameters
      });
      toggleNotification({ type: "success", message: "Template saved" });
    } catch (e) {
      toggleNotification({ type: "danger", message: e?.response?.data?.error?.message || "Save template failed" });
    }
  };
  const rollback = async (publicId, { force = false, documentIds = null } = {}) => {
    setApplying(true);
    try {
      await post(`/content-ops/operations/${publicId}/rollback`, {
        force,
        ...documentIds?.length ? { documentIds } : {}
      });
      toggleNotification({ type: "success", message: "Rollback completed" });
      setAnnouncement("Rollback completed");
      loadHistory();
    } catch (e) {
      if (e?.response?.status === 409 && !force) {
        setRollbackConfirm({
          publicId,
          message: e?.response?.data?.error?.message || "Entries changed after this operation. Force rollback overwrites current content."
        });
        setApplying(false);
        return;
      }
      toggleNotification({ type: "danger", message: e?.response?.data?.error?.message || "Rollback failed" });
    } finally {
      setApplying(false);
    }
  };
  const applyTemplate = (tpl) => {
    setForm((f) => ({
      ...f,
      label: tpl.name,
      contentTypeUid: tpl.contentTypeUid,
      fieldPath: tpl.fieldPath,
      localeScope: tpl.localeScope,
      statusScope: tpl.statusScope,
      operationType: tpl.operationType,
      filterJson: JSON.stringify(tpl.filter || {})
    }));
    setAnnouncement(`Template ${tpl.name} applied`);
  };
  const approve = async (publicId) => {
    setApplying(true);
    try {
      await post(`/content-ops/operations/${publicId}/approve`);
      await post(`/content-ops/operations/${publicId}/execute`);
      setActivePublicId(publicId);
      toggleNotification({ type: "success", message: "Approved and queued for execution" });
      loadHistory();
    } catch (e) {
      toggleNotification({ type: "danger", message: e?.response?.data?.error?.message || "Approve failed" });
    } finally {
      setApplying(false);
    }
  };
  const executeApproved = async (publicId) => {
    setApplying(true);
    try {
      await post(`/content-ops/operations/${publicId}/execute`);
      setActivePublicId(publicId);
      toggleNotification({ type: "success", message: "Operation queued" });
    } catch (e) {
      toggleNotification({ type: "danger", message: e?.response?.data?.error?.message || "Execute failed" });
    } finally {
      setApplying(false);
    }
  };
  const downloadBlob = (filename, text, mime = "text/csv") => {
    const blob = new Blob([typeof text === "string" ? text : JSON.stringify(text)], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };
  const exportCsv = async (publicId) => {
    try {
      const { data } = await get(`/content-ops/operations/${publicId}/export`, { params: { format: "csv" } });
      downloadBlob(`content-ops-${publicId}.csv`, data);
    } catch {
      toggleNotification({ type: "danger", message: "Export failed" });
    }
  };
  const downloadPreviewDiff = async (publicId) => {
    try {
      const { data } = await get(`/content-ops/operations/${publicId}/preview-export`, {
        params: { onlyChanged: true }
      });
      downloadBlob(`content-ops-diff-${publicId}.csv`, data);
      toggleNotification({ type: "success", message: "Full before/after diff downloaded" });
    } catch (e) {
      toggleNotification({
        type: "danger",
        message: e?.response?.data?.error?.message || e?.response?.data?.error || "Diff export failed"
      });
    }
  };
  const pendingApprovals = react.useMemo(
    () => history.filter((row) => row.status === "awaiting_approval"),
    [history]
  );
  if (loading) {
    return /* @__PURE__ */ jsxRuntime.jsx(PluginLayout, { title: "ContentOps", subtitle: "Bulk content operations", children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Loader, { children: "Loading ContentOps…" }) });
  }
  return /* @__PURE__ */ jsxRuntime.jsxs(PluginLayout, { title: "ContentOps", subtitle: "Preview bulk changes, apply safely, and roll back when needed", children: [
    /* @__PURE__ */ jsxRuntime.jsx(LiveAnnouncer, { message: announcement }),
    /* @__PURE__ */ jsxRuntime.jsx(
      ConfirmDialog,
      {
        open: Boolean(rollbackConfirm),
        title: "Force rollback?",
        message: rollbackConfirm?.message,
        confirmLabel: "Force rollback",
        onCancel: () => setRollbackConfirm(null),
        onConfirm: () => {
          const id = rollbackConfirm.publicId;
          setRollbackConfirm(null);
          rollback(id, { force: true });
        }
      }
    ),
    /* @__PURE__ */ jsxRuntime.jsx(
      PartialRollbackDialog,
      {
        open: Boolean(partialRollback),
        publicId: partialRollback?.publicId,
        get,
        applying,
        onClose: () => setPartialRollback(null),
        onConfirm: (documentIds) => {
          const id = partialRollback.publicId;
          setPartialRollback(null);
          rollback(id, { documentIds });
        }
      }
    ),
    !meta?.features?.encryptionReady ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { padding: 4, marginBottom: 4, background: "danger100", hasRadius: true, children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { textColor: "danger700", children: "Set CONTENT_OPS_ENCRYPTION_KEY (32-byte hex or base64) before executing or rolling back." }) }) : null,
    pendingApprovals.length ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { padding: 4, marginBottom: 4, background: "warning100", hasRadius: true, children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", gap: 4, children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { textColor: "warning700", children: [
        pendingApprovals.length,
        " operation",
        pendingApprovals.length === 1 ? "" : "s",
        " waiting for a second administrator to approve."
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", onClick: () => setHistoryFilter({ status: "awaiting_approval", contentTypeUid: "" }), children: "Show in history" })
    ] }) }) : null,
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, marginBottom: 6, background: "neutral0", hasRadius: true, shadow: "filterShadow", children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "beta", marginBottom: 4, children: "New operation" }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { direction: "column", gap: 4, alignItems: "stretch", children: [
        /* @__PURE__ */ jsxRuntime.jsx(TemplatePicker, { onApply: applyTemplate }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Label" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            designSystem.TextInput,
            {
              "aria-required": "true",
              value: form.label,
              onChange: (e) => setForm({ ...form, label: e.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx(
          ContentScopeFields,
          {
            meta,
            contentTypeUid: form.contentTypeUid,
            onContentTypeChange: (v) => setForm({
              ...form,
              contentTypeUid: v,
              fieldPath: meta.contentTypes.find((c) => c.uid === v)?.writableFields?.[0]?.path || ""
            }),
            locale: form.localeScope,
            onLocaleChange: (v) => setForm({ ...form, localeScope: v }),
            statusScope: form.statusScope,
            onStatusChange: (v) => setForm({ ...form, statusScope: v }),
            filterJson: form.filterJson,
            onFilterChange: (v) => setForm({ ...form, filterJson: v })
          }
        ),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Field" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelect, { value: form.fieldPath, onChange: (v) => setForm({ ...form, fieldPath: v }), children: (selectedCt?.writableFields || []).map((f) => /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: f.path, children: f.path }, f.path)) })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Operation type" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelect, { value: form.operationType, onChange: (v) => setForm({ ...form, operationType: v }), children: operationTypes.map((t) => /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: t, children: OPERATION_LABELS[t] || t }, t)) })
        ] }),
        form.operationType === "FIND_REPLACE" ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 4, children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Find contains" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.TextInput, { value: form.find, onChange: (e) => setForm({ ...form, find: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Replace with" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.TextInput, { value: form.replace, onChange: (e) => setForm({ ...form, replace: e.target.value }) })
          ] })
        ] }) : null,
        form.operationType === "BULK_SET" ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 4, alignItems: "flex-end", children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Set value" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.TextInput, { value: form.bulkValue, onChange: (e) => setForm({ ...form, bulkValue: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Checkbox, { checked: form.onlyIfEmpty, onCheckedChange: (v) => setForm({ ...form, onlyIfEmpty: v }), children: "Only if empty" })
        ] }) : null,
        form.operationType === "RELATION_SET" ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 4, children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Related document IDs (comma-separated)" }),
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.TextInput, { value: form.relationIds, onChange: (e) => setForm({ ...form, relationIds: e.target.value }) })
          ] }),
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { width: "160px", children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Mode" }),
            /* @__PURE__ */ jsxRuntime.jsxs(designSystem.SingleSelect, { value: form.relationMode, onChange: (v) => setForm({ ...form, relationMode: v }), children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "set", children: "set" }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "connect", children: "connect" }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "disconnect", children: "disconnect" })
            ] })
          ] })
        ] }) : null,
        form.operationType === "CSV_IMPORT" ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "CSV (documentId, locale, value)" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            designSystem.Textarea,
            {
              "aria-label": "CSV import data",
              value: form.csvText,
              onChange: (e) => setForm({ ...form, csvText: e.target.value })
            }
          )
        ] }) : null,
        form.operationType === "MEDIA_SET" ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 4, alignItems: "flex-end", children: [
          /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
            /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Upload file documentId" }),
            /* @__PURE__ */ jsxRuntime.jsx(
              designSystem.TextInput,
              {
                "aria-label": "Media file document ID",
                value: form.mediaFileId,
                onChange: (e) => setForm({ ...form, mediaFileId: e.target.value })
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Checkbox, { checked: form.mediaClear, onCheckedChange: (v) => setForm({ ...form, mediaClear: v }), children: "Clear media" })
        ] }) : null,
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, wrap: "wrap", alignItems: "center", children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { onClick: runPrepare, loading: preparing, disabled: applying, children: "Preview changes" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            designSystem.Button,
            {
              onClick: runApply,
              loading: applying,
              disabled: !draftPublicId || !preview || !meta?.features?.encryptionReady || preparing,
              children: "Apply changes"
            }
          ),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { onClick: saveTemplate, variant: "tertiary", disabled: preparing || applying, children: "Save as template" })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { textColor: "neutral600", variant: "pi", children: "Step 1: Preview counts matching entries and shows a sample of before/after values. Step 2: Apply runs the change in batches (large jobs may require a second admin to approve)." })
      ] })
    ] }),
    preview ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, marginBottom: 6, background: "neutral0", hasRadius: true, shadow: "filterShadow", children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, alignItems: "center", marginBottom: 2, wrap: "wrap", children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "beta", children: "Preview" }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Badge, { children: [
          preview.total,
          " entr",
          preview.total === 1 ? "y" : "ies",
          prepareMeta?.requiresExtraConfirmation ? " · approval required" : ""
        ] }),
        draftPublicId ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", variant: "secondary", onClick: () => downloadPreviewDiff(draftPublicId), children: "Download full diff (CSV)" }) : null
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { textColor: "neutral600", variant: "pi", marginBottom: 2, children: "Table shows a sample only. Download the CSV for every before/after line (share with legal or stakeholders before apply). Blocks fields show readable text excerpts." }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Table, { colCount: 4, rowCount: (preview.rows?.length || 0) + 1, marginTop: 4, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Thead, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Document" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Locale" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Before" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "After" })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Tbody, { children: (preview.rows || []).map((row) => /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.documentId }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.locale }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: String(row.before ?? "") }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: String(row.after ?? "") })
        ] }, `${row.documentId}-${row.locale}`)) })
      ] })
    ] }) : null,
    status ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, marginBottom: 6, background: "neutral0", hasRadius: true, shadow: "filterShadow", children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, alignItems: "center", marginBottom: 2, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "beta", children: "Active run" }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Badge, { children: status.status })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { children: [
        status.processedCount,
        " / ",
        status.affectedTotal,
        " — ",
        status.successCount,
        " ok, ",
        status.failureCount,
        " failed"
      ] })
    ] }) : null,
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, background: "neutral0", hasRadius: true, shadow: "filterShadow", children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "beta", marginBottom: 4, children: "Operation history" }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 4, marginBottom: 4, children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Filter by status" }),
          /* @__PURE__ */ jsxRuntime.jsxs(
            designSystem.SingleSelect,
            {
              value: historyFilter.status,
              onChange: (v) => setHistoryFilter({ ...historyFilter, status: v }),
              children: [
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "", children: "All" }),
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "completed", children: "completed" }),
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "awaiting_approval", children: "awaiting_approval" }),
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "failed", children: "failed" }),
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "rolled_back", children: "rolled_back" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { flex: 1, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Filter by content type" }),
          /* @__PURE__ */ jsxRuntime.jsxs(
            designSystem.SingleSelect,
            {
              value: historyFilter.contentTypeUid,
              onChange: (v) => setHistoryFilter({ ...historyFilter, contentTypeUid: v }),
              children: [
                /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: "", children: "All" }),
                meta.contentTypes.map((ct) => /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: ct.uid, children: ct.displayName }, ct.uid))
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Table, { colCount: 7, rowCount: history.length + 1, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Thead, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Label" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Type" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Status" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Affected" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Content type" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Results" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Actions" })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Tbody, { children: history.map((row) => /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.label || row.publicId.slice(0, 8) }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.operationType }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Badge, { children: row.status }) }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.affectedTotal ?? "—" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.contentTypeUid }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.successCount != null ? `${row.successCount} ok / ${row.failureCount} fail` : "—" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, children: [
            row.status === "awaiting_approval" ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", onClick: () => approve(row.publicId), disabled: applying, children: "Approve" }) : null,
            row.status === "confirmed" ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", onClick: () => executeApproved(row.publicId), disabled: applying, children: "Run" }) : null,
            ["completed", "partially_failed"].includes(row.status) ? /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", variant: "secondary", onClick: () => rollback(row.publicId), children: "Rollback all" }),
              /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", variant: "tertiary", onClick: () => setPartialRollback({ publicId: row.publicId }), children: "Partial" })
            ] }) : null,
            ["completed", "partially_failed", "failed"].includes(row.status) ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", variant: "tertiary", onClick: () => exportCsv(row.publicId), children: "Export CSV" }) : null
          ] }) })
        ] }, row.publicId)) })
      ] })
    ] })
  ] });
};
const useContentOpsMeta = () => {
  const { get } = admin.useFetchClient();
  const { toggleNotification } = admin.useNotification();
  const [meta, setMeta] = react.useState(null);
  const [loading, setLoading] = react.useState(true);
  const refresh = react.useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await get("/content-ops/meta");
      setMeta(data);
      return data;
    } catch {
      toggleNotification({ type: "danger", message: "Failed to load ContentOps meta" });
      return null;
    } finally {
      setLoading(false);
    }
  }, [get, toggleNotification]);
  react.useEffect(() => {
    refresh();
  }, [refresh]);
  return { meta, loading, refresh };
};
const ExplorerPage = () => {
  const { get } = admin.useFetchClient();
  const { toggleNotification } = admin.useNotification();
  const { meta, loading } = useContentOpsMeta();
  const [contentTypeUid, setContentTypeUid] = react.useState("");
  const [locale, setLocale] = react.useState("*");
  const [statusScope, setStatusScope] = react.useState("draft");
  const [filterJson, setFilterJson] = react.useState("{}");
  const [data, setData] = react.useState(null);
  const [busy, setBusy] = react.useState(false);
  const [page, setPage] = react.useState(1);
  react.useEffect(() => {
    if (meta?.contentTypes?.[0] && !contentTypeUid) {
      setContentTypeUid(meta.contentTypes[0].uid);
    }
  }, [meta, contentTypeUid]);
  const browse = async (nextPage = 1) => {
    if (!contentTypeUid) return;
    setBusy(true);
    try {
      JSON.parse(filterJson);
    } catch {
      toggleNotification({ type: "danger", message: "Filter must be valid JSON" });
      setBusy(false);
      return;
    }
    try {
      const { data: result } = await get(`/content-ops/explore/${encodeURIComponent(contentTypeUid)}`, {
        params: { page: nextPage, pageSize: 25, locale, status: statusScope, filter: filterJson }
      });
      setData(result);
      setPage(nextPage);
    } catch (e) {
      toggleNotification({ type: "danger", message: e?.response?.data?.error?.message || "Browse failed" });
    } finally {
      setBusy(false);
    }
  };
  const ct = meta?.contentTypes?.find((c) => c.uid === contentTypeUid);
  const displayKeys = data?.rows?.[0] ? Object.keys(data.rows[0]).filter((k) => !["documentId", "locale", "updatedAt"].includes(k)) : [];
  if (loading) {
    return /* @__PURE__ */ jsxRuntime.jsx(PluginLayout, { title: "Content explorer", subtitle: "Browse and filter entries before bulk operations", children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Loader, { children: "Loading…" }) });
  }
  return /* @__PURE__ */ jsxRuntime.jsxs(PluginLayout, { title: "Content explorer", subtitle: "Browse and filter entries before bulk operations", children: [
    /* @__PURE__ */ jsxRuntime.jsx(designSystem.Box, { padding: 4, background: "neutral0", hasRadius: true, shadow: "filterShadow", children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { direction: "column", gap: 4, alignItems: "stretch", children: [
      /* @__PURE__ */ jsxRuntime.jsx(
        ContentScopeFields,
        {
          meta,
          contentTypeUid,
          onContentTypeChange: setContentTypeUid,
          locale,
          onLocaleChange: setLocale,
          statusScope,
          onStatusChange: setStatusScope,
          filterJson,
          onFilterChange: setFilterJson
        }
      ),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { onClick: () => browse(1), loading: busy, children: "Browse entries" }),
        /* @__PURE__ */ jsxRuntime.jsx(
          designSystem.Button,
          {
            variant: "tertiary",
            onClick: () => {
              navigator.clipboard?.writeText(filterJson);
              toggleNotification({ type: "info", message: "Filter copied — paste into Operations" });
            },
            children: "Copy filter for Operations"
          }
        )
      ] })
    ] }) }),
    data ? /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, marginTop: 6, background: "neutral0", hasRadius: true, shadow: "filterShadow", children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Typography, { variant: "beta", marginBottom: 4, children: [
        ct?.displayName,
        " — ",
        data.total,
        " entries"
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Table, { colCount: 4 + displayKeys.length, rowCount: (data.rows?.length || 0) + 1, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Thead, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Document" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Locale" }),
          displayKeys.map((k) => /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: k }, k)),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Updated" })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Tbody, { children: (data.rows || []).map((row) => /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.documentId }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.locale }),
          displayKeys.map((k) => /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: String(row[k] ?? "") }, k)),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: row.updatedAt || "—" })
        ] }, `${row.documentId}-${row.locale}`)) })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, marginTop: 4, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { variant: "secondary", disabled: page <= 1 || busy, onClick: () => browse(page - 1), children: "Previous" }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { variant: "secondary", disabled: busy || page * data.pageSize >= data.total, onClick: () => browse(page + 1), children: "Next" })
      ] })
    ] }) : null
  ] });
};
const TemplatesPage = () => {
  const { get, post, del } = admin.useFetchClient();
  const { toggleNotification } = admin.useNotification();
  const [templates, setTemplates] = react.useState([]);
  const [schedules, setSchedules] = react.useState([]);
  const [loading, setLoading] = react.useState(true);
  const [scheduleForm, setScheduleForm] = react.useState({ label: "", runAt: "", templateDocumentId: "" });
  const load = react.useCallback(async () => {
    setLoading(true);
    try {
      const [t, s] = await Promise.all([get("/content-ops/templates"), get("/content-ops/schedules")]);
      setTemplates(t.data.results || []);
      setSchedules(s.data.results || []);
    } catch {
      toggleNotification({ type: "danger", message: "Failed to load templates" });
    } finally {
      setLoading(false);
    }
  }, [get, toggleNotification]);
  react.useEffect(() => {
    load();
  }, [load]);
  const scheduleFromTemplate = async () => {
    const tpl = templates.find((t) => t.documentId === scheduleForm.templateDocumentId);
    if (!tpl || !scheduleForm.runAt) {
      toggleNotification({ type: "warning", message: "Pick template and run time" });
      return;
    }
    try {
      await post("/content-ops/schedules", {
        label: scheduleForm.label || tpl.name,
        runAt: new Date(scheduleForm.runAt).toISOString(),
        planPayload: {
          label: tpl.name,
          operationType: tpl.operationType,
          contentTypeUid: tpl.contentTypeUid,
          localeScope: tpl.localeScope,
          statusScope: tpl.statusScope,
          fieldPath: tpl.fieldPath,
          filter: tpl.filter || {},
          parameters: tpl.parameters || {}
        }
      });
      toggleNotification({ type: "success", message: "Scheduled" });
      load();
    } catch (e) {
      toggleNotification({ type: "danger", message: e?.response?.data?.error?.message || "Schedule failed" });
    }
  };
  const cancelSchedule = async (documentId) => {
    await post(`/content-ops/schedules/${documentId}/cancel`);
    load();
  };
  const removeTemplate = async (documentId) => {
    await del(`/content-ops/templates/${documentId}`);
    load();
  };
  const exportTemplates = async () => {
    try {
      const { data } = await get("/content-ops/templates/export");
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "content-ops-templates.json";
      a.click();
      URL.revokeObjectURL(url);
      toggleNotification({ type: "success", message: "Templates exported" });
    } catch {
      toggleNotification({ type: "danger", message: "Export failed — check export permission" });
    }
  };
  const importTemplates = async (file) => {
    if (!file) return;
    try {
      const text = await file.text();
      const pack = JSON.parse(text);
      const { data } = await post("/content-ops/templates/import", { ...pack, onDuplicate: "rename" });
      toggleNotification({ type: "success", message: `Imported ${data.imported} template(s)` });
      load();
    } catch (e) {
      toggleNotification({
        type: "danger",
        message: e?.response?.data?.error?.message || e.message || "Import failed"
      });
    }
  };
  if (loading) {
    return /* @__PURE__ */ jsxRuntime.jsx(PluginLayout, { title: "Templates & schedules", subtitle: "Reusable operation templates and scheduled runs", children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Loader, { children: "Loading…" }) });
  }
  return /* @__PURE__ */ jsxRuntime.jsxs(PluginLayout, { title: "Templates & schedules", subtitle: "Reusable operation templates and scheduled runs", children: [
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, marginBottom: 6, background: "neutral0", hasRadius: true, shadow: "filterShadow", children: [
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { justifyContent: "space-between", alignItems: "center", marginBottom: 4, gap: 4, wrap: "wrap", children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "beta", children: "Saved templates" }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { gap: 2, children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", variant: "secondary", onClick: exportTemplates, children: "Export pack (JSON)" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", variant: "tertiary", onClick: () => document.getElementById("content-ops-template-import")?.click(), children: "Import pack" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            "input",
            {
              id: "content-ops-template-import",
              type: "file",
              accept: "application/json,.json",
              style: { display: "none" },
              onChange: (e) => {
                importTemplates(e.target.files?.[0]);
                e.target.value = "";
              }
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { textColor: "neutral600", variant: "pi", marginBottom: 4, children: "Move playbooks between Strapi projects (staging → production, or client to client) without retyping filters." }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Table, { colCount: 5, rowCount: templates.length + 1, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Thead, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Name" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Type" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Content type" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Field" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Actions" })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Tbody, { children: templates.map((t) => /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: t.name }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: t.operationType }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: t.contentTypeUid }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: t.fieldPath }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", variant: "danger", onClick: () => removeTemplate(t.documentId), children: "Delete" }) })
        ] }, t.documentId)) })
      ] }),
      !templates.length ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { marginTop: 2, textColor: "neutral600", children: "Save templates from the Operations page after configuring an operation." }) : null
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, marginBottom: 6, background: "neutral0", hasRadius: true, shadow: "filterShadow", children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "beta", marginBottom: 4, children: "Schedule operation" }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Flex, { direction: "column", gap: 4, children: [
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Template" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            designSystem.SingleSelect,
            {
              "aria-label": "Schedule template",
              value: scheduleForm.templateDocumentId,
              onChange: (v) => setScheduleForm({ ...scheduleForm, templateDocumentId: v }),
              placeholder: "Select template",
              children: templates.map((t) => /* @__PURE__ */ jsxRuntime.jsx(designSystem.SingleSelectOption, { value: t.documentId, children: t.name }, t.documentId))
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Run at (local)" }),
          /* @__PURE__ */ jsxRuntime.jsx(
            designSystem.TextInput,
            {
              type: "datetime-local",
              value: scheduleForm.runAt,
              onChange: (e) => setScheduleForm({ ...scheduleForm, runAt: e.target.value })
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Field.Root, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Field.Label, { children: "Label" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.TextInput, { value: scheduleForm.label, onChange: (e) => setScheduleForm({ ...scheduleForm, label: e.target.value }) })
        ] }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { onClick: scheduleFromTemplate, children: "Schedule" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Box, { padding: 4, background: "neutral0", hasRadius: true, shadow: "filterShadow", children: [
      /* @__PURE__ */ jsxRuntime.jsx(designSystem.Typography, { variant: "beta", marginBottom: 4, children: "Scheduled runs" }),
      /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Table, { colCount: 4, rowCount: schedules.length + 1, children: [
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Thead, { children: /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Label" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Run at" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Status" }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Th, { children: "Actions" })
        ] }) }),
        /* @__PURE__ */ jsxRuntime.jsx(designSystem.Tbody, { children: schedules.map((s) => /* @__PURE__ */ jsxRuntime.jsxs(designSystem.Tr, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: s.label }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: s.runAt }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: s.status }),
          /* @__PURE__ */ jsxRuntime.jsx(designSystem.Td, { children: s.status === "pending" ? /* @__PURE__ */ jsxRuntime.jsx(designSystem.Button, { size: "S", variant: "secondary", onClick: () => cancelSchedule(s.documentId), children: "Cancel" }) : "—" })
        ] }, s.documentId)) })
      ] })
    ] })
  ] });
};
const App = () => /* @__PURE__ */ jsxRuntime.jsxs(reactRouterDom.Routes, { children: [
  /* @__PURE__ */ jsxRuntime.jsx(reactRouterDom.Route, { index: true, element: /* @__PURE__ */ jsxRuntime.jsx(HomePage, {}) }),
  /* @__PURE__ */ jsxRuntime.jsx(reactRouterDom.Route, { path: "explorer", element: /* @__PURE__ */ jsxRuntime.jsx(ExplorerPage, {}) }),
  /* @__PURE__ */ jsxRuntime.jsx(reactRouterDom.Route, { path: "templates", element: /* @__PURE__ */ jsxRuntime.jsx(TemplatesPage, {}) })
] });
exports.App = App;
exports.default = App;
