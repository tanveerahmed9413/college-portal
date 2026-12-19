import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Pencil, Plus, Trash2 } from "lucide-react";
import api from "../services/axios";
import useFetch from "../hooks/useFetch";
import { toInputDate } from "../../utils/format";
import PageHeader from "./PageHeader";
import DataTable from "./DataTable";
import Modal from "./Modal";
import FormField from "./FormField";
import ConfirmDialog from "./ConfirmDialog";
import CustomSelect from "./CustomSelect";

// Row -> form values (ref objects ko _id me, dates ko yyyy-mm-dd me badalta hai)
const defaultToForm = (row, fields) =>
  Object.fromEntries(
    fields.map((f) => {
      const v = row[f.name];
      if (v && typeof v === "object" && v._id) return [f.name, v._id];
      if (f.type === "date") return [f.name, toInputDate(v)];
      return [f.name, v ?? (f.type === "checkbox" ? false : "")];
    }),
  );

/**
 * Config driven list + create/edit/delete page.
 *  fields: [{ name, label, type, options, required, full, hideOn: 'create' | 'edit' }]
 *  filters: [{ name, label, options }]  -> server side query params
 */
export default function CrudPage({
  title,
  subtitle,
  singular = "Record",
  endpoint,
  columns,
  fields,
  searchKeys = [],
  filters = [],
  toForm,
  toPayload,
  defaultValues = {},
  canCreate = true,
  canEdit = true,
  canDelete = true,
  rowActions,
  onRowClick,
  headerActions,
  modalSize = "md",
  embedded = false,
  deleteMessage,
  serverPaging = false, // true => backend se page/limit/search ke saath data aata hai
}) {
  const [filterValues, setFilterValues] = useState({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // typing ke 350ms baad hi server ko search bhejo
  useEffect(() => {
    if (!serverPaging) return;
    const t = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search, serverPaging]);

  const params = useMemo(() => {
    const base = Object.fromEntries(
      Object.entries(filterValues).filter(([, v]) => v !== ""),
    );
    if (!serverPaging) return base;
    return {
      ...base,
      page,
      limit: pageSize,
      ...(debouncedSearch ? { search: debouncedSearch } : {}),
    };
  }, [filterValues, serverPaging, page, pageSize, debouncedSearch]);
  const { data, res, loading, reload } = useFetch(endpoint, params);

  // server ne page clamp kiya ho (e.g. last row delete) to sync rakho
  useEffect(() => {
    if (serverPaging && res?.page && res.page !== page) setPage(res.page);
  }, [serverPaging, res, page]);

  const [modal, setModal] = useState(null); // { mode, row }
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const visibleFields = fields.filter(
    (f) => !f.hideOn || f.hideOn !== modal?.mode,
  );

  const openCreate = () => {
    setForm({ ...defaultValues });
    setModal({ mode: "create" });
  };
  const openEdit = (row) => {
    setForm(toForm ? toForm(row) : defaultToForm(row, fields));
    setModal({ mode: "edit", row });
  };
  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));

  const submit = async (e) => {
    e.preventDefault();
    const base = { ...form };
    // photo JSON payload me nahi jati, save ke baad alag multipart request se upload hoti hai
    const photo = base.photo;
    delete base.photo;
    fields.forEach((f) => {
      if (f.type === "number" && base[f.name] !== "" && base[f.name] != null)
        base[f.name] = Number(base[f.name]);
    });
    const payload = toPayload ? toPayload(base, modal.mode) : base;
    setSaving(true);
    try {
      const res =
        modal.mode === "create"
          ? await api.post(endpoint, payload)
          : await api.put(`${endpoint}/${modal.row._id}`, payload);
      toast.success(res.message || "Saved successfully");

      const id = modal.mode === "create" ? res.data?._id : modal.row._id;
      if (id && (photo instanceof File || photo === "remove")) {
        try {
          if (photo === "remove") {
            await api.delete(`${endpoint}/${id}/avatar`);
          } else {
            const fd = new FormData();
            fd.append("avatar", photo);
            await api.put(`${endpoint}/${id}/avatar`, fd);
          }
        } catch (err) {
          toast.error(`Saved, but photo failed: ${err.message}`);
        }
      }

      setModal(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      const res = await api.delete(`${endpoint}/${toDelete._id}`);
      toast.success(res.message || "Deleted");
      setToDelete(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setDeleting(false);
    }
  };

  // soft pill filters
  const toolbar = filters.length > 0 && (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((f) => (
        <CustomSelect
          key={f.name}
          pill
          value={filterValues[f.name] ?? ""}
          onChange={(v) => {
            setFilterValues((fv) => ({ ...fv, [f.name]: v }));
            setPage(1);
          }}
          options={[{ value: "", label: `${f.label}: All` }, ...f.options]}
          placeholder={`${f.label}: All`}
        />
      ))}
    </div>
  );

  const hasActions = canEdit || canDelete || rowActions;

  const addButton = canCreate && (
    <button
      className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600"
      onClick={openCreate}
    >
      <Plus size={15} /> Add {singular}
    </button>
  );

  return (
    <div className="space-y-6">
      {!embedded && (
        <PageHeader
          title={title}
          subtitle={subtitle}
          actions={
            <>
              {typeof headerActions === "function"
                ? headerActions(reload)
                : headerActions}
              {addButton}
            </>
          }
        />
      )}

      {embedded && (
        <div className="flex flex-wrap items-center justify-end gap-2">
          {typeof headerActions === "function"
            ? headerActions(reload)
            : headerActions}
          {addButton}
        </div>
      )}

      {/* DataTable wrapper */}
      <div className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm">
        <DataTable
          columns={columns}
          rows={data || []}
          loading={loading}
          onRowClick={onRowClick}
          searchKeys={searchKeys}
          toolbar={toolbar}
          server={
            serverPaging
              ? {
                  page: res?.page || page,
                  pages: res?.pages || 1,
                  total: res?.total || 0,
                  pageSize,
                  onPage: setPage,
                  onPageSize: (n) => {
                    setPageSize(n);
                    setPage(1);
                  },
                  search,
                  onSearch: setSearch,
                }
              : undefined
          }
          emptyTitle={`No ${singular.toLowerCase()} found`}
          emptyText={
            canCreate
              ? `Click "Add ${singular}" to create the first one.`
              : undefined
          }
          actions={
            hasActions
              ? (row) => (
                  <>
                    {rowActions?.(row, reload)}
                    {canEdit && (
                      <button
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600"
                        title="Edit"
                        onClick={() => openEdit(row)}
                      >
                        <Pencil size={14} />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        title="Delete"
                        onClick={() => setToDelete(row)}
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </>
                )
              : undefined
          }
        />
      </div>

      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        size={modalSize}
        title={
          modal?.mode === "create" ? `Add ${singular}` : `Edit ${singular}`
        }
        footer={
          <>
            <button
              type="button"
              className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-slate-600 ring-1 ring-slate-200 transition-colors hover:bg-slate-50"
              onClick={() => setModal(null)}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="crud-form"
              className="rounded-full bg-indigo-500 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-600 disabled:opacity-60"
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : modal?.mode === "create"
                  ? "Create"
                  : "Save changes"}
            </button>
          </>
        }
      >
        <form
          id="crud-form"
          onSubmit={submit}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          {visibleFields.map((f) => (
            <div
              key={f.name}
              className={f.full || f.type === "textarea" ? "sm:col-span-2" : ""}
            >
              <FormField
                field={f}
                value={form[f.name]}
                onChange={setField}
                existing={f.existing?.(modal?.row)}
              />
            </div>
          ))}
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        loading={deleting}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        message={
          deleteMessage ||
          `This ${singular.toLowerCase()} will be permanently deleted. This action cannot be undone.`
        }
      />
    </div>
  );
}
