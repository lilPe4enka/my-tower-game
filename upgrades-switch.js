// upgrades-switch.js — быстрый переключатель версии дерева апгрейдов.
// Старая версия сохранена в upgrades-legacy.js (полный бэкап).
// Чтобы вернуться к старой версии, поменяйте USE_LEGACY_UPGRADES на true.

import * as modern from './upgrades.js?v=46';
import * as legacy from './upgrades-legacy.js?v=45';

export const USE_LEGACY_UPGRADES = false;

const impl = USE_LEGACY_UPGRADES ? legacy : modern;

export const UPGRADES_STORAGE_KEY = impl.UPGRADES_STORAGE_KEY;
export const MAX_UPGRADE_LEVEL = impl.MAX_UPGRADE_LEVEL;
export const PERK_NODES = impl.PERK_NODES;
export const UPGRADE_BRANCHES = impl.UPGRADE_BRANCHES;
export const UPGRADES = impl.UPGRADES;
export const loadPerks = impl.loadPerks;
export const buyPerk = impl.buyPerk;
export const loadUpgrades = impl.loadUpgrades;
export const getUpgradeLevel = impl.getUpgradeLevel;
export const getUpgradePrice = impl.getUpgradePrice;
export const buyUpgrade = impl.buyUpgrade;
export const getUpgradeBonuses = impl.getUpgradeBonuses;
export const getUpgradesProgress = impl.getUpgradesProgress;
// В legacy-версии этих хелперов нет — даём безопасные заглушки для совместимости
export const areUpgradeRequirementsMet = impl.areUpgradeRequirementsMet || (() => ({ ok: true, missing: [] }));
export const getUpgradeBranchProgress = impl.getUpgradeBranchProgress || ((branchId) => {
    const branch = impl.UPGRADE_BRANCHES.find(b => b.id === branchId);
    if (!branch) return { current: 0, total: 0, maxed: 0, count: 0 };
    const total = branch.ids.length * impl.MAX_UPGRADE_LEVEL;
    const current = branch.ids.reduce((sum, id) => sum + impl.getUpgradeLevel(id), 0);
    const maxed = branch.ids.filter(id => impl.getUpgradeLevel(id) >= impl.MAX_UPGRADE_LEVEL).length;
    return { current, total, maxed, count: branch.ids.length };
});
