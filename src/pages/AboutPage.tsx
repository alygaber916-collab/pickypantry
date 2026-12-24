const TEAM_MEMBERS = [
  {
    index: 1,
    studentId: 'Enter ID',
    name: 'Enter Team Member 1 Name',
    role: 'Frontend & XHTML/CSS',
  },
  {
    index: 2,
    studentId: 'Enter ID',
    name: 'Enter Team Member 2 Name',
    role: 'JavaScript & Validation',
  },
  {
    index: 3,
    studentId: 'Enter ID',
    name: 'Enter Team Member 3 Name',
    role: 'JSON/XML & Documentation',
  },
];

export default function AboutPage() {
  return (
    <section className="py-10 sm:py-14 px-4 sm:px-6 flex-1">
      <div className="max-w-[1200px] mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-secondary mb-4">
          About PickyPantry
        </h1>
        <p className="text-text-muted max-w-[800px] leading-relaxed mb-10">
          PickyPantry is a responsive recipe discovery and management web application built for the{' '}
          <strong className="text-secondary">
            E-JUST University CNC111: Network and Web Programming
          </strong>{' '}
          course (Phase I &amp; Phase II). It helps users search dishes by ingredients, add their own recipes with full client-side RegEx validation, and export data in both JSON and XML formats.
        </p>

        <h2 className="text-xl font-bold text-secondary mb-4">
          Team Information (Ordered by ID)
        </h2>

        {/* Desktop Table */}
        <div className="hidden sm:block bg-white rounded-xl overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.08)] border border-border-sage/50">
          <table className="w-full border-collapse text-left">
            <thead className="bg-secondary text-white">
              <tr>
                <th className="px-5 py-3.5 text-sm font-semibold">#</th>
                <th className="px-5 py-3.5 text-sm font-semibold">Student ID</th>
                <th className="px-5 py-3.5 text-sm font-semibold">Full Name (English)</th>
                <th className="px-5 py-3.5 text-sm font-semibold">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-sage">
              {TEAM_MEMBERS.map((member) => (
                <tr key={member.index}>
                  <td className="px-5 py-4 text-sm text-secondary">{member.index}</td>
                  <td className="px-5 py-4 text-sm text-text-muted italic">
                    {member.studentId}
                  </td>
                  <td className="px-5 py-4 text-sm text-text-muted italic">
                    {member.name}
                  </td>
                  <td className="px-5 py-4 text-sm text-secondary font-medium">
                    {member.role}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="sm:hidden flex flex-col gap-3">
          {TEAM_MEMBERS.map((member) => (
            <div
              key={member.index}
              className="bg-white rounded-xl p-4 shadow-[0_4px_16px_rgba(0,0,0,0.08)] border border-border-sage/50 space-y-1"
            >
              <p className="text-sm text-text-muted italic">{member.studentId}</p>
              <p className="text-base text-secondary italic">{member.name}</p>
              <p className="text-sm font-semibold text-primary">{member.role}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
