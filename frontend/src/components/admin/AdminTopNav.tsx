import logoSrc from "@/assets/campusync-logo.svg";

const navLinks = ["Dashboard", "Activity", "Universities", "Domains", "Requests"];

export default function AdminTopNav() {
  return (
    <header className="flex w-full items-center bg-white px-6">
      <div className="flex items-center">
        <img src={logoSrc} alt="CampuSync Logo" className="h-22 w-auto" />
      </div>

      <div className="ml-auto flex items-center gap-8">
        <nav className="flex items-center gap-8">
          {navLinks.map((label) => (
            <span key={label} className="text-md text-gray-500">
              {label}
            </span>
          ))}
        </nav>

        <span className="text-lg font-bold text-university-accent">ADMIN</span>
      </div>
    </header>
  );
}
