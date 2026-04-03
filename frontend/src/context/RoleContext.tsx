import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import {
    isClubExecOrPresident,
    isSUExecOrPresident,
    useUserMemberships,
} from "@/hooks/user/useUserMemberships";

type Role = "Student" | "Executive" | "Student Union";

interface RoleContextType {
    role: Role;
    setRole: (role: Role) => void;
    isExecMode: boolean;
    isSUMode: boolean;
    canBeExec: boolean;
    canBeSU: boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
    const [role, setRoleState] = useState<Role>("Student");
    const { data } = useUserMemberships();

    const canBeExec = data ? isClubExecOrPresident(data) : false;
    const canBeSU = data ? isSUExecOrPresident(data) : false;

    // Fall back to "Student" if current role loses eligibility after memberships reload
    useEffect(() => {
        if (role === "Executive" && !canBeExec) {
            setRoleState("Student");
        } else if (role === "Student Union" && !canBeSU) {
            setRoleState("Student");
        }
    }, [canBeExec, canBeSU, role]);

    const setRole = (nextRole: Role) => {
        if (nextRole === "Executive" && !canBeExec) return;
        if (nextRole === "Student Union" && !canBeSU) return;
        setRoleState(nextRole);
    };

    const isExecMode = role === "Executive";
    const isSUMode = role === "Student Union";

    return (
        <RoleContext.Provider value={{ role, setRole, isExecMode, isSUMode, canBeExec, canBeSU }}>
            {children}
        </RoleContext.Provider>
    );
}

export function useRole() {
    const context = useContext(RoleContext);
    if (context === undefined) {
        throw new Error("useRole must be used within a RoleProvider");
    }
    return context;
}
