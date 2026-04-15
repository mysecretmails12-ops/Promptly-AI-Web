import React, { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Moon, Sun, Vibrate, Shield, FileText,
  Bug, Mail, Info, ChevronRight, Terminal
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SettingsPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onVersionTap: () => void;
  versionTapCount: number;
  isDark: boolean;
  onThemeToggle: (dark: boolean) => void;
  isAdmin?: boolean;
  onMasterControl?: () => void;
}

export function SettingsPanel({
  open,
  onOpenChange,
  onVersionTap,
  isDark,
  onThemeToggle,
  isAdmin = false,
  onMasterControl,
}: SettingsPanelProps) {
  const [haptic, setHaptic] = useState(false);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full max-w-sm bg-[#090e1a] border-l border-[#1a2a4a] text-white overflow-y-auto p-0"
      >
        <SheetHeader className="px-5 pt-6 pb-4 border-b border-[#1a2a4a]">
          <SheetTitle className="text-white text-lg font-bold tracking-wide flex items-center gap-2">
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: "linear-gradient(90deg,#00c8ff,#3b82f6)" }}
            >
              Settings
            </span>
          </SheetTitle>
          <p className="text-xs text-slate-500 mt-0.5">Promptly AI Systems</p>
        </SheetHeader>

        <div className="px-5 py-4 space-y-6">

          {/* Preferences */}
          <Section label="Preferences">
            <SettingRow
              icon={isDark ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-yellow-400" />}
              label={isDark ? "Dark Mode" : "Light Mode"}
              right={
                <Switch
                  checked={isDark}
                  onCheckedChange={onThemeToggle}
                  className="data-[state=checked]:bg-blue-500"
                />
              }
            />
            <SettingRow
              icon={<Vibrate className="w-4 h-4 text-purple-400" />}
              label="Haptic Feedback"
              right={
                <Switch
                  checked={haptic}
                  onCheckedChange={setHaptic}
                  className="data-[state=checked]:bg-purple-500"
                />
              }
            />
          </Section>

          <Separator className="bg-[#1a2a4a]" />

          {/* Legal */}
          <Section label="Legal">
            <SettingRow
              icon={<Shield className="w-4 h-4 text-cyan-400" />}
              label="Privacy Policy"
              sublabel="Promptly AI Labs"
              right={<ChevronRight className="w-4 h-4 text-slate-500" />}
              onClick={() => {}}
            />
            <SettingRow
              icon={<FileText className="w-4 h-4 text-cyan-400" />}
              label="Terms of Service"
              sublabel="Promptly AI Labs"
              right={<ChevronRight className="w-4 h-4 text-slate-500" />}
              onClick={() => {}}
            />
          </Section>

          <Separator className="bg-[#1a2a4a]" />

          {/* Support */}
          <Section label="Support">
            <SettingRow
              icon={<Bug className="w-4 h-4 text-red-400" />}
              label="Report a Bug"
              right={<ChevronRight className="w-4 h-4 text-slate-500" />}
              onClick={() => window.open("mailto:support@promptlyai.com?subject=Bug Report", "_blank")}
            />
            <SettingRow
              icon={<Mail className="w-4 h-4 text-green-400" />}
              label="Contact Support"
              sublabel="support@promptlyai.com"
              right={<ChevronRight className="w-4 h-4 text-slate-500" />}
              onClick={() => window.open("mailto:support@promptlyai.com", "_blank")}
            />
          </Section>

          <Separator className="bg-[#1a2a4a]" />

          {/* About */}
          <Section label="About">
            <VersionRow onVersionTap={onVersionTap} />
            <div className="mt-3 text-center">
              <p className="text-[11px] text-slate-600">
                © 2025 Promptly AI Systems. All rights reserved.
              </p>
            </div>
          </Section>

        </div>
      </SheetContent>
    </Sheet>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500 mb-2 px-1">{label}</p>
      <div className="rounded-xl overflow-hidden border border-[#1a2a4a] bg-[#0d1528] divide-y divide-[#1a2a4a]">
        {children}
      </div>
    </div>
  );
}

function SettingRow({
  icon,
  label,
  sublabel,
  right,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  right?: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 px-4 py-3",
        onClick ? "cursor-pointer hover:bg-white/5 active:bg-white/10 transition-colors" : ""
      )}
      onClick={onClick}
    >
      <div className="shrink-0 w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white">{label}</p>
        {sublabel && <p className="text-xs text-slate-500 truncate">{sublabel}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

function VersionRow({ onVersionTap }: { onVersionTap: () => void }) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3 cursor-pointer select-none hover:bg-white/5 active:bg-white/10 transition-colors"
      onClick={onVersionTap}
    >
      <div className="shrink-0 w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
        <Info className="w-4 h-4 text-slate-400" />
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium text-white">Version</p>
      </div>
      <span className="text-xs font-mono text-slate-400">v1.0.0</span>
    </div>
  );
}
