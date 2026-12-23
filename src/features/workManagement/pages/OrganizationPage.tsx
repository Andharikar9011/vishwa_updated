import { useState } from "react";
import { Building2, Factory, Layers, Users, Cpu, Plus, QrCode } from "lucide-react";
import { Badge, Button, Modal, ModalBody, ModalFooter, ModalHeader, toast } from "@/shared/ui";
import { QrCodeVisual } from "../components/QrCodeVisual";
import { useWorkStore } from "../useWorkStore";
import type { MachineRecord } from "../types";

// ----------------------------------------------------
// Simple Tab Metadata (Easy Everyday Words)
// ----------------------------------------------------

const TAB_LABELS = {
  plants: { title: "Factories", addLabel: "Add Factory", itemName: "Factory" },
  departments: { title: "Work Areas", addLabel: "Add Area", itemName: "Work Area" },
  sections: { title: "Lines", addLabel: "Add Line", itemName: "Line" },
  teams: { title: "Teams", addLabel: "Add Team", itemName: "Team" },
  machines: { title: "Machines & QR", addLabel: "Add Machine", itemName: "Machine" },
} as const;

type OrgTabKey = keyof typeof TAB_LABELS;

// ----------------------------------------------------
// Component
// ----------------------------------------------------

export default function OrganizationPage() {
  const {
    companies,
    plants,
    departments,
    sections,
    teams,
    machines,
    users,
    hasPermission,
    savePlant,
    saveDepartment,
    saveSection,
    saveTeam,
    saveMachine,
  } = useWorkStore();

  const canManage = hasPermission("org.manage");
  const [tab, setTab] = useState<OrgTabKey>("machines");
  const [selectedMachineQr, setSelectedMachineQr] = useState<MachineRecord | null>(null);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [extra, setExtra] = useState("");
  const [parentId, setParentId] = useState("");

  const openModal = () => {
    setName("");
    setCode("");
    setExtra("");
    if (tab === "departments") setParentId(plants[0]?.id || "");
    if (tab === "sections") setParentId(departments[0]?.id || "");
    if (tab === "teams") setParentId(departments[0]?.id || "");
    if (tab === "machines") setParentId(sections[0]?.id || "");
    setIsAddOpen(true);
  };

  const handleSave = () => {
    if (!name.trim() || !code.trim()) {
      toast.error("Please enter both Name and Number/Code.");
      return;
    }
    if (tab === "plants") {
      savePlant({
        companyId: companies[0]?.id || "comp_1",
        name: name.trim(),
        code: code.trim(),
        location: extra.trim() || "Factory Place",
        managerName: "Head",
        status: "operational",
      });
    } else if (tab === "departments") {
      saveDepartment({
        plantId: parentId || plants[0]?.id || "",
        name: name.trim(),
        code: code.trim(),
        headName: extra.trim() || "Area Head",
      });
    } else if (tab === "sections") {
      saveSection({
        departmentId: parentId || departments[0]?.id || "",
        name: name.trim(),
        code: code.trim(),
        lineSupervisor: extra.trim() || "Supervisor",
      });
    } else if (tab === "teams") {
      saveTeam({
        departmentId: parentId || departments[0]?.id || "",
        name: name.trim(),
        code: code.trim(),
        leaderId: users.find((u) => u.roleId === "role_team_leader")?.id || users[0]?.id || "",
        memberIds: [],
      });
    } else if (tab === "machines") {
      saveMachine({
        plantId: plants[0]?.id || "",
        sectionId: parentId || sections[0]?.id || "",
        name: name.trim(),
        assetCode: code.trim().toUpperCase(),
        status: "running",
      });
    }
    toast.success(`${TAB_LABELS[tab].itemName} saved!`);
    setIsAddOpen(false);
  };

  // Main firm has no parent; everything else is a subsidiary.
  const company = companies.find((c) => !c.parentCompanyId) ?? companies[0];
  const subsidiaries = companies.filter((c) => c.parentCompanyId === company?.id);

  const getMachineStatusLabel = (status: MachineRecord["status"]) => {
    if (status === "running") return { text: "Working", variant: "success" as const };
    if (status === "maintenance") return { text: "Under Repair", variant: "warning" as const };
    return { text: "Stopped", variant: "info" as const };
  };

  return (
    <div className="space-y-4 p-2 md:p-4">
      {/* Easy Guide Banner */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-4 space-y-1">
        <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Your Factory Setup — Simple View
        </p>
        <p className="text-xs text-slate-700 dark:text-slate-300">
          1. Pick a tab below (Factories, Work Areas, Lines, Teams, or Machines).  •  2. On any machine, tap <strong>Show Sticker (QR)</strong> to print or scan it.
        </p>
      </div>

      {/* Company Banner + Big Simple Count Cards */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}vishwakarma-logo.jpg`}
              alt={`${company?.name ?? "Company"} logo`}
              className="w-11 h-11 rounded-xl object-cover shrink-0"
            />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{company?.name}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{company?.headquarters}</p>
            </div>
          </div>
          {canManage && (
            <Button size="sm" variant="primary" onClick={openModal} leftIcon={<Plus className="w-4 h-4" />}>
              {TAB_LABELS[tab].addLabel}
            </Button>
          )}
        </div>

        {subsidiaries.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Subsidiaries ({subsidiaries.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {subsidiaries.map((sub) => (
                <span
                  key={sub.id}
                  title={sub.code}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200"
                >
                  {sub.name}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => setTab("plants")}
            className="text-left rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-500 transition-colors cursor-pointer"
          >
            <p className="text-xs text-slate-500">Factories</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{plants.length}</p>
          </button>
          <button
            type="button"
            onClick={() => setTab("departments")}
            className="text-left rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-500 transition-colors cursor-pointer"
          >
            <p className="text-xs text-slate-500">Work Areas</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{departments.length}</p>
          </button>
          <button
            type="button"
            onClick={() => setTab("teams")}
            className="text-left rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-500 transition-colors cursor-pointer"
          >
            <p className="text-xs text-slate-500">Teams</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100">{teams.length}</p>
          </button>
          <button
            type="button"
            onClick={() => setTab("machines")}
            className="text-left rounded-xl border border-slate-200 dark:border-slate-800 p-3 hover:border-emerald-500 transition-colors cursor-pointer"
          >
            <p className="text-xs text-slate-500">Machines</p>
            <p className="text-2xl font-bold text-emerald-600">{machines.length}</p>
          </button>
        </div>
      </div>

      {/* Simple Tabs */}
      <div className="flex flex-wrap gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
        <Button size="sm" variant={tab === "machines" ? "primary" : "outline"} onClick={() => setTab("machines")} leftIcon={<Cpu className="w-4 h-4" />}>Machines & QR</Button>
        <Button size="sm" variant={tab === "plants" ? "primary" : "outline"} onClick={() => setTab("plants")} leftIcon={<Factory className="w-4 h-4" />}>Factories</Button>
        <Button size="sm" variant={tab === "departments" ? "primary" : "outline"} onClick={() => setTab("departments")} leftIcon={<Building2 className="w-4 h-4" />}>Work Areas</Button>
        <Button size="sm" variant={tab === "sections" ? "primary" : "outline"} onClick={() => setTab("sections")} leftIcon={<Layers className="w-4 h-4" />}>Lines</Button>
        <Button size="sm" variant={tab === "teams" ? "primary" : "outline"} onClick={() => setTab("teams")} leftIcon={<Users className="w-4 h-4" />}>Teams</Button>
      </div>

      {/* Simple Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {tab === "machines" &&
          machines.map((m) => {
            const st = getMachineStatusLabel(m.status);
            const line = sections.find((s) => s.id === m.sectionId);
            return (
              <div key={m.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{m.name}</p>
                    <p className="text-xs text-slate-500">Number: <span className="font-mono font-semibold">{m.assetCode}</span></p>
                    {line && <p className="text-xs text-slate-500">Line: {line.name}</p>}
                  </div>
                  <Badge variant={st.variant} size="sm">{st.text}</Badge>
                </div>
                <Button size="sm" variant="primary" fullWidth onClick={() => setSelectedMachineQr(m)} leftIcon={<QrCode className="w-4 h-4" />}>
                  Show Sticker (QR)
                </Button>
              </div>
            );
          })}

        {tab === "plants" &&
          plants.map((p) => (
            <div key={p.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{p.name}</p>
                  <p className="text-xs text-slate-500">Place: {p.location}</p>
                </div>
                <Badge variant={p.status === "operational" ? "success" : "warning"} size="sm">
                  {p.status === "operational" ? "Open" : "Repair"}
                </Badge>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">Head: <strong>{p.managerName}</strong></p>
            </div>
          ))}

        {tab === "departments" &&
          departments.map((d) => {
            const plant = plants.find((p) => p.id === d.plantId);
            return (
              <div key={d.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 shadow-sm">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{d.name}</p>
                <p className="text-xs text-slate-500">Factory: <strong>{plant?.name || "-"}</strong></p>
                <p className="text-xs text-slate-500">Head: <strong>{d.headName}</strong></p>
              </div>
            );
          })}

        {tab === "sections" &&
          sections.map((s) => {
            const dept = departments.find((d) => d.id === s.departmentId);
            return (
              <div key={s.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 shadow-sm">
                <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{s.name}</p>
                <p className="text-xs text-slate-500">Work Area: <strong>{dept?.name || "-"}</strong></p>
                <p className="text-xs text-slate-500">In-Charge: <strong>{s.lineSupervisor}</strong></p>
              </div>
            );
          })}

        {tab === "teams" &&
          teams.map((t) => {
            const leader = users.find((u) => u.id === t.leaderId);
            const dept = departments.find((d) => d.id === t.departmentId);
            return (
              <div key={t.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{t.name}</p>
                  <Badge variant="success" size="sm">{t.memberIds.length} workers</Badge>
                </div>
                <p className="text-xs text-slate-500">Area: <strong>{dept?.name || "-"}</strong></p>
                <p className="text-xs text-slate-500">Team Head: <strong>{leader?.name || "None"}</strong></p>
              </div>
            );
          })}
      </div>

      {/* Add Modal (Plain Language) */}
      <Modal open={isAddOpen} onClose={() => setIsAddOpen(false)} size="md">
        <ModalHeader title={TAB_LABELS[tab].addLabel} description="Fill simple details and tap Save." />
        <ModalBody>
          <div className="space-y-3">
            <label className="block text-xs space-y-1">
              <span className="font-semibold">{TAB_LABELS[tab].itemName} Name *</span>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder={`Enter ${TAB_LABELS[tab].itemName.toLowerCase()} name`} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </label>
            <label className="block text-xs space-y-1">
              <span className="font-semibold">{tab === "machines" ? "Machine Number *" : "Short Code *"}</span>
              <input value={code} onChange={(e) => setCode(e.target.value)} placeholder={tab === "machines" ? "e.g. M-05" : "e.g. FAC-01"} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
            </label>
            {tab !== "plants" && (
              <label className="block text-xs space-y-1">
                <span className="font-semibold">
                  {tab === "departments"
                    ? "Which Factory?"
                    : tab === "machines"
                      ? "Which Line?"
                      : "Which Work Area?"}
                </span>
                <select value={parentId} onChange={(e) => setParentId(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                  {tab === "departments" && plants.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  {(tab === "sections" || tab === "teams") && departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  {tab === "machines" && sections.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
            )}
            {tab !== "teams" && tab !== "machines" && (
              <label className="block text-xs space-y-1">
                <span className="font-semibold">{tab === "plants" ? "City / Place" : "Head Person Name"}</span>
                <input value={extra} onChange={(e) => setExtra(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900" />
              </label>
            )}
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSave}>Save</Button>
        </ModalFooter>
      </Modal>

      {/* Machine Sticker QR Modal */}
      <Modal open={Boolean(selectedMachineQr)} onClose={() => setSelectedMachineQr(null)} size="sm">
        <ModalHeader title={selectedMachineQr?.name || "Machine QR"} description="Print and stick this QR on the machine" />
        <ModalBody>
          <div className="flex justify-center py-2">
            {selectedMachineQr && (
              <QrCodeVisual value={selectedMachineQr.qrCode} label={selectedMachineQr.name} size={200} />
            )}
          </div>
        </ModalBody>
      </Modal>
    </div>
  );
}
