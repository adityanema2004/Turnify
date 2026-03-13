
const SectionHeader = ({
    title,
    count,
}:{
    title:string;
    count:number;
}) => {

  const colorMap: Record<string, { bg: string; border: string; color: string }> = {
    Waiting: { bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.25)", color: "#b45309" },
    Serving: { bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.25)", color: "#16a34a" },
  };

  const badge = colorMap[title] || { bg: "rgba(0,0,0,0.05)", border: "rgba(0,0,0,0.1)", color: "rgba(30,30,30,0.5)" };

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: "14px",
      fontFamily: "'Outfit', sans-serif",
    }}>
      <h2 style={{
        fontSize: "17px",
        fontWeight: 700,
        letterSpacing: "-0.02em",
        color: "#111",
        margin: 0,
      }}>
        {title}
      </h2>
      <span style={{
        padding: "3px 12px",
        borderRadius: "99px",
        fontSize: "12.5px",
        fontWeight: 650,
        background: badge.bg,
        border: `1px solid ${badge.border}`,
        color: badge.color,
      }}>
        {count}
      </span>
    </div>
  );
}

export default SectionHeader