import { createContext, useContext, useState, type ReactNode } from "react";

// TODO: replace with AuthContext once auth is wired up
// This context manages the user's current role view (Student, Executive, Student Union)

type Role = "Student" | "Executive" | "Student Union";

interface RoleContextType {
    role: Role;
    setRole: (role: Role) => void;
    isExecMode: boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function RoleProvider({ children }: { children: ReactNode }) {
    const [role, setRole] = useState<Role>("Student");

    const isExecMode = role === "Executive";

    return (
        <RoleContext.Provider value={{ role, setRole, isExecMode }}>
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
